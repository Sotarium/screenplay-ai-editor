# Editing brain source notes

Source tutorial: https://www.youtube.com/watch?v=MheQ2Ww7EMQ

The tutorial is a 4-hour DaVinci Resolve/Fusion motion-design course. Useful reusable patterns for the AI editor:
- Build layered scenes with background, foreground, vignettes, transforms, merges, and depth.
- Use polygon masks to create custom stages, cards, panels, and graphic shapes.
- Use bevels, drop shadows, and controlled color accents to make images and text feel dimensional.
- Animate text with letter/word reveals and staggered timing.
- Animate asset entrances with scale overshoot: start near zero, overshoot, settle, and enable motion blur.
- Anchor image transforms to meaningful pivot points such as the subject's feet so scaling feels grounded.
- Use animated lines/arrows with length keyframes to point at subjects or UI details.
- Use camera transforms with position/scale keyframes for reveals, punch-ins, and smooth pullbacks.
- Use spline easing and motion blur on fast transitions, not constantly.
- Use layered text, supporting sentences, and intentional staggered reveals for explainer/motion-graphic moments.
- Use assets as contextual visual proof rather than random decoration.

Implementation direction: add these as adaptive editorial rules and asset-aware plan cues, not as mandatory effects on every video.


Visual-analysis guardrails:
- Use ease-in/ease-out spline-style motion rather than linear keyframes.
- Lead keyword text by about 0.2 seconds when timing permits and keep it title-safe with roughly 10% edge margin.
- For small logos/icons/cards, prefer a 0% -> 110% -> 100% overshoot; avoid it on paragraphs and subtle backgrounds.
- Use soft, low-opacity shadows for layered elements; avoid heavy bevel/glow on flat modern designs.
- Prefer animated arrows/paths that follow the eye-line; avoid static PowerPoint-like arrows.
- Apply motion blur to fast transforms, but protect fine text and thin lines from blur.
- Preserve negative space around faces and place graphics opposite the subject when possible.
