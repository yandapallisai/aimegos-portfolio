// Shared, mutable story state.
// GSAP (ScrollController) writes into this object; the 3D scene reads it inside
// useFrame. Nothing here triggers React re-renders, which keeps the frame loop cheap.

export const STORY_LENGTH = 100;

export const SCENES = [
  { index: 1, key: 'complexity', label: 'Complexity', start: 0, end: 18 },
  { index: 2, key: 'spark', label: 'The Spark', start: 18, end: 36 },
  { index: 3, key: 'together', label: 'Together', start: 36, end: 55 },
  { index: 4, key: 'transformation', label: 'Transformation', start: 55, end: 72 },
  { index: 5, key: 'possibilities', label: 'Possibilities', start: 72, end: 86 },
  { index: 6, key: 'reveal', label: 'AiMegos', start: 86, end: 100 },
];

export const story = {
  t: 0, // master timeline position, 0..100
  intro: 0, // dark -> lit reveal on page load
  dissolve: 0, // maze walls burn away into particles
  morph: 0, // particle shape index: 0 maze, 1 core, 2 human+AI, 3 workflow, 4 ecosystem, 5 brand sphere
  spark: 0, // the first golden particle ignites
  coreGrow: 0, // spark expands into the AI core
  rings: 0, // glass rings appear around the core
  human: 0, // human silhouette forms beside the core
  approach: 0, // human and AI move towards each other
  connect: 0, // golden bridge between them
  neural: 0, // neural network spreads outward
  workflow: 0, // network nodes become workflow panels
  align: 0, // panels align into an organised system
  flow: 0, // workflow paths illuminate sequentially
  eco: 0, // ecosystem forms
  pull: 0, // camera pulls back to reveal the full ecosystem
  final: 0, // everything converges into the brand structure
  logo: 0, // logo reveal
  pointer: { x: 0, y: 0 },
};

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (v) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
// Normalised progress of v inside [a, b].
export const seg = (v, a, b) => clamp01((v - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;

export function sceneIndexAt(t) {
  for (let i = SCENES.length - 1; i >= 0; i -= 1) {
    if (t >= SCENES[i].start) return i;
  }
  return 0;
}
