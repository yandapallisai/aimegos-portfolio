import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { story, smooth, seg } from '../utils/story';
import { mulberry32, range } from '../utils/random';
import { createNeuralLineMaterial, createHaloMaterial, SOFT_WHITE } from '../utils/materials';
import { HEAD_CENTER, CORE_SIDE_X, SEP_MAX } from '../utils/layout';

// SCENE 3 — Human Intelligence Meets AI.
// The head itself is formed by the shared particle system; this component adds
// the warm inner light of the human mind and the golden bridge between the two.

const CURVES = 36;
const SEGMENTS = 28;

function buildBridge() {
  const rand = mulberry32(303);
  const pos = [];
  const aU = [];
  const aStart = [];
  const aSeed = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  const c2 = new THREE.Vector3();
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  for (let i = 0; i < CURVES; i += 1) {
    a.set(HEAD_CENTER[0] + range(rand, 0.55, 0.95), range(rand, -0.5, 0.75), range(rand, -0.55, 0.55));
    b.set(CORE_SIDE_X - range(rand, 1.0, 1.3), range(rand, -0.7, 0.7), range(rand, -0.7, 0.7));
    c1.set(a.x + range(rand, 0.6, 1.3), a.y + range(rand, -1.4, 1.4), a.z + range(rand, -1.4, 1.4));
    c2.set(b.x - range(rand, 0.6, 1.3), b.y + range(rand, -1.4, 1.4), b.z + range(rand, -1.4, 1.4));
    const curve = new THREE.CubicBezierCurve3(a.clone(), c1.clone(), c2.clone(), b.clone());
    const start = rand() * 0.35;
    const seed = rand();
    for (let s = 0; s < SEGMENTS; s += 1) {
      const u0 = s / SEGMENTS;
      const u1 = (s + 1) / SEGMENTS;
      curve.getPoint(u0, p);
      curve.getPoint(u1, q);
      pos.push(p.x, p.y, p.z, q.x, q.y, q.z);
      aU.push(u0, u1);
      aStart.push(start, start);
      aSeed.push(seed, seed);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aU', new THREE.Float32BufferAttribute(aU, 1));
  g.setAttribute('aStart', new THREE.Float32BufferAttribute(aStart, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(aSeed, 1));
  return g;
}

export default function HumanAIScene() {
  const group = useRef();
  const headGlow = useRef();
  const flash = useRef();
  const geo = useMemo(buildBridge, []);
  const lineMat = useMemo(() => createNeuralLineMaterial(), []);
  const glowMat = useMemo(() => createHaloMaterial({ color: SOFT_WHITE, power: 3 }), []);
  const flashMat = useMemo(() => createHaloMaterial({ power: 2 }), []);

  useEffect(
    () => () => {
      geo.dispose();
      lineMat.dispose();
      glowMat.dispose();
      flashMat.dispose();
    },
    [geo, lineMat, glowMat, flashMat]
  );

  useFrame((state) => {
    const s = story;
    const fadeOut = 1 - smooth(seg(s.workflow, 0, 0.6));
    const vis = s.human > 0.001 && fadeOut > 0.001;
    group.current.visible = vis;
    if (!vis) return;
    const t = state.clock.elapsedTime;
    const sep = (1 - s.approach) * SEP_MAX;

    lineMat.uniforms.uTime.value = t;
    lineMat.uniforms.uReveal.value = s.connect * 1.55;
    lineMat.uniforms.uOpacity.value = fadeOut;

    headGlow.current.position.set(HEAD_CENTER[0] - sep, HEAD_CENTER[1] + 0.25, 0.1);
    headGlow.current.scale.setScalar(2.6 + Math.sin(t * 1.4) * 0.15);
    glowMat.uniforms.uOpacity.value = smooth(s.human) * 0.35 * fadeOut;

    // A brief flash at the moment of connection.
    const f = Math.sin(Math.PI * seg(s.connect, 0.35, 0.9));
    flash.current.scale.setScalar(0.5 + f * 3.5);
    flashMat.uniforms.uOpacity.value = f * 0.8 * fadeOut;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={geo} material={lineMat} frustumCulled={false} />
      <Billboard ref={headGlow}>
        <mesh material={glowMat}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      </Billboard>
      <Billboard position={[0, 0, 0]}>
        <mesh ref={flash} material={flashMat}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      </Billboard>
    </group>
  );
}
