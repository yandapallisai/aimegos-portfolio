import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../../utils/random';
import * as S from './emberShaders';

/* Ember & Edge — a night camp in the Byron forest.
   Log fire, bamboo, creek with a footbridge, bell tents and one shared wind.
   The three retreat days change the mood: calm mist, tall fire, clear windy sky. */

const GROUND = -1.5;
const WATER = -1.74;
const FIRE_X = S.FIRE_POS[0];
const TENTS = [
  { x: -2.35, z: -6.9, s: 1.2, turn: 0.3 },
  { x: 2.7, z: -7.6, s: 1.15, turn: -0.3 },
];
const CREEK = [[-18, 4.4], [-8, 3.7], [-3, 3.0], [0, 2.75], [2.1, 2.1], [3.0, 0.2], [3.3, -2.5], [4.6, -6], [8, -13]];
const BRIDGE = { x: 3.16, z: -1.5 };

// Day 1 Reset, Day 2 Ember, Day 3 Edge.
const DAYS = [
  { height: 0.5, fire: 0.62, sparks: 0.22, mist: 1.0, stars: 0.55, wind: 0.22 },
  { height: 0.86, fire: 1.2, sparks: 1.0, mist: 0.42, stars: 0.6, wind: 0.34 },
  { height: 0.66, fire: 0.85, sparks: 0.55, mist: 0.06, stars: 1.25, wind: 0.8 },
];

function creekDistance(x, z) {
  let best = 99;
  for (let i = 0; i < CREEK.length - 1; i++) {
    const [ax, az] = CREEK[i];
    const [bx, bz] = CREEK[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best + Math.sin(x * 2.3 + z) * 0.1 + Math.sin(z * 3.1) * 0.07;
}

function groundY(x, z) {
  const bumps = Math.sin(x * 0.7 + z * 0.4) * 0.05 + Math.sin(x * 1.9 - z * 1.3) * 0.035;
  const bank = Math.min(1, Math.max(0, (creekDistance(x, z) - 0.42) / 0.7));
  return GROUND + bumps * bank - (1 - bank * bank * (3 - 2 * bank)) * 0.5;
}

// Open ground: not in the creek, the fire ring, a tent or on the bridge.
function isClear(x, z, fire = 1.3) {
  if (creekDistance(x, z) < 1.0 || Math.hypot(x - FIRE_X, z) < fire) return false;
  if (Math.abs(x - BRIDGE.x) < 1.7 && Math.abs(z - BRIDGE.z) < 0.6) return false;
  return TENTS.every((t) => Math.hypot(x - t.x, z - t.z) > 1.95 * t.s);
}

function instanced(base, count, attrs) {
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  Object.entries(base.attributes).forEach(([k, v]) => g.setAttribute(k, v));
  Object.entries(attrs).forEach(([k, [arr, n]]) => g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(arr), n)));
  g.instanceCount = count;
  return g;
}

function leafGeometry() {
  const g = new THREE.BufferGeometry();
  const row = (w, z) => [-w, -z * z * 0.28, z, w, -z * z * 0.28, z];
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, ...row(0.085, 0.28), ...row(0.065, 0.65), 0, -0.28, 1], 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]);
  return g;
}

// Tapered tube along a curve: trunks and branches.
function limb(points, r0, r1, seg = 14, rad = 8) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const tube = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const pos = tube.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const centre = curve.getPointAt(i / seg);
    const r = r0 + (r1 - r0) * Math.pow(i / seg, 0.7);
    for (let j = 0; j <= rad; j++) {
      const k = i * (rad + 1) + j;
      v.fromBufferAttribute(pos, k).sub(centre).multiplyScalar(r * (1 + 0.12 * Math.sin(j * 2.4 + i * 0.6))).add(centre);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  return tube;
}

function buildTerrain() {
  const g = new THREE.PlaneGeometry(44, 34, 150, 120);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -4);
  const pos = g.attributes.position;
  const bank = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, groundY(x, z));
    bank[i] = creekDistance(x, z);
  }
  g.setAttribute('aBank', new THREE.BufferAttribute(bank, 1));
  g.computeVertexNormals();
  return g;
}

