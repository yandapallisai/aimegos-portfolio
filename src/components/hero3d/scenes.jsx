import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GOLD, GOLD_SOFT, GOLD_DEEP, IVORY, CHARCOAL, glowPointsMaterial, pointsGeometry, onSphere, dustGeometry } from './glow';

/* ---------------------------------------------------------------------------
   Seven small hero scenes, one per page, all in the gold-on-charcoal palette.
   Each is self-contained: geometry is built once in useMemo and animated in
   useFrame without React state.
--------------------------------------------------------------------------- */

const c = new THREE.Color();

function useGlow(geometry, opts) {
  const mat = useMemo(() => glowPointsMaterial(opts), []); // eslint-disable-line react-hooks/exhaustive-deps
  return [geometry, mat];
}

function Dust({ motion }) {
  const geo = useMemo(() => dustGeometry(800), []);
  const [, mat] = useGlow(geo, { size: 1, opacity: 0.55 });
  const ref = useRef();
  useFrame((s, dt) => {
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    if (ref.current) ref.current.rotation.y += dt * 0.015 * motion;
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}

function Core({ radius = 0.55, intensity = 1 }) {
  const halo = useRef();
  useFrame((s) => {
    const k = 1 + Math.sin(s.clock.elapsedTime * 1.4) * 0.06;
    if (halo.current) halo.current.scale.setScalar(k);
  });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshBasicMaterial color={GOLD.clone().multiplyScalar(0.9 * intensity)} toneMapped={false} />
      </mesh>
      <mesh ref={halo}>
        <sphereGeometry args={[radius * 1.9, 32, 32]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.045 * intensity} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <pointLight color={GOLD} intensity={12 * intensity} distance={14} decay={2} />
    </group>
  );
}

function sphereCluster(n, r, color = GOLD) {
  return pointsGeometry(n, (i, o) => {
    const v = onSphere();
    const rr = r * Math.cbrt(Math.random()) * (0.7 + 0.3 * Math.random());
    o.p = [v[0] * rr, v[1] * rr, v[2] * rr];
    o.c = c.copy(color).lerp(IVORY, Math.random() * 0.35);
    o.s = 0.8 + Math.random() * 1.6;
  });
}

/* 1. About — a three-act story of the page:
   01 Different minds: scattered sparks, each its own colour.
   02 AI + Amigo: the sparks become a human and an AI, who meet and connect.
   03 Collective intelligence: everyone regroups into six linked minds around one core. */
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function clusterCenter(k, t, out, R = 4) {
  const a = t * 0.35 + (k / 6) * Math.PI * 2;
  out[0] = Math.cos(a) * R;
  out[1] = Math.sin(a * 2 + k) * 0.7;
  out[2] = Math.sin(a) * 2.6 - 0.5;
  return out;
}

function Collective({ motion, isMobile, onStage }) {
  const N = isMobile ? 1500 : 2600;
  const LOOP = 22;
  // Narrow screens: the human and the AI stand closer and a little smaller.
  const HX = isMobile ? 1.5 : 2.6;
  const S = isMobile ? 0.68 : 1;
  const R = isMobile ? 2.4 : 4;
  const data = useMemo(() => {
    const scatter = new Float32Array(N * 3);
    const duo = new Float32Array(N * 3);
    const offset = new Float32Array(N * 3);
    const delay = new Float32Array(N);
    const v = [0, 0, 0];
    // AI form: points along the edges of an icosahedron.
    const ico = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.45 * S, 0));
    const ep = ico.attributes.position.array;
    const edges = ep.length / 6;
    const half = Math.floor(N * 0.5);
    for (let i = 0; i < N; i++) {
      scatter.set([(Math.random() - 0.5) * 15, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7 - 1], i * 3);
      if (i < half) {
        // Human bust: head, neck, shoulders.
        const r = Math.random();
        if (r < 0.55) {
          onSphere(v);
          duo.set([-HX + v[0] * 0.85 * S, (1.0 + v[1] * 1.05) * S, v[2] * 0.85 * S], i * 3);
        } else if (r < 0.62) {
          duo.set([-HX + (Math.random() - 0.5) * 0.55 * S, (-0.2 - Math.random() * 0.45) * S, (Math.random() - 0.5) * 0.5 * S], i * 3);
        } else {
          const a = Math.random() * Math.PI;
          const rr = 0.82 + Math.random() * 0.18;
          duo.set([-HX + Math.cos(a) * 2.0 * rr * S, (-2.3 + Math.sin(a) * 1.65 * rr) * S, (Math.random() - 0.5) * 0.9 * S], i * 3);
        }
      } else {
        const e = Math.floor(Math.random() * edges) * 6;
        const f = Math.random();
        duo.set(
          [
            HX + ep[e] + (ep[e + 3] - ep[e]) * f,
            0.4 * S + ep[e + 1] + (ep[e + 4] - ep[e + 1]) * f,
            ep[e + 2] + (ep[e + 5] - ep[e + 2]) * f,
          ],
          i * 3
        );
      }
      onSphere(v);
      const rr = 0.62 * Math.cbrt(Math.random());
      offset.set([v[0] * rr, v[1] * rr, v[2] * rr], i * 3);
      delay[i] = Math.random();
    }
    return { scatter, duo, offset, delay, half };
  }, [N, HX, S]);

  // Diverse colours: gold, ivory, silver, deep gold.
  const geo = useMemo(() => {
    const silver = new THREE.Color('#a3a9b4');
    const palette = [GOLD, IVORY, silver, GOLD_SOFT, GOLD_DEEP];
    return pointsGeometry(N, (i, o) => {
      o.p = [data.scatter[i * 3], data.scatter[i * 3 + 1], data.scatter[i * 3 + 2]];
      o.c = c.copy(palette[i % palette.length]);
      o.s = 0.9 + Math.random() * 1.5;
    });
  }, [N, data]);
  const [, mat] = useGlow(geo, { size: 1.05, opacity: 0.95 });

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6 * 2 * 2 * 3), 3));
    return g;
  }, []);
  const lines = useRef();
  const beam = useRef();
  const pulses = useRef([]);
  const core = useRef();
  const ring = useRef();
  const stageRef = useRef(-1);
  const centers = useMemo(() => Array.from({ length: 6 }, () => [0, 0, 0]), []);

  useFrame((s) => {
    const time = s.clock.elapsedTime;
    mat.uniforms.uTime.value = time;
    const p = ((time * Math.max(0.5, motion)) % LOOP) / LOOP;

    // Act weights.
    const toDuo = smooth(0.2, 0.32, p) * (1 - smooth(0.56, 0.66, p));
    const toCol = smooth(0.56, 0.68, p) * (1 - smooth(0.9, 1.0, p));
    const stage = p < 0.26 || p >= 0.95 ? 0 : p < 0.61 ? 1 : 2;
    if (stage !== stageRef.current) {
      stageRef.current = stage;
      if (onStage) onStage(stage);
    }

    // The human and the AI move toward each other while they are on stage.
    const meet = smooth(0.3, 0.5, p) * 0.7 * S;
    const spin = time * 0.5;
    const cs = Math.cos(spin);
    const sn = Math.sin(spin);
    for (let k = 0; k < 6; k++) clusterCenter(k, time * motion, centers[k], R);

    const pos = geo.attributes.position.array;
    const { scatter, duo, offset, delay, half } = data;
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      const d = delay[i] * 0.35;
      const wD = Math.min(1, Math.max(0, toDuo * 1.35 - d));
      const wC = Math.min(1, Math.max(0, toCol * 1.35 - d));
      // scatter drift
      let x = scatter[j] + Math.sin(time * 0.3 + i) * 0.25;
      let y = scatter[j + 1] + Math.cos(time * 0.25 + i * 0.7) * 0.25;
      let z = scatter[j + 2];
      // duo target (AI half spins in place)
      let dx = duo[j];
      let dy = duo[j + 1];
      let dz = duo[j + 2];
      if (i >= half) {
        const lx = dx - HX;
        const lz = dz;
        dx = HX + lx * cs - lz * sn - meet;
        dz = lx * sn + lz * cs;
      } else {
        dx += meet;
      }
      x += (dx - x) * wD;
      y += (dy - y) * wD;
      z += (dz - z) * wD;
      // collective target
      const cc = centers[i % 6];
      const cx = cc[0] + offset[j];
      const cy = cc[1] + offset[j + 1];
      const cz = cc[2] + offset[j + 2];
      pos[j] = x + (cx - x) * wC;
      pos[j + 1] = y + (cy - y) * wC;
      pos[j + 2] = z + (cz - z) * wC;
    }
    geo.attributes.position.needsUpdate = true;

    // Links between the six minds and to the shared core.
    const arr = lineGeo.attributes.position.array;
    let k = 0;
    for (let n = 0; n < 6; n++) {
      arr.set([0, -0.5, 0], k);
      arr.set(centers[n], k + 3);
      k += 6;
      arr.set(centers[n], k);
      arr.set(centers[(n + 1) % 6], k + 3);
      k += 6;
    }
    lineGeo.attributes.position.needsUpdate = true;
    const linkW = smooth(0.66, 0.74, p) * (1 - smooth(0.88, 0.94, p));
    if (lines.current) lines.current.material.opacity = 0.32 * linkW;
    if (ring.current) ring.current.material.opacity = 0.4 * linkW;
    if (core.current) core.current.scale.setScalar(0.001 + linkW);

    // Human <-> AI connection beam with travelling pulses.
    const beamW = smooth(0.36, 0.44, p) * (1 - smooth(0.54, 0.6, p));
    if (beam.current) {
      beam.current.material.opacity = 0.7 * beamW;
      beam.current.position.x = 0;
      beam.current.position.y = 0.55 * S;
      beam.current.scale.x = Math.max(0.001, 2 * HX - 2.25 * S - 2 * meet);
    }
    pulses.current.forEach((m, n) => {
      if (!m) return;
      const f = (time * 0.6 + n / 3) % 1;
      const ax = -HX + 0.85 * S + meet;
      const bx = HX - 1.4 * S - meet;
      m.position.set(ax + (bx - ax) * f, (0.55 + Math.sin(f * Math.PI) * 0.25) * S, 0);
      m.scale.setScalar(beamW * (0.6 + Math.sin(f * Math.PI) * 0.6));
    });
  });

  return (
    <group>
      <points geometry={geo} material={mat} />
      <lineSegments ref={lines} geometry={lineGeo}>
        <lineBasicMaterial color={GOLD} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <mesh ref={ring} position={[0, -0.5, -0.5]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.65, 1]}>
        <torusGeometry args={[R, 0.008, 6, 160]} />
        <meshBasicMaterial color={GOLD_DEEP} transparent opacity={0} />
      </mesh>
      <group ref={core} position={[0, -0.5, 0]}>
        <Core radius={0.42} />
      </group>
      <mesh ref={beam} position={[-0.275, 0.55, 0]}>
        <boxGeometry args={[1, 0.02, 0.02]} />
        <meshBasicMaterial color={GOLD_SOFT} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {[0, 1, 2].map((n) => (
        <mesh key={n} ref={(el) => (pulses.current[n] = el)}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshBasicMaterial color={GOLD_SOFT.clone().multiplyScalar(2)} toneMapped={false} />
        </mesh>
      ))}
      <Dust motion={motion} />
    </group>
  );
}
Collective.drivesStages = true;

