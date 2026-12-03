Based on the visual workflows and design principles shown in the tutorial, here are the reusable motion-design rules an AI video editor should adopt for high-quality, professional output.

### 1. The "Golden Rule" of Easing (Spline Management)
*   **The Rule:** Never use linear keyframes for UI or text elements.
*   **Application:** All entrances and exits must use an "S-Curve" in the Spline Editor.
*   **AI Logic:** If an object moves from Point A to Point B, the velocity should peak in the middle of the duration and taper off smoothly (Ease-In/Ease-Out).
*   **Avoid:** Abrupt stops. They make the motion look "robotic" or like a technical error.

### 2. Text Animation & Typography
*   **Technique:** Use "Text+" nodes rather than basic Text for better kerning and shading options. 
*   **Pattern:** Animate the "Write-On" property for a storytelling feel, or use a "Transform" node to slide text up from a transparent mask.
*   **AI Rule:** Text should appear 0.2 seconds before the corresponding audio keyword and finish its entrance exactly on the beat or syllable.
*   **Avoid:** Using more than two different fonts in a single scene. Keep text within the "Title Safe" area to ensure visibility across all devices.

### 3. Asset Entrances & Physicality
*   **Technique:** "Overshoot" or "Pop" entrances.
*   **Pattern:** When a logo or icon appears, scale it from 0% to 110%, then settle back to 100% over 5-7 frames.
*   **AI Logic:** This mimics physical elasticity, making the asset feel "real." 
*   **When to Use:** For logos, buttons, or call-to-action overlays.
*   **When to Avoid:** For long paragraphs of text or subtle background elements.

### 4. Shadows and Bevels (Creating Depth)
*   **Technique:** The "Layered Shadow" approach.
*   **Pattern:** Instead of one heavy black shadow, use a "Drop Shadow" node with a high blur radius and low opacity (20–30%). 
*   **AI Rule:** If an element is "above" another (like a window over a background), the shadow should be larger and softer. If it is "on" the background, the shadow should be tight and sharp.
*   **Avoid:** Inner glows or heavy bevels on modern "flat" designs; they look dated.

### 5. Dynamic Arrows & Pathing
*   **Technique:** The "Write-On" vector path.
*   **Pattern:** Use a "Paint" node or a "Background" node masked by a "Polygon" path. Animate the "Length" or "Write-On" property.
*   **AI Logic:** Arrows should always follow the natural eye-line of the viewer, leading them from the subject to the supplemental information.
*   **Avoid:** Static arrows. They feel like a PowerPoint slide rather than a video.

### 6. Motion Blur (The "Pro" Switch)
*   **Technique:** Enable "Motion Blur" in the "Settings" tab of any Transform or Merge node.
*   **Pattern:** Set the Quality to at least 2 and the Shutter Angle to 180 degrees.
*   **AI Rule:** Any movement faster than 100 pixels per frame *must* have motion blur enabled to prevent "strobing."
*   **When to Avoid:** When animating fine lines or very small text where legibility is the priority over realism.

### 7. Scene Composition & Hierarchy
*   **Technique:** The "Negative Space" balance.
*   **Pattern:** If the tutorial subject is on the left, all motion graphics (text, arrows) should occupy the right two-thirds of the frame.
*   **AI Logic:** Use a "Background" node with a slight gradient or a blurred version of the footage to create a "canvas" for the motion design. 
*   **Avoid:** "Crowding" the speaker's face. Maintain a margin of at least 10% from the edges of the frame for all vital information.

### 8. Camera Moves (Virtual Cinematography)
*   **Technique:** Subtle "Ken Burns" or Z-axis pushes.
*   **Pattern:** In Fusion, use a "Camera3D" node or a simple "Transform" node to create a constant 1.05x zoom-in throughout a static explanation.
*   **AI Rule:** A camera move should never stop moving while a person is talking; the motion provides a sense of forward momentum.
*   **Avoid:** Zooming out during a climax or important point; zooming *in* signifies importance.

### Summary Checklist for AI Processing:
1.  **Check Splines:** Are all curves smoothed?
2.  **Check Blur:** Is Motion Blur toggled on for all moving assets?
3.  **Check Depth:** Does the top-most layer have a soft drop shadow?
4.  **Check Sync:** Does the "Write-On" effect match the audio cadence?
5.  **Check Margin:** Is all text within the safe zone?