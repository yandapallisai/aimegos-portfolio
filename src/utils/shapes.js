import * as THREE from 'three';
import { mulberry32, range, randomDirection, fibonacciPoint, gaussian } from './random';
import { MAZE, WALL_H, WALL_T, FLOOR_Y } from './maze';
import {
  HEAD_CENTER,
  CORE_SIDE_X,
  PANELS,
  PANEL_W,
  PANEL_H,
  PANEL_RING_R,
  CLUSTERS,
  CLUSTER_RING_R,
  BRAND_R,
  BRAND_RINGS,
} from './layout';

// Particle target shapes. One particle system morphs through all six:
//   A maze walls -> B AI core -> C human + AI -> D workflow -> E ecosystem -> F brand sphere

function set(arr, i, x, y, z) {
  arr[i * 3] = x;
  arr[i * 3 + 1] = y;
  arr[i * 3 + 2] = z;
}

// A — points on the maze wall surfaces + a little atmospheric dust above them.
function mazeShape(arr, n, rand) {
  const walls = MAZE.walls;
  const total = walls.reduce((s, w) => s + w.len, 0);
  const cumulative = [];
  let acc = 0;
  walls.forEach((w) => {
    acc += w.len;
    cumulative.push(acc / total);
  });
  for (let i = 0; i < n; i += 1) {
    if (rand() < 0.86) {
      const r = rand();
      let k = 0;
      while (cumulative[k] < r) k += 1;
      const w = walls[k];
      const lx = range(rand, -w.len / 2, w.len / 2);
      const ly = FLOOR_Y + rand() * WALL_H;
      const lz = (rand() > 0.5 ? 1 : -1) * (WALL_T / 2 + 0.01);
      const c = Math.cos(w.rotY);
      const s = Math.sin(w.rotY);
      set(arr, i, w.x + lx * c + lz * s, ly, w.z - lx * s + lz * c);
    } else {
      set(arr, i, range(rand, -18, 18), range(rand, FLOOR_Y + 0.4, 7), range(rand, -18, 18));
    }
  }
}

// B — dense spherical shell (scaled from a pin-point to full size in the shader).
function coreShape(arr, n, rand) {
  for (let i = 0; i < n; i += 1) {
    const [x, y, z] = fibonacciPoint(i, n);
    const r = rand() < 0.78 ? 1.55 + range(rand, -0.08, 0.12) : range(rand, 0.25, 1.4);
    set(arr, i, x * r, y * r, z * r);
  }
}

// Abstract human head in profile, facing +x (towards the AI core).
function headPoint(rand) {
  if (rand() < 0.1) {
    // neck
    const a = rand() * Math.PI * 2;
    const y = range(rand, -1.65, -0.95);
    return [-0.2 + Math.cos(a) * 0.36, y, Math.sin(a) * 0.36];
  }
  let [dx, dy, dz] = randomDirection(rand);
  const interior = rand() < 0.16;
  const r = interior ? Math.cbrt(rand()) * 0.85 : 1.0;
  let x = dx * 0.98 * r;
  let y = dy * 1.18 * r;
  let z = dz * 0.8 * r;
  if (x < 0) x *= 1.1; // fuller back of the skull
  if (y < -0.15) {
    // jaw tapers forward and narrows
    const k = (-y - 0.15) / 1.05;
    z *= 1 - k * 0.45;
    x = x * (1 - k * 0.35) + k * 0.22;
  }
  if (!interior && dx > 0.55) {
    // nose ridge
    const nose = Math.exp(-((y + 0.12) ** 2) / 0.02) * Math.exp(-(z * z) / 0.012);
    x += 0.24 * nose;
    // brow and lips
    x += 0.05 * Math.exp(-((y - 0.25) ** 2) / 0.004) * Math.exp(-(z * z) / 0.08);
    x += 0.04 * Math.exp(-((y + 0.5) ** 2) / 0.003) * Math.exp(-(z * z) / 0.02);
    // eye sockets
    x -= 0.06 * Math.exp(-((y - 0.12) ** 2) / 0.006) * Math.exp(-((Math.abs(z) - 0.3) ** 2) / 0.006);
  }
  return [x * 1.12, y * 1.12, z * 1.12];
}

// C — the human head on the left, the AI core on the right.
function humanAIShape(arr, n, rand) {
  const rot = -0.35; // turn the face slightly towards the viewer
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  for (let i = 0; i < n; i += 1) {
    if (i % 100 < 62) {
      const [x, y, z] = headPoint(rand);
      set(arr, i, HEAD_CENTER[0] + x * c + z * s, HEAD_CENTER[1] + y, HEAD_CENTER[2] - x * s + z * c);
    } else {
      const [x, y, z] = randomDirection(rand);
      const r = rand() < 0.8 ? 1.35 : range(rand, 0.3, 1.2);
      set(arr, i, CORE_SIDE_X + x * r, y * r, z * r);
    }
  }
}

const tmp = new THREE.Vector3();
const euler = new THREE.Euler();