function buildForest(mobile) {
  const rnd = mulberry32(42);
  const between = (a, b) => a + (b - a) * rnd();
  const cane = { aRoot: [], aDim: [], aLean: [] };
  const leaf = { aRoot: [], aPos: [], aLeaf: [], aFlex: [] };
  let canes = 0;
  let leaves = 0;

  // A spray of leaves fanning out from one point.
  const spray = (root, at, n, size, flex) => {
    const dir = rnd() * Math.PI * 2;
    const reach = between(0.25, 0.95);
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n;
      const yaw = dir + between(-0.9, 0.9);
      leaf.aRoot.push(...root);
      leaf.aPos.push(at[0] + Math.sin(dir) * reach * t + between(-0.06, 0.06), at[1] + t * 0.22 - t * t * 0.45, at[2] + Math.cos(dir) * reach * t);
      leaf.aLeaf.push(yaw, between(0.1, 1.1), size * between(0.7, 1.3), rnd());
      leaf.aFlex.push(flex);
      leaves++;
    }
  };

  // Groves: left of the headline, right edge, and a belt behind the tents.
  const groves = [
    { n: 44, x: [-15, -6], z: [-9, 0.5] },
    { n: 40, x: [4.6, 12], z: [-9, 0.5] },
    { n: 46, x: [-12, 11], z: [-14.5, -10.5] },
    { n: 8, x: [-6, -4.4], z: [-11, -8] },
  ];
  // Keep a gap in the canes so the moon shows through.
  const hidesMoon = (x, z) => z < -3 && Math.abs(x - (0.36 * (10 - z) - 2.7)) < 0.075 * (10 - z);
  groves.forEach((gr) => {
    const n = Math.round(gr.n * (mobile ? 0.5 : 1));
    for (let i = 0; i < n; i++) {
      let x;
      let z;
      let tries = 0;
      do {
        // Bamboo grows in clumps.
        x = between(...gr.x);
        z = between(...gr.z);
        x += (Math.round(x / 1.6) * 1.6 - x) * 0.55;
        z += (Math.round(z / 1.6) * 1.6 - z) * 0.55;
      } while (!isClear(x, z) && tries++ < 12);
      if (!isClear(x, z) || hidesMoon(x, z)) continue;
      const h = between(6.5, 10.5);
      const lean = [between(-0.16, 0.16), between(-0.1, 0.16)];
      const root = [x, groundY(x, z) - 0.05, z];
      cane.aRoot.push(...root);
      cane.aDim.push(h, between(0.045, 0.09), rnd(), 0);
      cane.aLean.push(...lean);
      canes++;
      const sprays = mobile ? 7 : 11;
      for (let s = 0; s < sprays; s++) {
        const y = h * (0.3 + 0.7 * Math.sqrt((s + rnd()) / sprays));
        spray(root, [lean[0] * y * y * 0.1, y, lean[1] * y * y * 0.1], mobile ? 6 : 8, between(0.36, 0.62), 0.0075);
      }
    }
  });

  // Twisted rainforest trees framing the camp, with leafy branches.
  const limbs = [];
  const tree = (x, z, h, r, twist) => {
    const y = groundY(x, z) - 0.2;
    const path = [[x, y, z], [x + twist * 0.5, y + h * 0.3, z + 0.2], [x - twist * 0.3, y + h * 0.6, z], [x + twist, y + h, z - 0.2]];
    limbs.push(limb(path, r, r * 0.55, 20, 10));
    for (let b = 0; b < 7; b++) {
      const t = 0.42 + b * 0.085;
      const a = b * 2.4 + twist;
      const s = [x + twist * 0.3 * (t - 0.3), y + h * t, z];
      const L = between(1.4, 2.7);
      const e = [s[0] + Math.cos(a) * L, s[1] + between(0.3, 1), s[2] + Math.sin(a) * L * 0.7];
      limbs.push(limb([s, [(s[0] + e[0]) / 2, s[1] + 0.15, (s[2] + e[2]) / 2], e], r * 0.28, 0.02, 8, 5));
      for (let k = 0; k < (mobile ? 5 : 10); k++) {
        const u = between(0.35, 1.05);
        const p = [s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * u, s[2] + (e[2] - s[2]) * u];
        spray([x, y, z], [p[0] - x, p[1] - y, p[2] - z], 9, between(0.4, 0.62), 0.0022);
      }
    }
  };
  tree(-5.6, -3.2, 8.5, 0.34, 0.7);
  tree(5.0, -4.6, 8.8, 0.36, -0.6);
  tree(-0.6, -11.5, 9.5, 0.34, 0.8);

  // Undergrowth: grass tufts and ferns.
  const blades = [];
  for (let i = 0; i < 7; i++) {
    const h = between(0.55, 1);
    const lean = between(0.1, 0.4);
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute([-0.018, 0, 0, 0.018, 0, 0, -0.012, h * 0.55, lean * 0.35, 0.012, h * 0.55, lean * 0.35, 0, h, lean], 3));
    b.setAttribute('aFlex', new THREE.Float32BufferAttribute([0, 0, h * 0.55, h * 0.55, h], 1));
    b.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    b.computeVertexNormals();
    b.rotateY(i * 2.4);
    b.translate(between(-0.1, 0.1), 0, between(-0.1, 0.1));
    blades.push(b);
  }
  const fronds = [];
  for (let f = 0; f < 8; f++) {
    const pos = [];
    const flex = [];
    for (let i = 1; i <= 13; i++) {
      const t = i / 13;
      const out = t * 0.85;
      const y = Math.sin(t * 2.2) * 0.5;
      const w = 0.24 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12));
      for (const s of [-1, 1]) {
        pos.push(0, y, out - 0.03, 0, y, out + 0.025, s * w, y - 0.05, out + 0.1);
        flex.push(t * 0.7, t * 0.7, t * 0.7 + 0.1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aFlex', new THREE.Float32BufferAttribute(flex, 1));
    g.computeVertexNormals();
    g.rotateY((f / 8) * Math.PI * 2 + between(-0.2, 0.2));
    fronds.push(g);
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const scatter = (n, xr, zr, size, fire) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const x = between(...xr);
      const z = between(...zr);
      if (!isClear(x, z, fire)) continue;
      const s = between(...size);
      out.push(m.clone().compose(new THREE.Vector3(x, groundY(x, z) - 0.02, z), q.clone().setFromAxisAngle(up, rnd() * 6.28), new THREE.Vector3(s, s, s)));
    }
    return out;
  };

  const base = leafGeometry();
  return {
    canes: instanced(new THREE.CylinderGeometry(1, 1, 1, 7, 12, true), canes, { aRoot: [cane.aRoot, 3], aDim: [cane.aDim, 4], aLean: [cane.aLean, 2] }),
    leaves: instanced(base, leaves, { aRoot: [leaf.aRoot, 3], aPos: [leaf.aPos, 3], aLeaf: [leaf.aLeaf, 4], aFlex: [leaf.aFlex, 1] }),
    trees: mergeGeometries(limbs),
    grass: mergeGeometries(blades),
    grassAt: scatter(mobile ? 500 : 1500, [-11, 10], [-8, 6.5], [0.16, 0.42], 2.25),
    fern: mergeGeometries(fronds),
    fernAt: scatter(mobile ? 30 : 75, [-10, 9], [-7, 5.5], [0.5, 1.1], 2.6),
  };
}

