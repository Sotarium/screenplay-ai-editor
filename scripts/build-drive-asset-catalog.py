#!/usr/bin/env python3
"""Build a deduplicated, web-optimized catalog from the staged Drive import.

Original Drive files are read-only inputs under .drive-staging/source. Image
backgrounds are removed only from clearly isolated foreground categories:
opaque hand/phone mockups, cars, and the few white-backed fire cutouts. Black-
backed fire/smoke/particle clips and full-frame textures/backgrounds are kept
intact and tagged for screen blending or source-image use.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

from PIL import Image, ImageStat


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INVENTORY = Path("/tmp/screenplay-drive-stage/inventory.json")
DEFAULT_SOURCE = ROOT / ".drive-staging/source"
DEFAULT_OUTPUT = ROOT / "site/assets/ai-catalog"

BACKGROUND_CATEGORIES = {
    "background", "backgrounds", "texture", "textures", "gurge texture",
    "blood texture", "fire texture", "skies", "grid bg", "islands", "sand",
    "water", "graph", "graphs", "thumbnail graph", "thumbnail graph 📊",
}
SCREEN_CATEGORIES = {
    "fire", "fire texture", "smoke", "particles", "particle", "overlays",
    "overlay", "blood texture", "texture",
}

ALIASES = {
    "cars": ["car", "vehicle"], "car assect": ["car", "vehicle"],
    "hand": ["hand"], "fire": ["fire", "flame"], "fire texture": ["fire", "flame", "texture"],
    "smoke": ["smoke"], "particles": ["particles", "particle"],
    "particle": ["particles", "particle"], "overlays": ["overlay", "effect"],
    "overlay": ["overlay", "effect"], "11 money png": ["money", "cash", "finance"],
    "money png": ["money", "cash", "finance"], "cARS": ["car", "vehicle"],
    "animals": ["animal"], "leaf & tree png": ["nature", "leaf", "tree"],
    "plants and trees": ["nature", "plant", "tree"], "logo": ["logo", "brand"],
    "icon": ["icon", "ui"], "arrows": ["arrow", "direction"], "arrow": ["arrow", "direction"],
    "ripped paper and paper tap ( 10 )": ["paper", "torn paper"],
    "popular paper pngs": ["paper"], "19 mobile, laptop png": ["phone", "laptop", "technology"],
    "thumbnail graph 📊": ["graph", "chart", "finance"], "graph": ["graph", "chart", "finance"],
    "graphs": ["graph", "chart", "finance"], "water": ["water", "ocean"],
    "skies": ["sky", "cloud"], "islands": ["island", "beach", "ocean"],
    "background": ["background"], "backgrounds": ["background"], "texture": ["texture"],
    "gurge texture": ["texture", "grunge"], "blood texture": ["blood", "texture"],
}


def md5_file(path: Path) -> str:
    h = hashlib.md5()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def local_path(record: dict[str, Any], source_root: Path) -> Path:
    parent = str(record.get("_relativeParentPath") or "").replace("/", "_")
    return source_root / parent / str(record.get("name") or "")


def normal_category(record: dict[str, Any]) -> str:
    path = str(record.get("_relativeParentPath") or "")
    return path.split("/")[-1].strip().lower()


def normalized_tags(records: list[dict[str, Any]]) -> list[str]:
    tags: set[str] = set()
    words = re.compile(r"[^a-z0-9]+")
    for record in records:
        category = normal_category(record)
        tags.update(ALIASES.get(category, []))
        text = f"{category} {record.get('name', '')}".lower()
        for token in words.sub(" ", text).split():
            if len(token) > 2:
                tags.add(token)
        if "money" in text or "cash" in text:
            tags.update(["money", "cash", "finance"])
        if "phone" in text or "mobile" in text or "laptop" in text:
            tags.update(["phone", "technology"])
        if "paper" in text:
            tags.add("paper")
        if "fire" in text or "flame" in text:
            tags.update(["fire", "flame"])
        if "tree" in text or "leaf" in text or "plant" in text:
            tags.update(["nature", "tree", "plant"])
        if "arrow" in text:
            tags.add("arrow")
        if "graph" in text or "chart" in text:
            tags.update(["graph", "chart"])
    return sorted(tags)


def is_true_alpha(image: Image.Image) -> bool:
    if "A" not in image.getbands() and not (image.mode == "P" and "transparency" in image.info):
        return False
    return image.convert("RGBA").getchannel("A").getextrema()[0] < 255


def corner_stats(image: Image.Image) -> tuple[float, float]:
    rgb = image.convert("RGB")
    w, h = rgb.size
    side = max(4, min(24, w // 40, h // 40))
    boxes = [(0, 0, side, side), (w-side, 0, w, side), (0, h-side, side, h), (w-side, h-side, w, h)]
    vals = []
    for box in boxes:
        stat = ImageStat.Stat(rgb.crop(box))
        r, g, b = stat.mean
        vals.append((0.2126*r + 0.7152*g + 0.0722*b, max(r, g, b) - min(r, g, b)))
    return sum(v[0] for v in vals) / len(vals), sum(v[1] for v in vals) / len(vals)


def should_remove_background(records: list[dict[str, Any]], image: Image.Image) -> str | None:
    categories = {normal_category(r) for r in records}
    if "hand" in categories:
        return "isnet-general-use"
    if categories.intersection({"cars", "car assect"}):
        return "u2net"
    if "fire" in categories:
        brightness, chroma = corner_stats(image)
        # Only light-backed isolated fire subjects. Dark-backed fire strips are
        # intentional screen-blend plates and should not be segmented.
        if brightness >= 205 and chroma <= 36:
            return "u2net"
    return None


def role_for(records: list[dict[str, Any]], alpha: bool, processed: bool, image: Image.Image) -> str:
    if alpha or processed:
        return "cutout"
    categories = {normal_category(r) for r in records}
    brightness, _ = corner_stats(image)
    if categories.intersection(SCREEN_CATEGORIES) and brightness <= 75:
        return "screen-overlay"
    if categories.intersection(BACKGROUND_CATEGORIES):
        return "background-plate"
    return "source-image"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inventory", type=Path, default=DEFAULT_INVENTORY)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--max-side", type=int, default=1920)
    parser.add_argument("--quality", type=int, default=86)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    inventory_obj = json.loads(args.inventory.read_text(encoding="utf-8"))
    records = inventory_obj if isinstance(inventory_obj, list) else inventory_obj.get("files", [])
    media_records = [r for r in records if r.get("mimeType") != "application/vnd.google-apps.folder"]
    groups: dict[str, list[dict[str, Any]]] = defaultdict(list)
    missing = []
    for record in media_records:
        path = local_path(record, args.source)
        if not path.is_file():
            missing.append(str(path))
            continue
        digest = str(record.get("md5Checksum") or md5_file(path)).lower()
        groups[digest].append(record)
    if missing:
        raise SystemExit(f"Missing staged files: {len(missing)} (e.g. {missing[:3]})")

    files_dir = args.output / "files"
    files_dir.mkdir(parents=True, exist_ok=True)
    sessions: dict[str, Any] = {}
    image_assets = []
    other_assets = []
    stats = Counter()
    total_source_bytes = 0
    total_output_bytes = 0

    for group_index, (digest, grouped_records) in enumerate(sorted(groups.items()), 1):
        rec = grouped_records[0]
        source = local_path(rec, args.source)
        ext = source.suffix.lower()
        mime = str(rec.get("mimeType") or "application/octet-stream")
        source_files = [
            {
                "name": str(r.get("name") or ""),
                "folder": str(r.get("_relativeParentPath") or ""),
                "mimeType": str(r.get("mimeType") or ""),
                "sizeBytes": int(r.get("size") or source.stat().st_size),
            }
            for r in grouped_records
        ]
        total_source_bytes += sum(int(r.get("size") or source.stat().st_size) for r in grouped_records)

        if mime.startswith("image/"):
            output_rel = Path("files") / f"{digest}.webp"
            output_path = args.output / output_rel
            if args.force or not output_path.exists():
                with Image.open(source) as original:
                    original.load()
                    alpha_before = is_true_alpha(original)
                    model = None if alpha_before else should_remove_background(grouped_records, original)
                    image = original.convert("RGBA" if alpha_before or model else "RGB")
                    if model:
                        if model not in sessions:
                            from rembg import new_session
                            sessions[model] = new_session(model)
                        from rembg import remove
                        image = remove(image, session=sessions[model], alpha_matting=False)
                        stats["backgroundRemoved"] += 1
                    if max(image.size) > args.max_side:
                        image.thumbnail((args.max_side, args.max_side), Image.Resampling.LANCZOS)
                    alpha_after = is_true_alpha(image)
                    role = role_for(grouped_records, alpha_after, bool(model), image)
                    image.save(output_path, "WEBP", quality=args.quality, method=6, alpha_quality=100)
                    width, height = image.size
                    output_bytes = output_path.stat().st_size
            else:
                with Image.open(source) as original:
                    original.load()
                    alpha_before = is_true_alpha(original)
                    model = None if alpha_before else should_remove_background(grouped_records, original)
                with Image.open(output_path) as existing:
                    width, height = existing.size
                    alpha_after = is_true_alpha(existing)
                    processed = bool(model and alpha_after)
                    role = role_for(grouped_records, alpha_after, processed, existing)
                model = model if processed else None
                stats["backgroundRemoved"] += int(bool(model))
                output_bytes = output_path.stat().st_size

            item = {
                "id": digest,
                "name": str(rec.get("name") or source.name),
                "type": role,
                "file": output_rel.as_posix(),
                "mimeType": "image/webp",
                "width": width,
                "height": height,
                "hasAlpha": bool(alpha_after),
                "tags": normalized_tags(grouped_records),
                "sourceFolders": sorted({str(r.get("_relativeParentPath") or "") for r in grouped_records}),
                "sourceFiles": source_files,
                "backgroundRemoval": ({"tool": "rembg", "model": model, "alphaMatting": False} if model else None),
                "originalFormat": ext.lstrip("."),
                "originalBytes": int(rec.get("size") or source.stat().st_size),
                "optimizedBytes": output_bytes,
            }
            image_assets.append(item)
            total_output_bytes += output_bytes
            stats["uniqueImages"] += 1
            stats[f"role:{role}"] += 1
            stats["transparentOutput"] += int(alpha_after)
        elif mime == "video/mp4":
            output_rel = Path("files") / f"{digest}{ext or '.mp4'}"
            output_path = args.output / output_rel
            if args.force or not output_path.exists():
                shutil.copyfile(source, output_path)
            output_bytes = output_path.stat().st_size
            other_assets.append({
                "id": digest,
                "name": str(rec.get("name") or source.name),
                "type": "video-source",
                "role": "video-texture",
                "file": output_rel.as_posix(),
                "mimeType": mime,
                "tags": normalized_tags(grouped_records),
                "sourceFolders": sorted({str(r.get("_relativeParentPath") or "") for r in grouped_records}),
                "sourceFiles": source_files,
                "originalBytes": int(rec.get("size") or source.stat().st_size),
                "optimizedBytes": output_bytes,
                "backgroundRemoval": None,
            })
            total_output_bytes += output_bytes
            stats["uniqueVideos"] += 1
        elif mime == "text/plain":
            output_rel = Path("SOURCE-LICENSE-NOTE.txt")
            output_path = args.output / output_rel
            if args.force or not output_path.exists():
                shutil.copyfile(source, output_path)
            output_bytes = output_path.stat().st_size
            other_assets.append({
                "id": digest,
                "name": str(rec.get("name") or source.name),
                "type": "license-note",
                "file": output_rel.as_posix(),
                "mimeType": mime,
                "tags": ["license", "rights", "source-note"],
                "sourceFolders": sorted({str(r.get("_relativeParentPath") or "") for r in grouped_records}),
                "sourceFiles": source_files,
                "originalBytes": int(rec.get("size") or source.stat().st_size),
                "optimizedBytes": output_bytes,
                "backgroundRemoval": None,
            })
            total_output_bytes += output_bytes
            stats["uniqueTextNotes"] += 1
        else:
            # The one application/octet-stream record is a .DS_Store Finder
            # metadata file, not a creative asset; leave it only in the originals.
            stats["excludedNonCreativeFiles"] += len(grouped_records)

        if group_index % 100 == 0 or group_index == len(groups):
            print(f"Processed {group_index}/{len(groups)} unique source groups", flush=True)

    assets = image_assets + other_assets
    manifest = {
        "schemaVersion": 1,
        "name": "ScreenPlay user-provided AI Edit asset catalog",
        "sources": [
            {"id": "thumbnail-pack", "label": "Thumbnail pack"},
            {"id": "free-thumbnail-master-pack", "label": "Free Thumbnail Master Pack-"},
            {"id": "ai-feeds", "label": "AI Feeds"},
        ],
        "assets": sorted(assets, key=lambda x: (x["type"], x["name"].lower(), x["id"])),
        "creditsFile": "CREDITS.md",
        "stats": {
            "uniqueImages": stats["uniqueImages"],
            "uniqueVideos": stats["uniqueVideos"],
            "uniqueTextNotes": stats["uniqueTextNotes"],
            "backgroundRemoved": stats["backgroundRemoved"],
            "transparentOutput": stats["transparentOutput"],
            "duplicateSourceCopies": max(0, len(media_records) - stats["excludedNonCreativeFiles"] - stats["uniqueImages"] - stats["uniqueVideos"] - stats["uniqueTextNotes"]),
            "excludedNonCreativeFiles": stats["excludedNonCreativeFiles"],
            "sourceBytes": total_source_bytes,
            "catalogBytes": total_output_bytes,
            "roles": {k[5:]: v for k, v in stats.items() if k.startswith("role:")},
        },
    }
    (args.output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (args.output / "processing-report.json").write_text(json.dumps(manifest["stats"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest["stats"], ensure_ascii=False, indent=2))
    print(f"Manifest: {args.output / 'manifest.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