// D — panel frames, the circular data path, spokes to the hub, floating data.
function workflowShape(arr, n, rand) {
  for (let i = 0; i < n; i += 1) {
    const roll = rand();
    const p = PANELS[i % PANELS.length];
    if (roll < 0.48) {
      // rectangle perimeter (plus a few points inside, like UI rows)
      const per = 2 * (PANEL_W + PANEL_H);
      let d = rand() * per;
      let x;
      let y;
      if (rand() < 0.2) {
        x = range(rand, -PANEL_W / 2 + 0.15, PANEL_W / 2 - 0.15);
        y = Math.round(range(rand, -2, 2)) * 0.22;
      } else if (d < PANEL_W) {
        x = d - PANEL_W / 2;
        y = PANEL_H / 2;
      } else if ((d -= PANEL_W) < PANEL_H) {
        x = PANEL_W / 2;
        y = PANEL_H / 2 - d;
      } else if ((d -= PANEL_H) < PANEL_W) {
        x = PANEL_W / 2 - d;
        y = -PANEL_H / 2;
      } else {
        d -= PANEL_W;
        x = -PANEL_W / 2;
        y = -PANEL_H / 2 + d;
      }
      tmp.set(x, y, 0.02).applyEuler(euler.set(...p.ringRot));
      set(arr, i, tmp.x + p.ring[0], tmp.y + p.ring[1], tmp.z + p.ring[2]);
    } else if (roll < 0.7) {
      const a = rand() * Math.PI * 2;
      const r = PANEL_RING_R + range(rand, -0.04, 0.04);
      set(arr, i, Math.sin(a) * r, range(rand, -0.03, 0.03), Math.cos(a) * r);
    } else if (roll < 0.85) {
      const t = rand();
      set(arr, i, p.ring[0] * t * 0.82, p.ring[1] * t, p.ring[2] * t * 0.82);
    } else {
      const [x, y, z] = randomDirection(rand);
      const r = range(rand, 6.5, 10);
      set(arr, i, x * r, y * r * 0.45, z * r);
    }
  }
}

function bezier(a, c, b, t) {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    u * u * a[2] + 2 * u * t * c[2] + t * t * b[2],
  ];
}

// E — cluster shells, energy arcs, the ground ring and a wide field.
function ecosystemShape(arr, n, rand) {
  for (let i = 0; i < n; i += 1) {
    const roll = rand();
    const k = i % CLUSTERS.length;
    const cl = CLUSTERS[k];
    if (roll < 0.36) {
      const [x, y, z] = randomDirection(rand);
      const r = cl.radius * (rand() < 0.8 ? 1.15 : range(rand, 0.2, 1));
      set(arr, i, cl.pos[0] + x * r, cl.pos[1] + y * r, cl.pos[2] + z * r);
    } else if (roll < 0.56) {
      const mid = [cl.pos[0] * 0.5, 3.2, cl.pos[2] * 0.5];
      set(arr, i, ...bezier([0, 0, 0], mid, cl.pos, rand()));
    } else if (roll < 0.7) {
      const nx = CLUSTERS[(k + 1) % CLUSTERS.length].pos;
      const mid = [(cl.pos[0] + nx[0]) * 0.62, Math.max(cl.pos[1], nx[1]) + 1.5, (cl.pos[2] + nx[2]) * 0.62];
      set(arr, i, ...bezier(cl.pos, mid, nx, rand()));
    } else if (roll < 0.8) {
      const a = rand() * Math.PI * 2;
      set(arr, i, Math.sin(a) * CLUSTER_RING_R, FLOOR_Y + 0.3, Math.cos(a) * CLUSTER_RING_R);
    } else {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 20;
      set(arr, i, Math.sin(a) * r, range(rand, FLOOR_Y + 0.2, 7), Math.cos(a) * r);
    }
  }
}

// F — geodesic brand sphere: icosahedron edges, inner shell, orbit rings, halo.
function brandShape(arr, n, rand) {
  const ico = new THREE.IcosahedronGeometry(BRAND_R, 3);
  const edges = new THREE.EdgesGeometry(ico, 1);
  const ep = edges.attributes.position.array;
  const edgeCount = ep.length / 6;
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) {
    const roll = rand();
    if (roll < 0.55) {
      const e = Math.floor(rand() * edgeCount) * 6;
      const t = rand();
      v.set(ep[e] + (ep[e + 3] - ep[e]) * t, ep[e + 1] + (ep[e + 4] - ep[e + 1]) * t, ep[e + 2] + (ep[e + 5] - ep[e + 2]) * t);
      v.normalize().multiplyScalar(BRAND_R);
      set(arr, i, v.x, v.y, v.z);
    } else if (roll < 0.7) {
      const [x, y, z] = randomDirection(rand);
      const r = 1.25 + gaussian(rand) * 0.05;
      set(arr, i, x * r, y * r, z * r);
    } else if (roll < 0.9) {
      const ring = BRAND_RINGS[i % BRAND_RINGS.length];
      const a = rand() * Math.PI * 2;
      v.set(Math.cos(a) * ring.r, Math.sin(a) * ring.r, 0).applyEuler(euler.set(...ring.tilt));
      set(arr, i, v.x, v.y, v.z);
    } else {
      const [x, y, z] = randomDirection(rand);
      const r = range(rand, 6, 11);
      set(arr, i, x * r, y * r, z * r);
    }
  }
  ico.dispose();
  edges.dispose();
}

export function buildParticleTargets(count) {
  const rand = mulberry32(7);
  const A = new Float32Array(count * 3);
  const B = new Float32Array(count * 3);
  const C = new Float32Array(count * 3);
  const D = new Float32Array(count * 3);
  const E = new Float32Array(count * 3);
  const F = new Float32Array(count * 3);
  const R = new Float32Array(count * 4);
  mazeShape(A, count, rand);
  coreShape(B, count, rand);
  humanAIShape(C, count, rand);
  workflowShape(D, count, rand);
  ecosystemShape(E, count, rand);
  brandShape(F, count, rand);
  for (let i = 0; i < count * 4; i += 1) R[i] = rand();
  return { A, B, C, D, E, F, R };
}