function buildCamp() {
  const rnd = mulberry32(7);
  // Logs: a rough crossed stack.
  const logs = [
    [0.0, 0.13, 0.1, 1.75, 0.12, 0.25, 0.02],
    [0.05, 0.14, -0.28, 1.6, 0.11, -0.3, 0.05],
    [-0.12, 0.34, -0.05, 1.5, 0.1, 1.05, 0.12],
    [0.16, 0.36, 0.02, 1.45, 0.09, -0.95, -0.15],
    [0.02, 0.52, 0.0, 1.15, 0.08, 0.1, 0.32],
  ].map(([x, y, z, len, r, yaw, tilt]) => {
    const g = new THREE.CylinderGeometry(r * 0.88, r, len, 14, 10);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.1 * Math.sin(p.getY(i) * 9 + Math.atan2(p.getZ(i), p.getX(i)) * 3);
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    g.rotateZ(Math.PI / 2 + tilt);
    g.rotateY(yaw);
    g.translate(FIRE_X + x, GROUND + y, z);
    return g;
  });

  const rock = (r, sx, sy, sz) => {
    const g = new THREE.IcosahedronGeometry(r, 2);
    const p = g.attributes.position;
    const o = rnd() * 9;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i);
      const k = 1 + 0.14 * Math.sin(v.x * 5 / r + o) * Math.sin(v.y * 4 / r + o * 2) + 0.08 * Math.sin(v.z * 7 / r + o);
      p.setXYZ(i, v.x * k * sx, v.y * k * sy, v.z * k * sz);
    }
    g.computeVertexNormals();
    return g;
  };
  const stones = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2;
    const g = rock(0.16 + rnd() * 0.06, 1.15, 0.8, 1);
    g.rotateY(rnd() * 6);
    g.translate(FIRE_X + Math.cos(a) * 1.02, GROUND + 0.04, Math.sin(a) * 0.92);
    stones.push(g);
  }
  // Creek stones along both banks.
  for (let i = 0; i < 70; i++) {
    const s = rnd() * (CREEK.length - 1);
    const k = Math.floor(s);
    const f = s - k;
    const side = rnd() > 0.5 ? 1 : -1;
    const x = CREEK[k][0] + (CREEK[k + 1][0] - CREEK[k][0]) * f + side * (0.5 + rnd() * 0.45) * (k > 3 ? 1 : 0.2);
    const z = CREEK[k][1] + (CREEK[k + 1][1] - CREEK[k][1]) * f + side * (0.5 + rnd() * 0.45) * (k > 3 ? 0.2 : 1);
    if (Math.abs(x - BRIDGE.x) < 1.5 && Math.abs(z - BRIDGE.z) < 0.55) continue;
    const g = rock(0.1 + rnd() * 0.16, 1.2, 0.65, 1);
    g.rotateY(rnd() * 6);
    g.translate(x, WATER + 0.03, z);
    stones.push(g);
  }

  // Footbridge: two beams and slightly uneven planks, with a low arch.
  const planks = [];
  const arch = (u) => GROUND + 0.1 + 0.16 * (1 - u * u);
  for (let i = 0; i < 17; i++) {
    const u = (i / 16) * 2 - 1;
    const g = new THREE.BoxGeometry(0.135, 0.05, 1.0 + rnd() * 0.06);
    g.rotateZ(-u * 0.2);
    g.rotateY((rnd() - 0.5) * 0.04);
    g.translate(BRIDGE.x + u * 1.3, arch(u) + rnd() * 0.012, BRIDGE.z);
    planks.push(g);
  }
  [-0.42, 0.42].forEach((z) => {
    for (let i = 0; i < 8; i++) {
      const u = ((i + 0.5) / 8) * 2 - 1;
      const g = new THREE.BoxGeometry(0.35, 0.11, 0.09);
      g.rotateZ(-u * 0.2);
      g.translate(BRIDGE.x + u * 1.3, arch(u) - 0.08, BRIDGE.z + z);
      planks.push(g);
    }
  });

  // Bell tents: short wall, sweeping cone roof, guy ropes and string lights.
  const bulbs = [];
  const sag = [];
  const ropes = [];
  const tents = TENTS.map((t) => {
    const profile = [];
    for (let i = 0; i <= 22; i++) {
      const h = i / 22;
      const r = h < 0.22 ? 1.5 - h * 0.12 : 1.5 * Math.pow(1 - (h - 0.22) / 0.78, 1.18) + 0.02;
      profile.push(new THREE.Vector2(Math.max(r, 0.015), h * 2.35));
    }
    const g = new THREE.LatheGeometry(profile, 72);
    const p = g.attributes.position;
    const info = new Float32Array(p.count * 2);
    const warm = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const h = p.getY(i) / 2.35;
      const a = Math.atan2(x, z);
      // Canvas sags between the twelve seams.
      const k = 1 - 0.035 * (1 - Math.abs(Math.cos(a * 6))) * (1 - h);
      p.setX(i, x * k);
      p.setZ(i, z * k);
      info[i * 2] = a;
      info[i * 2 + 1] = h;
      warm[i] = 1;
    }
    g.setAttribute('aTent', new THREE.BufferAttribute(info, 2));
    g.setAttribute('aWarm', new THREE.BufferAttribute(warm, 1));
    g.computeVertexNormals();
    g.scale(t.s, t.s, t.s);
    g.rotateY(t.turn);
    g.translate(t.x, GROUND - 0.02, t.z);

    const at = (a, r, y) => [t.x + Math.sin(a + t.turn) * r * t.s, GROUND + y * t.s, t.z + Math.cos(a + t.turn) * r * t.s];
    for (let i = 0; i < 34; i++) {
      const a = -1.7 + (i / 33) * 3.4;
      bulbs.push(...at(a, 1.55, 0.56 - 0.07 * Math.abs(Math.sin(a * 3))));
      sag.push(Math.abs(Math.sin(a * 3)));
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ropes.push(...at(a, 1.48, 0.52), ...at(a, 2.15, 0.02));
    }
    return g;
  });
  // One long string of lights swinging between the two tents.
  const a = TENTS[0];
  const b = TENTS[1];
  for (let i = 1; i < 30; i++) {
    const u = i / 30;
    const dip = Math.sin(u * Math.PI);
    bulbs.push(a.x + (b.x - a.x) * u, GROUND + 2.75 - dip * 0.75, a.z + (b.z - a.z) * u);
    sag.push(dip * 2);
  }
  const bulbGeo = new THREE.BufferGeometry();
  bulbGeo.setAttribute('position', new THREE.Float32BufferAttribute(bulbs, 3));
  bulbGeo.setAttribute('aSag', new THREE.Float32BufferAttribute(sag, 1));
  const ropeGeo = new THREE.BufferGeometry();
  ropeGeo.setAttribute('position', new THREE.Float32BufferAttribute(ropes, 3));

  return { logs: mergeGeometries(logs), stones: mergeGeometries(stones), bridge: mergeGeometries(planks), tents: mergeGeometries(tents), bulbs: bulbGeo, ropes: ropeGeo };
}

