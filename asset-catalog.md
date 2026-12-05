# AI Edit Asset Catalog

The editor reads the checked-in `/assets/ai-catalog/manifest.json` at runtime. It contains deduplicated metadata and optimized files from the user-provided **Thumbnail pack**, **Free Thumbnail Master Pack-**, and **AI Feeds** folders. The manifest is also loaded into `aiBrain.assetCatalog.items` for semantic retrieval; it does not save the large item list back to localStorage.

## Asset roles

- `cutout`: an image with true transparency, either present in the source or made with the local `rembg` background remover.
- `screen-overlay`: a black-backed effect plate that can be safely blended with the renderer's `screen` composite operation.
- `background-plate`: an intentional full-frame background, texture, chart, or similar plate. It is indexed but not automatically inserted over footage.
- `source-image`, `video-source`, and `license-note`: preserved/indexed materials that are not automatic VFX overlays.

## AI Edit selection

AI Edit only auto-renders an asset when the spoken phrase contains a specific semantic term matching catalog tags and the item is typed `screen-overlay`. At most two unique catalog overlays are selected per edit, spaced at least 12 seconds apart. The plan and decision log include the asset name, timestamp, spoken cue, matched tags, and selection reason. A missing/weak match means no catalog overlay; the agent does not draw circles, arrows, boxes, or procedural replacement shapes. Existing light-leak use remains separately gated by its typed entry in `/assets/vfx/manifest.json`.

Transparent cutouts and intentional plates remain available in the runtime catalog, but are not automatically composited as generic full-frame overlays because the current renderer has no asset-specific placement/scale/occlusion plan for them.

## Provenance and processing

The user states that they created the supplied assets and license note and authorizes their use in this project. See `site/assets/ai-catalog/CREDITS.md` and the verbatim `SOURCE-LICENSE-NOTE.txt` for rights, restrictions, processing settings, and known cutout limitations. Source files are kept separately from generated WebP derivatives; no Drive file IDs or private Drive URLs are published in the runtime manifest.
