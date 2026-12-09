import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { story, smooth, seg } from '../utils/story';
import { GOLD } from '../utils/materials';
import { BRAND_R, BRAND_RINGS } from '../utils/layout';

// SCENE 6 — AiMegos Brand Reveal.
// The particles settle into a geodesic sphere (ParticleScene); this adds the
// golden wire lattice, metallic orbit rings and a light sweep across it.

export default function FinalReveal() {
  const group = useRef();
  const lattice = useRef();
  const ringRefs = useRef([]);

  const latticeGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(BRAND_R, 2), 1), []);
  const latticeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uSweep: { value: -1 }, uColor: { value: GOLD.clone() } },
        vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uOpacity, uSweep, uTime; uniform vec3 uColor; varying vec3 vP;
          void main(){
            float band = exp(-pow((vP.x + vP.y * 0.4) / ${BRAND_R.toFixed(2)} - uSweep, 2.0) / 0.015);
            float shimmer = 0.75 + 0.25 * sin(uTime * 2.0 + vP.y * 3.0);
            gl_FragColor = vec4(uColor * (1.2 + band * 4.0), (0.32 * shimmer + band) * uOpacity);
 #include <colorspace_fragment>

          }`,
      }),
    []
  );
  const ringGeos = useMemo(() => BRAND_RINGS.map((r) => new THREE.TorusGeometry(r.r, 0.03, 16, 220)), []);
  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E8B85C',
        metalness: 1,
        roughness: 0.22,
        emissive: new THREE.Color('#E8B85C'),
        emissiveIntensity: 0.25,
        envMapIntensity: 1.8,
        transparent: true,
        opacity: 0,
      }),
    []
  );

  useEffect(
    () => () => {
      latticeGeo.dispose();
      latticeMat.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMat.dispose();
    },
    [latticeGeo, latticeMat, ringGeos, ringMat]
  );

  useFrame((state, dt) => {
    const s = story;
    const vis = s.final > 0.001;
    group.current.visible = vis;
    if (!vis) return;
    const t = state.clock.elapsedTime;
    const form = smooth(seg(s.final, 0.25, 1));
    lattice.current.rotation.y += dt * 0.08;
    lattice.current.scale.setScalar(0.85 + form * 0.15);
    latticeMat.uniforms.uTime.value = t;
    latticeMat.uniforms.uOpacity.value = form;
    // Light sweep across the structure synchronised with the logo reveal.
    latticeMat.uniforms.uSweep.value = -1.6 + smooth(s.logo) * 3.4;

    ringRefs.current.forEach((g, i) => {
      if (!g) return;
      const k = smooth(seg(s.final, 0.3 + i * 0.12, 0.85 + i * 0.05));
      g.scale.setScalar(Math.max(0.0001, 0.6 + k * 0.4));
      g.children[0].rotation.z = t * (0.12 + i * 0.05) * (i % 2 ? -1 : 1);
    });
    ringMat.opacity = form;
  });

  return (
    <group ref={group}>
      <lineSegments ref={lattice} geometry={latticeGeo} material={latticeMat} />
      {BRAND_RINGS.map((r, i) => (
        <group key={i} ref={(el) => (ringRefs.current[i] = el)} rotation={r.tilt}>
          <mesh geometry={ringGeos[i]} material={ringMat} />
        </group>
      ))}
    </group>
  );
}