// Ten places around the fire, one per guest: cut logs with a cushion each.
function buildSeats() {
  const rnd = mulberry32(21);
  const logs = [];
  const cushions = [];
  for (let i = 0; i < 10; i++) {
    const a = ((i + 0.5) / 10) * Math.PI * 2;
    const x = FIRE_X + Math.cos(a) * 1.95;
    const z = Math.sin(a) * 1.65;
    const y = groundY(x, z) - 0.03;
    const h = 0.27 + rnd() * 0.04;
    const log = new THREE.CylinderGeometry(0.18, 0.2, h, 14, 1);
    log.rotateY(rnd() * 6);
    log.translate(x, y + h / 2, z);
    logs.push(log);
    const cushion = new THREE.SphereGeometry(0.2, 18, 10);
    cushion.scale(1, 0.3, 1);
    cushion.translate(x, y + h + 0.035, z);
    cushions.push(cushion);
  }
  return { seats: mergeGeometries(logs), cushions: mergeGeometries(cushions) };
}

function Instances({ geometry, material, at }) {
  const ref = useRef();
  useEffect(() => {
    at.forEach((m, i) => ref.current.setMatrixAt(i, m));
    ref.current.instanceMatrix.needsUpdate = true;
  }, [at]);
  return <instancedMesh ref={ref} args={[geometry, material, at.length]} frustumCulled={false} />;
}