/* 2. HCOS — a human head (particles) being "upgraded" through the four framework steps:
   0 Self-awareness: a scan passes through the head and lights up its thinking.
   1 Bias reboot: tangled wiring inside straightens into clear connections.
   2 Inclusive communication: signals travel out to other people around it.
   3 Adaptive thinking: the network keeps branching and growing. */

// Head in profile, facing right (x right, y up).
const HEAD = [
  [-0.9, -2.6], [-1.0, -1.6], [-1.5, -0.8], [-1.75, 0.2], [-1.65, 1.2], [-1.2, 1.95], [-0.4, 2.35],
  [0.5, 2.3], [1.2, 1.85], [1.55, 1.1], [1.6, 0.5], [1.72, 0.25], [1.62, 0.02], [1.95, -0.45],
  [1.7, -0.62], [1.68, -0.85], [1.78, -0.95], [1.62, -1.08], [1.68, -1.2], [1.55, -1.35], [1.5, -1.6],
  [1.2, -1.85], [0.7, -1.95], [0.45, -2.6],
];

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const depthAt = (x, y) => 1.15 * Math.sqrt(Math.max(0.05, 1 - Math.pow((x + 0.05) / 1.9, 2))) * (y < -1.9 ? 0.6 : 1);

function Cognition({ motion, isMobile, stage = 0 }) {
  // Head: dense outline plus a light fill, both with depth.
  const headGeo = useMemo(() => {
    const n = isMobile ? 2600 : 4800;
    const edges = HEAD.map((p, i) => [p, HEAD[(i + 1) % HEAD.length]]).slice(0, -1); // open at the neck
    const lens = edges.map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]));
    const total = lens.reduce((a, b) => a + b, 0);
    return pointsGeometry(n, (i, o) => {
      let x;
      let y;
      let z;
      if (i < n * 0.55) {
        // outline, repeated at a few depths so it reads as a shell
        let d = Math.random() * total;
        let k = 0;
        while (d > lens[k]) d -= lens[k++];
        const [p, q] = edges[k];
        const f = d / lens[k];
        x = p[0] + (q[0] - p[0]) * f;
        y = p[1] + (q[1] - p[1]) * f;
        z = (Math.random() * 2 - 1) * depthAt(x, y) * Math.pow(Math.random(), 0.6);
        x += (Math.random() - 0.5) * 0.05;
        y += (Math.random() - 0.5) * 0.05;
        o.c = c.copy(GOLD).lerp(IVORY, Math.random() * 0.3);
        o.s = 0.8 + Math.random() * 1.0;
      } else {
        do {
          x = -1.8 + Math.random() * 3.8;
          y = -2.6 + Math.random() * 5;
        } while (!inPoly(x, y, HEAD));
        z = (Math.random() * 2 - 1) * depthAt(x, y);
        o.c = c.copy(GOLD_DEEP).lerp(GOLD, Math.random() * 0.5);
        o.s = 0.5 + Math.random() * 0.7;
      }
      o.p = [x, y, z];
    });
  }, [isMobile]);
  const [, headMat] = useGlow(headGeo, { size: 0.85, opacity: 0.7 });

  // Thinking network inside the cranium.
  const net = useMemo(() => {
    const N = 34;
    const nodes = [];
    while (nodes.length < N) {
      const x = -0.15 + (Math.random() * 2 - 1) * 1.2;
      const y = 1.0 + (Math.random() * 2 - 1) * 0.9;
      if (((x + 0.15) / 1.2) ** 2 + ((y - 1.0) / 0.9) ** 2 > 1) continue;
      nodes.push([x, y, (Math.random() * 2 - 1) * 0.55]);
    }
    // Neat: each node to its two nearest. Tangled: the same starts, random ends.
    const neat = [];
    nodes.forEach((p, i) => {
      const order = nodes
        .map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])])
        .filter(([j]) => j !== i)
        .sort((a, b) => a[1] - b[1]);
      neat.push([i, order[0][0]], [i, order[1][0]]);
    });
    const tangled = neat.map(([i]) => Math.floor(Math.random() * N));
    // Growth: branches reaching out of the head (adaptive thinking).
    const branches = Array.from({ length: 40 }, (_, k) => {
      const from = nodes[k % N];
      const a = Math.random() * Math.PI * 2;
      const len = 1.4 + Math.random() * 2.2;
      return {
        from,
        to: [from[0] + Math.cos(a) * len, from[1] + Math.sin(a) * len * 0.8, from[2] + (Math.random() - 0.5) * 1.5],
        delay: Math.random() * 0.6,
      };
    });
    // Other people around: small heads (just glowing nodes) on a ring.
    const people = Array.from({ length: 6 }, (_, k) => {
      const a = -0.9 + (k / 5) * 1.8 + (k % 2 ? 0.1 : -0.1);
      return [Math.cos(a) * 4.6 + 0.4, Math.sin(a) * 3.2 + 0.4, (k % 3) - 1];
    });
    return { nodes, neat, tangled, branches, people };
  }, []);

  const nodeGeo = useMemo(
    () =>
      pointsGeometry(net.nodes.length + net.branches.length + net.people.length, (i, o) => {
        o.p = [0, 0, 0];
        o.c = c.copy(i < net.nodes.length ? GOLD_SOFT : i < net.nodes.length + net.branches.length ? GOLD : IVORY);
        o.s = 2;
      }),
    [net]
  );
  const [, nodeMat] = useGlow(nodeGeo, { size: 1.6, opacity: 1 });

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const segs = net.neat.length + net.branches.length + net.people.length;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs * 6), 3));
    return g;
  }, [net]);

  const head = useRef();
  const lines = useRef();
  const scan = useRef();
  const pulses = useRef([]);
  const w = useRef({ scan: 0, rewire: 0, reach: 0, grow: 0, growT: 0 });

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    headMat.uniforms.uTime.value = t;
    nodeMat.uniforms.uTime.value = t;
    const W = w.current;
    const k = Math.min(1, dt * 2.2);
    W.scan += ((stage === 0 ? 1 : 0) - W.scan) * k;
    W.rewire += ((stage >= 1 ? 1 : 0) - W.rewire) * Math.min(1, dt * 1.4);
    W.reach += ((stage === 2 ? 1 : stage === 3 ? 0.35 : 0) - W.reach) * k;
    W.grow += ((stage === 3 ? 1 : 0) - W.grow) * k;
    W.growT = stage === 3 ? Math.min(1, W.growT + dt * 0.35) : Math.max(0, W.growT - dt * 0.8);

    if (head.current) head.current.rotation.y = Math.sin(t * 0.25 * motion) * 0.4 - 0.15;

    // 0 — scan plane sweeping front to back.
    const sx = -2.1 + (((t * 0.55) % 1.6) / 1.6) * 4.4;
    if (scan.current) {
      scan.current.position.x = sx;
      scan.current.material.opacity = 0.12 * W.scan;
    }

    // Node sizes: lit by the scan, steady afterwards.
    const size = nodeGeo.attributes.aSize.array;
    const pos = nodeGeo.attributes.position.array;
    net.nodes.forEach((p, i) => {
      pos.set(p, i * 3);
      const lit = Math.max(0, 1 - Math.abs(p[0] - sx) * 1.6) * W.scan;
      size[i] = 1.2 + lit * 3 + W.rewire * 0.8;
    });
    const nb = net.nodes.length;
    net.branches.forEach((b, i) => {
      const g = Math.min(1, Math.max(0, (W.growT - b.delay) / 0.4));
      pos.set([b.from[0] + (b.to[0] - b.from[0]) * g, b.from[1] + (b.to[1] - b.from[1]) * g, b.from[2] + (b.to[2] - b.from[2]) * g], (nb + i) * 3);
      size[nb + i] = g > 0.02 ? 1.4 * W.grow : 0;
    });
    const np = nb + net.branches.length;
    net.people.forEach((p, i) => {
      pos.set(p, (np + i) * 3);
      size[np + i] = 3.2 * W.reach * (1 + Math.sin(t * 2 + i) * 0.15);
    });
    nodeGeo.attributes.position.needsUpdate = true;
    nodeGeo.attributes.aSize.needsUpdate = true;

    // Lines: rewiring connections, growth branches, links to people.
    const arr = lineGeo.attributes.position.array;
    let o = 0;
    net.neat.forEach(([i, j], e) => {
      const a = net.nodes[i];
      const tg = net.nodes[net.tangled[e]];
      const nj = net.nodes[j];
      const r = W.rewire;
      // tangled lines also wobble
      const wob = (1 - r) * Math.sin(t * 3 + e) * 0.25;
      arr.set(a, o);
      arr.set([tg[0] + (nj[0] - tg[0]) * r + wob, tg[1] + (nj[1] - tg[1]) * r - wob, tg[2] + (nj[2] - tg[2]) * r], o + 3);
      o += 6;
    });
    net.branches.forEach((b, i) => {
      arr.set(b.from, o);
      arr.set(pos.subarray((nb + i) * 3, (nb + i) * 3 + 3), o + 3);
      o += 6;
    });
    net.people.forEach((p) => {
      const from = [0.1, 1.0, 0];
      arr.set(from, o);
      arr.set(W.reach > 0.02 ? [from[0] + (p[0] - from[0]) * W.reach, from[1] + (p[1] - from[1]) * W.reach, from[2] + (p[2] - from[2]) * W.reach] : from, o + 3);
      o += 6;
    });
    lineGeo.attributes.position.needsUpdate = true;
    if (lines.current) lines.current.material.opacity = 0.28 + 0.25 * (1 - W.rewire) * (stage === 1 ? 1 : 0.4) + 0.12 * W.rewire;

    // Pulses travelling out to the people.
    pulses.current.forEach((m, i) => {
      if (!m) return;
      const p = net.people[i];
      const f = (t * 0.7 + i / 6) % 1;
      m.position.set(0.1 + (p[0] - 0.1) * f, 1.0 + (p[1] - 1.0) * f, p[2] * f);
      m.scale.setScalar(Math.max(0.001, W.reach * Math.sin(f * Math.PI)));
    });
  });

  return (
    <group position={[0, -0.2, 0]}>
      <group ref={head}>
        <points geometry={headGeo} material={headMat} />
        <points geometry={nodeGeo} material={nodeMat} />
        <lineSegments ref={lines} geometry={lineGeo}>
          <lineBasicMaterial color={GOLD} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
        </lineSegments>
        <mesh ref={scan}>
          <boxGeometry args={[0.04, 5.4, 2.8]} />
          <meshBasicMaterial color={GOLD_SOFT} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {net.people.map((_, i) => (
          <mesh key={i} ref={(el) => (pulses.current[i] = el)}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshBasicMaterial color={GOLD_SOFT.clone().multiplyScalar(2)} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <Dust motion={motion} />
    </group>
  );
}

/* 3. Services — five pathways flowing in from the edges to one human-first core. */
function Pathways({ motion, stage = 0 }) {
  const tubeRefs = useRef([]);
  const curves = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const f = 1 - k / 6;
          const r = 0.4 + f * 6.2;
          const aa = a + (1 - f) * 1.4;
          pts.push(new THREE.Vector3(Math.cos(aa) * r, Math.sin(k * 0.9 + i) * 0.5 * f, Math.sin(aa) * r));
        }
        return new THREE.CatmullRomCurve3(pts);
      }),
    []
  );
  const tubes = useMemo(() => curves.map((cv) => new THREE.TubeGeometry(cv, 120, 0.02, 6, false)), [curves]);
  const pulses = useRef([]);
  const P = 4;
  useFrame((s) => {
    const t = s.clock.elapsedTime * 0.12 * motion;
    tubeRefs.current.forEach((m, i) => {
      if (!m) return;
      const target = i === stage ? 0.95 : 0.14;
      m.material.opacity += (target - m.material.opacity) * 0.08;
    });
    pulses.current.forEach((m, idx) => {
      if (!m) return;
      const i = Math.floor(idx / P);
      const f = (t + (idx % P) / P + i * 0.13) % 1;
      m.position.copy(curves[i].getPointAt(f));
      m.scale.setScalar((0.6 + f * 0.8) * (i === stage ? 1.6 : 0.55));
    });
  });
  return (
    <group rotation={[0.42, 0, 0]}>
      <Core radius={0.55} />
      {tubes.map((g, i) => (
        <group key={i}>
          <mesh geometry={g} ref={(el) => (tubeRefs.current[i] = el)}>
            <meshBasicMaterial color={GOLD} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh position={curves[i].getPointAt(0)}>
            <icosahedronGeometry args={[0.28, 1]} />
            <meshBasicMaterial color={GOLD_SOFT} wireframe transparent opacity={0.8} />
          </mesh>
          {Array.from({ length: P }, (_, k) => (
            <mesh key={k} ref={(el) => (pulses.current[i * P + k] = el)}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshBasicMaterial color={GOLD_SOFT.clone().multiplyScalar(2.2)} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      <gridHelper args={[28, 28, GOLD_DEEP, CHARCOAL]} position={[0, -1.6, 0]} material-transparent material-opacity={0.35} />
      <Dust motion={motion} />
    </group>
  );
}

/* 4. Diagnostic — a careful scan: wireframe sphere, sweeping scan ring, radar. */
function Scan({ motion }) {
  const inner = useMemo(() => sphereCluster(1800, 2.3), []);
  const [, mat] = useGlow(inner, { size: 0.9, opacity: 0.55 });
  const shell = useRef();
  const scan = useRef();
  const sweep = useRef();
  const sweepGeo = useMemo(() => new THREE.CircleGeometry(5.5, 48, 0, Math.PI / 5), []);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    mat.uniforms.uTime.value = t;
    if (shell.current) shell.current.rotation.y = t * 0.1 * motion;
    if (scan.current) {
      const y = Math.sin(t * 0.7 * motion) * 2.2;
      scan.current.position.y = y;
      const r = Math.sqrt(Math.max(0.0001, 2.5 * 2.5 - y * y));
      scan.current.scale.setScalar(r);
    }
    if (sweep.current) sweep.current.rotation.z = -t * 0.8 * motion;
  });
  return (
    <group rotation={[0.18, 0, 0]}>
      <mesh ref={shell}>
        <icosahedronGeometry args={[2.5, 2]} />
        <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.28} />
      </mesh>
      <points geometry={inner} material={mat} />
      <group ref={scan}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1, 0.012, 6, 120]} />
          <meshBasicMaterial color={GOLD_SOFT.clone().multiplyScalar(2)} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1, 64]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <group position={[0, -3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {[2, 3.5, 5].map((r) => (
          <mesh key={r}>
            <ringGeometry args={[r - 0.01, r + 0.01, 96]} />
            <meshBasicMaterial color={GOLD_DEEP} transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh ref={sweep} geometry={sweepGeo}>
          <meshBasicMaterial color={GOLD} transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      <Dust motion={motion} />
    </group>
  );
}

/* 5. Insights — a library of ideas: glowing article panels drifting in depth. */
function Insights({ motion, isMobile }) {
  const N = isMobile ? 16 : 26;
  const panels = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => ({
        x: (Math.random() - 0.5) * 12,
        y: (Math.random() - 0.5) * 6,
        z: -Math.random() * 10 + 2,
        s: 0.6 + Math.random() * 0.8,
        sp: 0.2 + Math.random() * 0.4,
        ph: Math.random() * Math.PI * 2,
        lines: 2 + (i % 3),
      })),
    [N]
  );
  const refs = useRef([]);
  const sparks = useMemo(
    () =>
      pointsGeometry(600, (i, o) => {
        o.p = [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, -Math.random() * 10 + 2];
        o.c = c.copy(GOLD).lerp(IVORY, Math.random() * 0.4);
        o.s = 0.6 + Math.random() * 1.4;
      }),
    []
  );
  const [, mat] = useGlow(sparks, { size: 1, opacity: 0.8 });
  const sparkRef = useRef();
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    mat.uniforms.uTime.value = t;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const p = panels[i];
      g.position.set(p.x + Math.sin(t * p.sp + p.ph) * 0.3, p.y + Math.sin(t * p.sp * 0.8 + p.ph) * 0.35, p.z);
      g.rotation.y = Math.sin(t * 0.3 + p.ph) * 0.35;
      g.rotation.x = Math.cos(t * 0.25 + p.ph) * 0.12;
    });
    if (sparkRef.current) {
      const arr = sparkRef.current.geometry.attributes.position.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] += dt * 0.25 * motion;
        if (arr[i] > 4) arr[i] = -4;
      }
      sparkRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });
  return (
    <group>
      <Core radius={0.35} intensity={0.9} />
      {panels.map((p, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} scale={p.s}>
          <mesh>
            <planeGeometry args={[1.6, 1.05]} />
            <meshBasicMaterial color={CHARCOAL} transparent opacity={0.7} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.PlaneGeometry(1.6, 1.05)]} />
            <lineBasicMaterial color={GOLD} transparent opacity={0.85} />
          </lineSegments>
          <mesh position={[-0.45, 0.32, 0.001]}>
            <planeGeometry args={[0.5, 0.06]} />
            <meshBasicMaterial color={GOLD_SOFT} toneMapped={false} />
          </mesh>
          {Array.from({ length: p.lines }, (_, k) => (
            <mesh key={k} position={[-0.1 - k * 0.08, 0.1 - k * 0.17, 0.001]}>
              <planeGeometry args={[1.15 - k * 0.16, 0.035]} />
              <meshBasicMaterial color={IVORY} transparent opacity={0.35} />
            </mesh>
          ))}
        </group>
      ))}
      <points ref={sparkRef} geometry={sparks} material={mat} />
    </group>
  );
}

