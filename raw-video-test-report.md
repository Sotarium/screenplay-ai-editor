# ScreenPlay AI Edit: raw-video test report

Date: 2026-12-03
Source folder: https://drive.google.com/drive/u/0/folders/1DCmBrIh7bfMZ1f8wRC5v05rLCMUYYoHN

## Test provenance

The clips were downloaded from the public Google Drive folder without OAuth. The sandbox did not have Google Workspace OAuth credentials, so no `gws auth login` flow was used. The downloaded media remains local test material and is intentionally excluded from the final commit.

## Live editor tests

| Clip | Source metadata | Timeline setup | Observed result | Critical evaluation |
|---|---|---|---|---|
| `281435cc-de6e-4dee-80e9-8dd04975ef70.mp4` | 37.43 s, 720×720, 60 fps | Dragged from media pool to timeline before AI Edit | AI Edit completed and placed camera/effect blocks. Browser DOM showed no subtitle nodes and no red cut-marker layer. Offline `manus-speech-to-text` produced real speech, proving the source was not silent. | Editing pass ran, but captions silently disappeared when browser STT returned no usable words. This was the evidence-backed bug fixed in `site/ai-edit.js`. No marker layer is not by itself a rendering failure: no silent spans were detected/applied in this run. |
| `Goggins Clean your Mind.mp4` | 27.91 s, 1080×1920, 60 fps | Dragged from media pool to timeline before AI Edit | Completion toast reported `AI Edit complete: 7 blocks placed`. The result included several orange edit blocks and a vertical-format subject reframe. No subtitle DOM nodes were observed. | Reframing adapted to portrait footage. Caption availability was not truthful enough before the fix; the editor needs a transcription result or explicit unavailable status, not a silent skip. |
| `3 Years Of Clothing Brand Experience In 13 Minutes.mp4` | 34.8 s, 1920×1080, 30 fps | Dragged from media pool to timeline before AI Edit | Completed pass measured 7 `camTransform` actions and 5 `spawn` actions. No subtitle track/actions and no cut-marker layer were present. | The wide composition stayed relatively calm: no dense stack of short-form impact effects. Because the supplied file is only 34.8 s, the current duration profile classifies it as Shorts rather than the `>=90 s` long-form profile; this test validates wide-format behavior, not a true long-form duration profile. No cut markers were expected without detected silent spans. |

## Fix shipped

`site/ai-edit.js` now checks the caption setting after STT normalization. If captions are enabled, the transcript has no timestamped words, and no manual caption override is present, the editor emits:

> Captions unavailable: speech transcription returned no timestamped words

It also sets an explicit unavailable status for the run. It does **not** invent spoken text or create fake timestamps. Manual custom caption text continues to use the existing native subtitle path even when transcription is unavailable.

## Conclusions

The strongest test-driven improvement was making the caption failure explicit. Native captions still require a real transcript or a manual override; a browser STT failure cannot safely be converted into guessed words. Camera/reframe decisions adapted better than the caption path: portrait footage received portrait-aware reframing, while wide footage remained comparatively restrained. Red cut markers should be judged together with the detected silent-span count; absence of the marker layer on these runs is consistent with no applied silence cuts, not proof that the renderer is broken.