export default function EmberCamp({ motion, isMobile, stage = 0 }) {
  const U = useMemo(() => S.createUniforms(), []);

  const geo = useMemo(() => {
    const seeds = (n, seed) => {
      const r = mulberry32(seed);
      return Array.from({ length: n * 4 }, () => r());
    };
    const plane = (w, h, x, y, z) => new THREE.PlaneGeometry(w, h).translate(x, y, z);
    const sparks = new THREE.BufferGeometry();
    const n = isMobile ? 110 : 260;
    sparks.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    sparks.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds(n, 3), 4));
    const water = new THREE.PlaneGeometry(44, 24);
    water.rotateX(-Math.PI / 2);
    water.translate(0, WATER, -2);
    const flying = isMobile ? 12 : 26;
    return {
      ...buildForest(isMobile),
      ...buildCamp(),
      ...buildSeats(),
      terrain: buildTerrain(),
      water,
      sparks,
      sky: new THREE.PlaneGeometry(150, 60),
      ridge: new THREE.PlaneGeometry(90, 22),
      coals: new THREE.CircleGeometry(0.86, 40),
      flames: [-0.3, 0.02, 0.34].map((z, i) => plane(3.5 - i * 0.35, 3.5 - i * 0.55, FIRE_X + [0.1, 0, -0.08][i], GROUND + 0.1 + (3.5 - i * 0.55) / 2, z)),
      smoke: plane(6.5, 7.5, FIRE_X, GROUND + 4.1, -0.5),
      mist: [
        plane(40, 3.4, 0, -0.3, -12),
        plane(36, 2.4, 0, -0.6, -8.8),
        plane(30, 1.7, 0, -0.85, -4.6),
        plane(26, 1.1, 0, -1.15, 1.7),
      ],
      flying: instanced(leafGeometry(), flying, { aSeed: [seeds(flying, 11), 4] }),
    };
  }, [isMobile]);

  const mat = useMemo(() => {
    const pixel = Math.min(window.devicePixelRatio || 1, 2);
    return {
      sky: S.skyMaterial(U),
      ridgeFar: S.ridgeMaterial(U, { seed: 1.3, tone: [0.0075, 0.013, 0.013], top: 7.6 }),
      ridgeNear: S.ridgeMaterial(U, { seed: 4.1, tone: [0.0035, 0.0065, 0.006], top: 5.4 }),
      ground: S.groundMaterial(U),
      water: S.waterMaterial(U),
      cane: S.caneMaterial(U),
      leaf: S.leafMaterial(U),
      bark: S.solidMaterial(U, { dark: [0.018, 0.016, 0.012], light: [0.085, 0.074, 0.055], scale: [14, 7], bump: 1.5 }),
      stone: S.solidMaterial(U, { dark: [0.03, 0.03, 0.03], light: [0.15, 0.14, 0.13], scale: [8, 8] }),
      plank: S.solidMaterial(U, { dark: [0.05, 0.036, 0.024], light: [0.24, 0.185, 0.125], scale: [2, 14], bump: 0.6 }),
      seat: S.solidMaterial(U, { dark: [0.06, 0.04, 0.024], light: [0.26, 0.18, 0.11], scale: [12, 3] }),
      cushion: S.solidMaterial(U, { dark: [0.2, 0.125, 0.045], light: [0.42, 0.29, 0.13], scale: [16, 16], bump: 0.35 }),
      grass: S.plantMaterial(U, { dark: [0.02, 0.035, 0.008], light: [0.15, 0.16, 0.04] }),
      fern: S.plantMaterial(U, { dark: [0.014, 0.035, 0.01], light: [0.07, 0.13, 0.03] }),
      log: S.logMaterial(U),
      coals: S.coalMaterial(U),
      flames: [S.flameMaterial(U, { seed: 0.21, gain: 0.85 }), S.flameMaterial(U, { seed: 1.73, gain: 1 }), S.flameMaterial(U, { seed: 3.37, gain: 0.8 })],
      smoke: S.smokeMaterial(U),
      mist: [0.55, 0.5, 0.4, 0.22].map((strength, i) => S.mistMaterial(U, { seed: i * 1.7 + 0.4, strength })),
      spark: S.sparkMaterial(U, pixel),
      flying: S.flyingLeafMaterial(U),
      tent: S.tentMaterial(U),
      bulb: S.bulbMaterial(U, pixel),
      rope: new THREE.LineBasicMaterial({ color: '#2a241b', transparent: true, opacity: 0.6, fog: false }),
    };
  }, [U]);

  useEffect(
    () => () => {
      [geo, mat].forEach((set) => Object.values(set).flat().forEach((o) => o && o.dispose && o.dispose()));
      U.uNoise.value.dispose();
    },
    [geo, mat, U]
  );

  // Moving the pointer stirs the air: a breeze in the direction of travel.
  const breeze = useRef(0);
  useEffect(() => {
    if (isMobile || motion < 1) return undefined;
    let last = null;
    const onMove = (e) => {
      if (last !== null) breeze.current = THREE.MathUtils.clamp(breeze.current + ((e.clientX - last) / window.innerWidth) * 2.2, -0.9, 0.9);
      last = e.clientX;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isMobile, motion]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const day = DAYS[stage % DAYS.length];
    const ease = 1 - Math.exp(-dt * 1.1);
    const to = (u, v) => {
      u.value += (v - u.value) * ease;
    };
    U.uTime.value += dt * motion;
    const t = U.uTime.value;
    breeze.current *= Math.exp(-dt * 1.5);
    to(U.uWind, day.wind * (0.75 + 0.35 * Math.sin(t * 0.43) + 0.2 * Math.sin(t * 1.07)) + breeze.current);
    U.uDrift.value += dt * motion * (0.35 + U.uWind.value * 1.6);
    to(U.uHeight, day.height);
    to(U.uSparks, day.sparks);
    to(U.uMist, day.mist);
    to(U.uStars, day.stars);
    // Firelight flickers irregularly around the day's level.
    const flicker = 1 + 0.1 * Math.sin(t * 9.1) + 0.07 * Math.sin(t * 14.7 + 1) + 0.06 * Math.sin(t * 23.3 + 2);
    U.uFire.value += (day.fire * flicker - U.uFire.value) * (1 - Math.exp(-dt * 6));
  });

  return (
    <group>
      <mesh geometry={geo.sky} material={mat.sky} position={[0, 8, -44]} renderOrder={1} />
      <mesh geometry={geo.ridge} material={mat.ridgeFar} position={[0, -1.5, -30]} renderOrder={-9} />
      <mesh geometry={geo.ridge} material={mat.ridgeNear} position={[0, -1.5, -20]} renderOrder={-8} />
      <mesh geometry={geo.terrain} material={mat.ground} />
      <mesh geometry={geo.water} material={mat.water} />
      <mesh geometry={geo.trees} material={mat.bark} />
      <mesh geometry={geo.canes} material={mat.cane} frustumCulled={false} />
      <mesh geometry={geo.leaves} material={mat.leaf} frustumCulled={false} />
      <Instances geometry={geo.grass} material={mat.grass} at={geo.grassAt} />
      <Instances geometry={geo.fern} material={mat.fern} at={geo.fernAt} />
      <mesh geometry={geo.stones} material={mat.stone} />
      <mesh geometry={geo.seats} material={mat.seat} />
      <mesh geometry={geo.cushions} material={mat.cushion} />
      <mesh geometry={geo.bridge} material={mat.plank} />
      <mesh geometry={geo.tents} material={mat.tent} />
      <lineSegments geometry={geo.ropes} material={mat.rope} />
      <points geometry={geo.bulbs} material={mat.bulb} renderOrder={4} />
      {geo.mist.map((g, i) => (
        <mesh key={i} geometry={g} material={mat.mist[i]} renderOrder={[1, 2, 5, 12][i]} />
      ))}
      <mesh geometry={geo.coals} material={mat.coals} position={[FIRE_X, GROUND + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={6} />
      <mesh geometry={geo.logs} material={mat.log} />
      <mesh geometry={geo.smoke} material={mat.smoke} renderOrder={7} />
      {geo.flames.map((g, i) => (
        <mesh key={i} geometry={g} material={mat.flames[i]} renderOrder={8 + i} />
      ))}
      <points geometry={geo.sparks} material={mat.spark} frustumCulled={false} renderOrder={11} />
      <mesh geometry={geo.flying} material={mat.flying} frustumCulled={false} />
    </group>
  );
}

// Own framing: the camp needs a ground line, so it uses a camera per layout
// instead of the shared "shift and shrink the scene" rule.
EmberCamp.camera = [0, 0.9, 10];
EmberCamp.view = {
  wide: { fov: 42, camera: [0, 0.9, 10], look: [0, -0.45, 0] },
  narrow: { fov: 60, camera: [0, 1.5, 13.5], look: [0, -4.45, 0], x: -FIRE_X },
  lean: 0.3,
};
