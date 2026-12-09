import { mulberry32, gaussian, range } from './random';

// Shared spatial layout. Every structure that transforms into another one
// reads its anchor points from here, so particles, meshes and lines stay in sync.

export const HEAD_CENTER = [-2.2, 0.05, 0];
export const CORE_SIDE_X = 2.2;
export const SEP_MAX = 1.2;

// ---- Workflow ring (scene 4) ----
export const PANEL_COUNT = 10;
export const PANEL_RING_R = 4.9;
export const PANEL_W = 2.0;
export const PANEL_H = 1.25;

export const PANELS = Array.from({ length: PANEL_COUNT }, (_, i) => {
  const rand = mulberry32(900 + i);
  const angle = (i / PANEL_COUNT) * Math.PI * 2;
  const y = i % 2 === 0 ? 0.75 : -0.75;
  return {
    angle,
    ring: [Math.sin(angle) * PANEL_RING_R, y, Math.cos(angle) * PANEL_RING_R],
    ringRot: [0, angle, 0],
    scatter: [range(rand, -7, 7), range(rand, -2.5, 3.5), range(rand, -6, 6)],
    scatterRot: [range(rand, -1, 1), range(rand, -Math.PI, Math.PI), range(rand, -0.6, 0.6)],
  };
});

// ---- Ecosystem clusters (scene 5) ----
export const CLUSTER_COUNT = 7;
export const CLUSTER_RING_R = 11;
export const CLUSTERS = Array.from({ length: CLUSTER_COUNT }, (_, i) => {
  const angle = (i / CLUSTER_COUNT) * Math.PI * 2 + 0.3;
  const y = [0.6, 2.2, 0.2, 1.6, 2.6, 0.9, 1.9][i];
  return { angle, pos: [Math.sin(angle) * CLUSTER_RING_R, y, Math.cos(angle) * CLUSTER_RING_R], radius: 1.25 };
});

// ---- Final brand structure (scene 6) ----
export const BRAND_R = 2.6;
export const BRAND_RINGS = [
  { r: 3.4, tilt: [1.2, 0.0, 0.25] },
  { r: 3.9, tilt: [0.35, 0.6, -0.2] },
  { r: 4.45, tilt: [-0.55, -0.4, 0.9] },
];

// ---- Neural network (scene 3) ----
export const NETWORK = (() => {
  const rand = mulberry32(4242);
  const nodes = [];
  let guard = 0;
  while (nodes.length < 48 && guard < 5000) {
    guard += 1;
    const p = [gaussian(rand) * 3.6, gaussian(rand) * 1.5, gaussian(rand) * 2.6];
    const dHead = Math.hypot(p[0] - HEAD_CENTER[0], p[1] - HEAD_CENTER[1], p[2]);
    const dCore = Math.hypot(p[0] - CORE_SIDE_X, p[1], p[2]);
    if (dHead < 1.7 || dCore < 1.7) continue;
    if (Math.hypot(...p) > 8) continue;
    nodes.push(p);
  }
  const dists = nodes.map((p) => Math.hypot(p[0], p[1] * 1.4, p[2]));
  const maxD = Math.max(...dists);
  const reveal = dists.map((d) => (d / maxD) * 0.85);

  const edges = [];
  const seen = new Set();
  nodes.forEach((p, i) => {
    const sorted = nodes
      .map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])])
      .filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3);
    sorted.forEach(([j, d]) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (d < 3.4 && !seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    });
  });
  return { nodes, edges, reveal };
})();
