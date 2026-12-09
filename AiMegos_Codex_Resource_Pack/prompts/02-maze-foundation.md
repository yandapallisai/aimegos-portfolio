# Prompt 02 — Improve the 3D maze foundation

Improve the existing maze without unnecessarily rewriting working code. Ensure the whole maze fits in the camera frame for configurable maze sizes, wall/floor contrast is strong, entry and exit markers are obvious, wall geometry is correctly oriented, and no duplicate boundary walls are created.

Use React Three Fiber and Three.js. Use InstancedMesh for repeated walls where suitable. Keep geometry/material creation efficient and clean up resources if needed. Test at least two maze sizes and confirm the AI particle can traverse valid passages. Explain each changed component in beginner-friendly language.
