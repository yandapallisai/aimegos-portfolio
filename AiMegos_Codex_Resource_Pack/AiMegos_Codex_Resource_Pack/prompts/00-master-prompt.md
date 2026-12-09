# AiMegos — Master Codex Prompt

## Mission
Redesign the existing AiMegos website as a premium, cinematic, human-first AI website.

Core message:
**Human intelligence gives AI direction. AI expands human possibilities.**

Use https://www.seasats.com/ only as inspiration for cinematic storytelling, scroll-driven animation, immersive sections and smooth transitions. Do not copy its source code, branding, graphics or exact design. Create an original AiMegos identity.

## Before changing code
1. Inspect the complete existing React + Vite project.
2. Read the existing maze files and understand the current implementation.
3. Identify what works, what is incomplete, and what is broken.
4. Do not overwrite working code unnecessarily.
5. Provide a short implementation plan before editing.

## Visual direction
Hybrid visual system:
- Dark cinematic 3D storytelling scenes.
- Clean, premium light business sections.
- Metallic architecture and reflective dark surfaces.
- Cyan/electric-blue AI accents.
- Warm amber/orange human-intelligence accents.
- Smooth camera moves, restrained typography and generous spacing.

Palette:
- Midnight #080D16
- Navy #15283A
- Cyan #16B8CF
- Electric blue #527BFF
- Amber #E6A15B
- Off-white #F4F6F8

Typography:
- Space Grotesk for headings
- Inter for body text
- IBM Plex Mono for small technical labels

## Technology
Use the project's existing stack where possible:
- React + Vite
- Three.js
- React Three Fiber
- React Three Drei
- GSAP + ScrollTrigger
- Lenis
- CSS

Do not add dependencies without explaining why. Keep components small, reusable and understandable.

## Website narrative
1. Hero: full-screen 3D metallic maze, AI particle, aerial camera view, headline “INTELLIGENCE IN SYNC.”
2. Human intelligence meets AI: warm human neural network meets cool AI network and connects.
3. Maze demonstration: autonomous exploration versus human-guided route.
4. Complexity to clarity: scattered network nodes become an organized system.
5. Methodology: Discover, Design, Implement, Evolve.
6. Services: preserve actual AiMegos service names, claims, content and links from the existing website. Do not invent offerings.
7. Final CTA: “DON'T JUST ADOPT AI. LEARN TO WORK WITH IT INTELLIGENTLY.”

## Maze requirements
- One entrance and one exit.
- Deterministic seed and configurable size.
- Valid connected cells and correct wall geometry.
- Clearly visible entry and exit markers.
- Metallic walls and dark floor with sufficient contrast.
- AI particle follows valid passages only.
- Support DFS exploration/backtracking and BFS shortest-path calculation.
- Use the same maze, entry and exit for both demonstrations.
- Record actual metrics: visited cells, forward moves, backtracks and route length.
- Do not fabricate results.
- Explain that maze backtracking is not neural-network backpropagation.
- Make the comparison fair and explain what information each solver has.

## Animation requirements
Use GSAP ScrollTrigger for section timelines, text transitions and camera-progress values. Integrate Lenis with ScrollTrigger correctly; do not run conflicting scroll systems. Use React Three Fiber useFrame for continuous 3D movement. Clean up timelines, listeners and animation loops.

## Performance and accessibility
- Use InstancedMesh for repeated geometry where suitable.
- Avoid unnecessary React re-renders.
- Use useMemo for expensive static calculations.
- Lazy-load heavy 3D scenes.
- Reduce DPR, shadows and particle counts on mobile.
- Provide a graceful fallback when WebGL is unavailable.
- Respect prefers-reduced-motion.
- Check keyboard access, contrast, semantic headings and mobile layout.

## Suggested structure
src/
  components/
    Navbar/
    Hero/
    Maze/
      MazeScene.jsx
      MazeGenerator.js
      MazeSolver.js
      MazeWalls.jsx
      AIParticle.jsx
      MazeCamera.jsx
      MazeComparison.jsx
    Intelligence/
    Complexity/
    Methodology/
    Services/
    Footer/
  animations/
    scrollAnimations.js
    smoothScroll.js
  hooks/
  styles/
  assets/
  pages/
  App.jsx
  main.jsx

Adapt this to the existing project rather than moving files without need.

## Working method
Implement one stage at a time. After each stage:
1. Run the available lint/build commands.
2. Fix errors introduced by the changes.
3. Check the browser console where possible.
4. List files changed and explain why.
5. State what was actually tested and what remains unverified.

Do not claim that something works unless it has been tested. Keep code beginner-readable and explain important functions. Start with an audit, then improve the existing maze before building the next section.
