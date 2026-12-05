# AI Edit Asset Catalog — Credits and Rights

## Source and authorization

This catalog contains materials supplied from the user's **Thumbnail pack**, **Free Thumbnail Master Pack-**, and **AI Feeds** Google Drive folders. The user states that they created both the assets and the accompanying license note and authorizes their use in this ScreenPlay project. The catalog is included as application content, not offered as a separate asset-pack download. The generated manifest uses local content hashes and relative source labels/paths; it does not publish Google Drive file IDs or Drive URLs.

The accompanying note is retained verbatim as [`SOURCE-LICENSE-NOTE.txt`](./SOURCE-LICENSE-NOTE.txt). It identifies itself as “Resource Boy License”; says the resources are royalty-free for personal and commercial projects, may be modified and included in websites, applications, printed materials, and other works, and do not require attribution (though credit is appreciated); and prohibits reselling, sublicensing, or redistributing the files on their own or as a separate attachment. It also says that promotion should link to the resource page rather than directly to the download. Keep those restrictions visible; do not present these derivatives as standalone downloadable assets.

## Processing

- The staged originals were read-only inputs. Duplicate files were collapsed by content hash; the Drive originals were not modified. The app catalog contains separate derivatives under `files/` plus the manifest and report.
- Images were converted to WebP at quality 86 and constrained to a maximum side of 1,920 pixels. Transparent alpha was retained where present.
- Background removal uses the local `rembg` tool only for selected foreground assets: U2Net for car-category images and light-backed fire images, and ISNet for images in the hand category (including hand/phone mockups). Alpha matting is disabled because tests produced severe streak/fragment artifacts.
- Black-backed fire, smoke, particle/effect plates, charts, and full-frame texture/background assets are intentionally preserved intact rather than semantically segmented.
- Tested caveat: ISNet retained a hand and phone against a red background, but also removed the intentionally blank phone screen. The original remains intact; inspect that derivative before using it as a product mockup. No claim is made that every cutout edge is perfect.

See [`processing-report.json`](./processing-report.json) for the measured counts and byte totals, and the per-asset `backgroundRemoval` fields in `manifest.json` for individual processing provenance.
