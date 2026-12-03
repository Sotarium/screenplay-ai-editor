# 3D Prompting Agent → 3D Agent

This is a two-agent workflow based on the supplied tutorial and public Google Doc:

- Tutorial: https://www.youtube.com/watch?v=vPSpDpBTQAk
- Prompt document: https://docs.google.com/document/d/1dyMUzz6jq8IUZDBKC9axekP1PphwcsdcOHbEsuRcLp8/edit?tab=t.0

The **3D Prompting Agent** watches the Editing Agent’s transcript observations and edit plan. When 3D is enabled and the narration describes a visual that benefits from 3D—such as a large Earth planet, tracked text, an environment, a building, or a masked graphic—it creates a work order at the exact time in the video. The work order tells the separate **3D Agent** what to build, where it belongs, why it belongs there, and how to validate it.

The editable part of each handoff contains the specific task, footage, reference, subject, text, placement, material, size, animation, quality, and output. The fixed part tells the 3D Agent to inspect inputs, solve the camera, segment the subject when needed, build geometry, match lighting and shadows, stage-render, validate representative frames, render the final output, and report changes.

For example, when the narration mentions a large Earth planet, the Prompting Agent creates a detailed work order asking the 3D Agent to build an Earth-like planet with believable scale, atmosphere, lighting, rotation, contact/occlusion logic, and protected speaker/text space. It does not add a generic planet to every video.

The Agents menu now includes a **3D Agent** switch. When it is off, no 3D handoff is created. When it is on but Blender, a renderer, or suitable compute is unavailable, the system creates the detailed handoff and marks it `ready_for_3d_agent`; it does not falsely claim that a render completed.
