# Drive asset catalog used by the editing brain

The browser editor stores metadata and intent tags; it does not assume Google Drive files are directly importable into the timeline. A matching asset can be downloaded/imported by a future connector-aware workflow, while current edits use the closest native primitive and expose a plan cue for unsupported Fusion work.

## Sources

- **Motion Design Pack** — `1mcHtdwfEup0AMKGr93pLO0LmH_znOVpX`
  - Public folder metadata exposed: `3D Animations`, `Overlays`, `Shadows`, `Shapes & PNGs`.
  - Best intents: proof objects, overlays, shadows, sticker-like shapes, graphic accents.
- **Provided Drive Pack 2** — `14akNuOk7UF3Wvt0puY_zjR1-R3fJQbxp`
  - The supplied URL returned Drive 404 in this session, so its contents are intentionally unresolved. The brain keeps the source ID marked unavailable instead of guessing asset names.
- **KORBANN 100+ EDITING ASSETS** — `1zLWNNSLBd-QXm5gCaGhvRTfVSMBChpZc`
  - Public folder metadata exposed: `Fonts`, `GUI`, `Items`, `Titles`.
  - Best intents: titles, UI/stat cards, icons/items, typography support.

## Selection rules

The planner maps transcript intent to groups: title/headline to Titles or GUI; metrics to GUI/Items; software/UI language to GUI/Overlays; proof/product language to Items/3D Animations; and general accents to Overlays/Shadows/Shapes & PNGs. It only selects sources with available metadata, spaces cues apart, and never decorates every beat.

Source tutorial: https://www.youtube.com/watch?v=MheQ2Ww7EMQ
