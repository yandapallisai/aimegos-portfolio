# Prompt 04 — Cinematic scroll storytelling

Implement scroll-driven storytelling using GSAP, ScrollTrigger and Lenis, integrated with the existing React Three Fiber scene.

Sequence:
1. Start with an aerial view of the complete maze.
2. As the visitor scrolls, move the camera closer.
3. Reveal the autonomous exploration journey.
4. Show dead ends and backtracking.
5. Transition to the human-guided route.
6. Reveal the exit and transition toward the next section.

Animate text and section transitions with restraint. Connect Lenis and ScrollTrigger using the supported integration pattern. Avoid competing scroll loops. Clean up GSAP timelines and listeners on unmount. Respect prefers-reduced-motion and provide a mobile-friendly reduced animation.