/* 6. Event Retreat — Byron hinterland hills under the stars, embers rising from the fire. */
function Ember({ motion, isMobile, stage = 0 }) {
  const cols = isMobile ? 90 : 140;
  const rows = isMobile ? 45 : 70;
  const hills = useMemo(
    () =>
      pointsGeometry(cols * rows, (i, o) => {
        const x = ((i % cols) / (cols - 1) - 0.5) * 26;
        const z = (Math.floor(i / cols) / (rows - 1)) * -22 + 4;
        const h = Math.sin(x * 0.35) * 0.9 + Math.sin(z * 0.45 + x * 0.12) * 1.2 + Math.cos(x * 0.18 - z * 0.2) * 1.4;
        const y = -2.6 + Math.max(0, h) * (0.4 + (-z + 4) / 22);
        o.p = [x, y, z];
        o.c = c.copy(GOLD_DEEP).lerp(GOLD, Math.min(1, Math.max(0, (y + 2.6) / 2.2)));
        o.s = 0.6 + Math.random() * 0.4;
      }),
    [cols, rows]
  );
  const [, hillMat] = useGlow(hills, { size: 1.15, opacity: 0.85 });
  const E = isMobile ? 220 : 420;
  const seeds = useMemo(() => Array.from({ length: E }, () => ({ r: Math.random(), a: Math.random() * Math.PI * 2, sp: 0.4 + Math.random() * 0.8, life: Math.random() })), [E]);
  const embers = useMemo(
    () =>
      pointsGeometry(E, (i, o) => {
        o.p = [0, -2, 0];
        o.c = c.copy(GOLD_SOFT).lerp(new THREE.Color('#ff9a3c'), Math.random() * 0.6);
        o.s = 0.8 + Math.random() * 1.6;
      }),
    [E]
  );
  const [, emberMat] = useGlow(embers, { size: 1.2, opacity: 1 });
  const stars = useMemo(
    () =>
      pointsGeometry(500, (i, o) => {
        o.p = [(Math.random() - 0.5) * 50, 3 + Math.random() * 14, -10 - Math.random() * 20];
        o.c = c.copy(IVORY);
        o.s = 0.4 + Math.random() * 0.9;
      }),
    []
  );
  const [, starMat] = useGlow(stars, { size: 1, opacity: 0.7 });
  const fire = useRef();
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    hillMat.uniforms.uTime.value = t;
    emberMat.uniforms.uTime.value = t;
    starMat.uniforms.uTime.value = t;
    const arr = embers.attributes.position.array;
    seeds.forEach((sd, i) => {
      sd.life += dt * sd.sp * 0.25 * motion * [0.45, 1.5, 0.9][stage % 3];
      if (sd.life > 1) sd.life -= 1;
      const L = sd.life;
      const rad = sd.r * 0.5 + L * 1.4;
      arr[i * 3] = Math.cos(sd.a + L * 3) * rad + Math.sin(t + i) * 0.1;
      arr[i * 3 + 1] = -1.8 + L * 5;
      arr[i * 3 + 2] = Math.sin(sd.a + L * 3) * rad * 0.6;
    });
    embers.attributes.position.needsUpdate = true;
    if (fire.current) fire.current.intensity = 18 + Math.sin(t * 9) * 2 + Math.sin(t * 13.7) * 1.5;
  });
  return (
    <group>
      <points geometry={hills} material={hillMat} />
      <points geometry={stars} material={starMat} />
      <points geometry={embers} material={emberMat} />
      <mesh position={[0, -1.9, 0]}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshBasicMaterial color={GOLD_SOFT.clone().multiplyScalar(1.6)} toneMapped={false} />
      </mesh>
      <pointLight ref={fire} position={[0, -1.4, 0]} color="#ffb257" intensity={18} distance={12} decay={2} />
      <mesh position={[-3, 0.6, -21]}>
        <circleGeometry args={[2.6, 48]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* 7. Learning Labs — building blocks that assemble into a working structure, then reset. */
function Build({ motion, onStage }) {
  const stageRef = useRef(-1);
  const targets = useMemo(() => {
    const out = [];
    // A stepped tower ("build a bot"): 4x4 base narrowing to a 1x1 top + antenna.
    const layers = [4, 4, 3, 3, 2, 1];
    layers.forEach((n, y) => {
      for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) out.push(new THREE.Vector3(x - (n - 1) / 2, y - 2.2, z - (n - 1) / 2));
    });
    out.push(new THREE.Vector3(0, 4.0, 0));
    return out;
  }, []);
  const starts = useMemo(
    () =>
      targets.map(() => {
        const a = Math.random() * Math.PI * 2;
        const r = 5 + Math.random() * 4;
        return new THREE.Vector3(Math.cos(a) * r, (Math.random() - 0.3) * 6, Math.sin(a) * r - 3);
      }),
    [targets]
  );
  const delays = useMemo(() => targets.map((t, i) => (t.y + 2.2) * 0.06 + Math.random() * 0.12), [targets]);
  const solid = useRef();
  const wire = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const group = useRef();
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const cycle = (t * 0.11 * Math.max(0.4, motion)) % 1; // assemble 0–.45, hold .45–.8, scatter .8–1
    const st = cycle < 0.12 || cycle >= 0.85 ? 0 : cycle < 0.45 ? 1 : 2;
    if (st !== stageRef.current) {
      stageRef.current = st;
      if (onStage) onStage(st);
    }
    if (group.current) group.current.rotation.y = t * 0.18 * motion;
    targets.forEach((tg, i) => {
      let f;
      if (cycle < 0.45) f = ease(Math.min(1, Math.max(0, (cycle / 0.45 - delays[i]) / 0.6)));
      else if (cycle < 0.8) f = 1;
      else f = 1 - ease(Math.min(1, (cycle - 0.8) / 0.2));
      dummy.position.lerpVectors(starts[i], tg, f);
      dummy.rotation.set((1 - f) * (i % 3), (1 - f) * (i % 5), 0);
      dummy.scale.setScalar(0.5 + 0.38 * f);
      dummy.updateMatrix();
      solid.current.setMatrixAt(i, dummy.matrix);
      dummy.scale.setScalar(0.52 + 0.4 * f);
      dummy.updateMatrix();
      wire.current.setMatrixAt(i, dummy.matrix);
    });
    solid.current.instanceMatrix.needsUpdate = true;
    wire.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 8, 6]} intensity={0.7} color={IVORY} />
      <pointLight position={[-4, 2, 4]} intensity={10} distance={14} color={GOLD} />
      <group ref={group} rotation={[0.1, 0, 0]}>
        <instancedMesh ref={solid} args={[undefined, undefined, targets.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={CHARCOAL} metalness={0.6} roughness={0.4} emissive={GOLD_DEEP} emissiveIntensity={0.08} />
        </instancedMesh>
        {/* Gold edge shell: back faces of a slightly larger box read as an outline. */}
        <instancedMesh ref={wire} args={[undefined, undefined, targets.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.5} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </instancedMesh>
      </group>
      <gridHelper args={[24, 24, GOLD_DEEP, CHARCOAL]} position={[0, -2.75, 0]} />
      <Dust motion={motion} />
    </group>
  );
}

Collective.camera = [0, 2.5, 13];
Cognition.camera = [0, 0.5, 11];
Pathways.camera = [0, 4, 12];
Scan.camera = [0, 0.8, 11];
Insights.camera = [0, 0, 9];
Ember.camera = [0, 0.6, 10];
Build.camera = [8, 4.5, 13];

Build.drivesStages = true;

export const SCENES = {
  collective: Collective,
  cognition: Cognition,
  pathways: Pathways,
  scan: Scan,
  insights: Insights,
  ember: Ember,
  build: Build,
};
