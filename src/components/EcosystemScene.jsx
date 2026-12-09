import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { story, smooth, seg, clamp01 } from '../utils/story';
import { createFlowMaterial, createHumanGeometry, GOLD } from '../utils/materials';
import { CLUSTERS, CLUSTER_RING_R } from '../utils/layout';
import { FLOOR_Y } from '../utils/maze';
import { mulberry32, range } from '../utils/random';

// SCENE 5 — A World of Possibilities.
// Connected clusters on glass platforms, people standing among them, an
// architectural colonnade rising around everything, and golden energy
// pathways linking every node back to the AI hub.

const PILLARS = 44;
const dummy = new THREE.Object3D();

class CircleCurve extends THREE.Curve {
  constructor(r, y) {
    super();
    this.r = r;
    this.y = y;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2;
    return target.set(Math.sin(a) * this.r, this.y, Math.cos(a) * this.r);
  }
}

export default function EcosystemScene() {
  const group = useRef();
  const clusterRefs = useRef([]);
  const pillarsRef = useRef();
  const capsRef = useRef();
  const peopleRef = useRef();

  const icoEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1, 1)), []);
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(0.42, 32, 24), []);
  const platformGeo = useMemo(() => new THREE.CylinderGeometry(1.7, 1.7, 0.06, 64), []);
  const platformRimGeo = useMemo(() => new THREE.TorusGeometry(1.7, 0.012, 6, 96), []);
  const pillarGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const humanGeo = useMemo(() => createHumanGeometry(), []);

  const wireMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: GOLD.clone().multiplyScalar(1.6),
        transparent: true,
        opacity: 0,
        toneMapped: false,
        depthWrite: false,
      }),
    []
  );
  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1d2026',
        metalness: 1,
        roughness: 0.08,
        emissive: GOLD,
        emissiveIntensity: 0.15,
        transparent: true,
        opacity: 0,
        envMapIntensity: 2,
      }),
    []
  );
  const platformMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#15171D',
        metalness: 0.8,
        roughness: 0.2,
        transparent: true,
        opacity: 0,
        envMapIntensity: 1.5,
      }),
    []
  );
  const rimMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(1.8), transparent: true, opacity: 0, toneMapped: false }),
    []
  );
  const pillarMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2a2d33', metalness: 0.9, roughness: 0.28, envMapIntensity: 1.2 }),
    []
  );
  const capMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(2), toneMapped: false }),
    []
  );
  const peopleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d8d2c6',
        metalness: 0.4,
        roughness: 0.35,
        emissive: new THREE.Color('#F4F0E8'),
        emissiveIntensity: 0.25,
      }),
    []
  );

  const paths = useMemo(() => {
    const geos = [];
    CLUSTERS.forEach((c, i) => {
      const end = new THREE.Vector3(...c.pos);
      const mid = new THREE.Vector3(c.pos[0] * 0.5, 3.2, c.pos[2] * 0.5);
      geos.push({ geo: new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(), mid, end), 64, 0.025, 6), kind: 'hub' });
      const nx = CLUSTERS[(i + 1) % CLUSTERS.length].pos;
      const mid2 = new THREE.Vector3((c.pos[0] + nx[0]) * 0.62, Math.max(c.pos[1], nx[1]) + 1.5, (c.pos[2] + nx[2]) * 0.62);
      geos.push({ geo: new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(end, mid2, new THREE.Vector3(...nx)), 64, 0.018, 6), kind: 'link' });
    });
    geos.push({ geo: new THREE.TubeGeometry(new CircleCurve(CLUSTER_RING_R, FLOOR_Y + 0.05), 256, 0.03, 6, true), kind: 'ground' });
    return geos;
  }, []);
  const hubMat = useMemo(() => createFlowMaterial({ count: 3, speed: 0.5, base: 0.16 }), []);
  const linkMat = useMemo(() => createFlowMaterial({ count: 2, speed: -0.35, base: 0.1 }), []);
  const groundMat = useMemo(() => createFlowMaterial({ count: 14, speed: 0.2, base: 0.12 }), []);
  const pathMat = { hub: hubMat, link: linkMat, ground: groundMat };

  const pillars = useMemo(() => {
    const rand = mulberry32(55);
    return Array.from({ length: PILLARS }, (_, i) => {
      const a = (i / PILLARS) * Math.PI * 2 + range(rand, -0.03, 0.03);
      const r = i % 2 ? 18.5 : 17;
      return { x: Math.sin(a) * r, z: Math.cos(a) * r, h: range(rand, 2.5, 8), w: range(rand, 0.22, 0.4), delay: rand() * 0.4 };
    });
  }, []);

  const people = useMemo(() => {
    const rand = mulberry32(88);
    const list = [];
    CLUSTERS.forEach((c) => {
      for (let k = 0; k < 2; k += 1) {
        const a = rand() * Math.PI * 2;
        list.push({ x: c.pos[0] + Math.cos(a) * 1.1, y: c.pos[1] - 1.55, z: c.pos[2] + Math.sin(a) * 1.1, rot: rand() * Math.PI * 2 });
      }
    });
    return list;
  }, []);

  useEffect(
    () => () => {
      [icoEdges, sphereGeo, platformGeo, platformRimGeo, pillarGeo, humanGeo].forEach((g) => g.dispose());
      paths.forEach((p) => p.geo.dispose());
      [wireMat, glassMat, platformMat, rimMat, pillarMat, capMat, peopleMat, hubMat, linkMat, groundMat].forEach((m) => m.dispose());
    },
    [icoEdges, sphereGeo, platformGeo, platformRimGeo, pillarGeo, humanGeo, paths, wireMat, glassMat, platformMat, rimMat, pillarMat, capMat, peopleMat, hubMat, linkMat, groundMat]
  );

  useFrame((state) => {
    const s = story;
    const conv = smooth(seg(s.final, 0, 0.7)); // converge into the brand structure
    const vis = s.eco > 0.001 && conv < 0.999;
    group.current.visible = vis;
    if (!vis) return;
    const t = state.clock.elapsedTime;
    const e = smooth(s.eco);
    const fade = e * (1 - conv);

    CLUSTERS.forEach((c, i) => {
      const g = clusterRefs.current[i];
      if (!g) return;
      const k = 1 - conv;
      g.position.set(c.pos[0] * k, c.pos[1] * k + Math.sin(t * 0.5 + i) * 0.1, c.pos[2] * k);
      g.scale.setScalar(Math.max(0.0001, smooth(seg(s.eco, i * 0.06, 0.5 + i * 0.06)) * (1 - conv * 0.9)));
      g.children[0].rotation.y = t * 0.15 + i;
      g.children[0].rotation.x = t * 0.1;
    });
    wireMat.opacity = fade * 0.8;
    glassMat.opacity = fade * 0.9;
    platformMat.opacity = fade * 0.75;
    rimMat.opacity = fade * (0.6 + 0.4 * s.pull);

    pillars.forEach((p, i) => {
      const r = smooth(clamp01((s.eco - p.delay) / 0.6)) * (1 - conv);
      const h = Math.max(0.001, p.h * r);
      dummy.position.set(p.x, FLOOR_Y + h / 2, p.z);
      dummy.rotation.set(0, Math.atan2(p.x, p.z), 0);
      dummy.scale.set(p.w, h, p.w);
      dummy.updateMatrix();
      pillarsRef.current.setMatrixAt(i, dummy.matrix);
      dummy.position.set(p.x, FLOOR_Y + h + 0.03, p.z);
      dummy.scale.set(p.w * 1.05, r > 0.01 ? 0.06 : 0.0001, p.w * 1.05);
      dummy.updateMatrix();
      capsRef.current.setMatrixAt(i, dummy.matrix);
    });
    pillarsRef.current.instanceMatrix.needsUpdate = true;
    capsRef.current.instanceMatrix.needsUpdate = true;

    people.forEach((p, i) => {
      const sc = smooth(seg(s.eco, 0.4, 1)) * (1 - conv) * 0.62;
      dummy.position.set(p.x * (1 - conv), p.y * (1 - conv), p.z * (1 - conv));
      dummy.rotation.set(0, p.rot, 0);
      dummy.scale.setScalar(Math.max(sc, 0.0001));
      dummy.updateMatrix();
      peopleRef.current.setMatrixAt(i, dummy.matrix);
    });
    peopleRef.current.instanceMatrix.needsUpdate = true;

    [hubMat, linkMat, groundMat].forEach((m) => {
      m.uniforms.uTime.value = t;
      m.uniforms.uOpacity.value = 1 - conv;
      m.uniforms.uBoost.value = 1 + s.pull * 0.6;
    });
    hubMat.uniforms.uReveal.value = smooth(seg(s.eco, 0.2, 0.9)) * 1.05;
    linkMat.uniforms.uReveal.value = smooth(seg(s.eco, 0.5, 1)) * 1.05;
    groundMat.uniforms.uReveal.value = smooth(seg(s.eco, 0, 0.8)) * 1.05;
  });

  return (
    <group ref={group}>
      {CLUSTERS.map((c, i) => (
        <group key={i} ref={(el) => (clusterRefs.current[i] = el)}>
          <lineSegments geometry={icoEdges} material={wireMat} scale={c.radius} />
          <mesh geometry={sphereGeo} material={glassMat} />
          <mesh geometry={platformGeo} material={platformMat} position={[0, -1.6, 0]} />
          <mesh geometry={platformRimGeo} material={rimMat} position={[0, -1.57, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      {paths.map((p, i) => (
        <mesh key={i} geometry={p.geo} material={pathMat[p.kind]} />
      ))}
      <instancedMesh ref={pillarsRef} args={[pillarGeo, pillarMat, PILLARS]} frustumCulled={false} />
      <instancedMesh ref={capsRef} args={[pillarGeo, capMat, PILLARS]} frustumCulled={false} />
      <instancedMesh ref={peopleRef} args={[humanGeo, peopleMat, people.length]} frustumCulled={false} />
    </group>
  );
}
