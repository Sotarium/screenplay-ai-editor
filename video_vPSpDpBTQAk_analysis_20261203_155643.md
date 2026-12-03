Based on the technical workflow and structured prompts demonstrated in the video, here is the 3D prompting methodology for an Editor AI Brain:

### I. Structural Prompt Architecture
Prompts are divided into two distinct zones to prevent the AI from confusing user intent with operational logic:
*   **The "Edit" Section:** A block of variables (Text to display, Location, Material, Size, Animation style) enclosed in clear delimiters (e.g., `*** EDIT THIS SECTION ***`).
*   **The "Logic" Section:** Fixed instructions for the AI to follow (e.g., `--- DON'T EDIT BELOW ---`). This ensures the AI always performs camera tracking and rendering the same way, regardless of the artistic request.

### II. The Visual Grounding Phase (Pre-Production)
Before executing Blender code, the AI must establish a "visual contract" with the user:
1.  **Reference Generation:** Use a secondary image-generation tool (like Higgsfield) to create a high-quality still of the intended effect on top of a frame of the footage.
2.  **Visual Alignment:** The AI analyzes this reference to determine material properties (e.g., "Polished gold," "Blue frosted glass"), lighting direction, and shadow density.
3.  **Validation:** The AI must generate a 2D reference or a "mid-clip test frame" for user approval before initiating the computationally expensive 3D rendering process.

### III. The 3D Scene Planning Logic
When instructing the AI to build in Blender, the following step-by-step pipeline is enforced:
1.  **Camera Solve:** Solve the camera movement for every frame of the clip so the 3D graphics stay "locked" to the ground or subject.
2.  **Primitive Selection & Modification:** 
    *   **Text:** Instruct the AI to use 3D extruded letters with specific bevel settings (e.g., "Clean beveled edges") and font weights ("Bold").
    *   **Environments:** Choose primitives (Cubes, Planes) and define their growth/animation (e.g., "A square pulses out from the center and the outline snaps to size").
3.  **Geometry/Depth Logic:** For advanced tracking (e.g., putting a ring *around* a person), instruct the AI to perform "Person Segmentation" or masking on every frame. This allows the 3D objects to interact with the subject’s foreground/background layers.

### IV. Material and Lighting Validation
The AI is prompted to "make it look like it belongs" through specific environmental matching:
*   **Lighting Match:** Sample the lighting direction from the raw footage to set the 3D sun/lamp orientation.
*   **Reflections/Shadows:** Apply motion blur to the 3D objects to match the camera's shutter speed and add soft shadows that interact with the ground plane in the footage.

### V. Iteration and Debugging Protocol
The AI brain must operate with a "Fail-Fast" mentality:
1.  **Stage Renders:** Instead of a full video, the AI renders a "build stage" image (e.g., Frame 1, Frame 30, Frame 60) to show the progress of the 3D tracking and geometry.
2.  **Correction Logic:** The AI should report what it changed from the original reference (e.g., "Tracking was rebuilt from the body out," "Outer arcs were rotated 15 degrees to match the ring").
3.  **Resource Management:** If local RAM/Compute is insufficient, the AI is instructed to offer/use a cloud GPU command (e.g., `/gpu`) to handle the Blender render.

### VI. Reusable AI Rules (The Brain)
*   **Rule 1: No Verbatim Guessing.** If a user doesn't provide a material, default to the lighting environment of the footage.
*   **Rule 2: Tracking Integrity.** Always solve the camera before building geometry. If the track fails at a specific frame, re-run with "looser thresholds."
*   **Rule 3: Geometry Validation.** Check if the 3D object’s base sits below the "bottom of the frame" or intersects with the ground plane naturally.
*   **Rule 4: Transparent Reporting.** Always describe the 3D scene in text before rendering (e.g., "I'm adding a glowing blue force-field box with see-through walls").