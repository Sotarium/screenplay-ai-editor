# Claude-style 3D prompt method

This method is based on the supplied tutorial and public Google Doc:

- Tutorial: https://www.youtube.com/watch?v=vPSpDpBTQAk
- Prompt document: https://docs.google.com/document/d/1dyMUzz6jq8IUZDBKC9axekP1PphwcsdcOHbEsuRcLp8/edit?tab=t.0

The method separates creative variables from fixed execution logic. The editable section describes the task, footage, reference frame, subject, text, placement, material, size, animation, quality, and output. The fixed section tells the 3D agent to inspect inputs, solve the camera, segment the subject when needed, build geometry, match lighting and shadows, stage-render, validate representative frames, render the final clip, and report changes.

## Supported prompt templates

The brain recognizes `trackedText`, `environment`, `basicTracking`, `advancedTracking`, `moneyWarehouse`, `domeForest`, and `bunker`. It selects `advancedTracking` for masking/tracking language, `environment` for environment/scene language, and `trackedText` for general 3D text or floating graphic language.

## Operating rules

The AI should create or request a visual reference before expensive rendering. It should solve the camera before attaching geometry, use segmentation when graphics pass behind or in front of a moving subject, and match perspective, lighting direction, contact shadows, scale, shutter/motion blur, and negative space. It should validate representative frames and explain what changed from the reference.

If Blender, a renderer, or suitable compute is unavailable, the editor produces a structured prompt and plan cue. It does not claim that a 3D render completed. A future Blender or cloud-GPU connector can consume the same prompt contract.
