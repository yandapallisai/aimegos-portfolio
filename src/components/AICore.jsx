import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { story, smooth, clamp01, seg } from '../utils/story';
import { SIMPLEX_NOISE } from '../utils/glsl';
import { createHaloMaterial, GOLD, SOFT_WHITE } from '../utils/materials';
import { CORE_SIDE_X, SEP_MAX } from '../utils/layout';
import { FLOOR_Y } from '../utils/maze';

// SCENE 2 — The First Spark of AI. The core then persists through the whole
// story: beside the human in scene 3, as the workflow hub in 4–5, and as the
// central light source of the brand structure in 6.

const coreVertex = /* glsl */ `
  uniform float uTime, uDisp;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vNoise;
  ${SIMPLEX_NOISE}
  void main(){
    float n = snoise(position * 2.2 + uTime * 0.35);
    vNoise = n;
    vec3 p = position + normal * n * uDisp;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    vP = position;
    gl_Position = projectionMatrix * mv;
  }
`;
const coreFragment = /* glsl */ `
  uniform float uTime, uEnergy, uOpacity;
  uniform vec3 uGold, uWhite;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vNoise;
  void main(){
    float fres = pow(1.0 - max(dot(vN, vV), 0.0), 2.4);
    float bands = 0.5 + 0.5 * sin(vP.y * 16.0 + uTime * 1.6 + vNoise * 5.0);
    float veins = smoothstep(0.82, 1.0, bands);
    vec3 col = uGold * (0.18 + 0.5 * veins) + uGold * fres * 2.6 + uWhite * pow(fres, 5.0) * 1.5;
    col *= uEnergy;
    float a = (0.5 + fres * 0.5 + veins * 0.2) * uOpacity;
    gl_FragColor = vec4(col, a);
 #include <colorspace_fragment>

  }
`;

const RINGS = [
  { r: 1.55, tilt: [1.25, 0.1, 0], speed: 0.35 },
  { r: 1.85, tilt: [0.4, 0.9, 0.2], speed: -0.25 },
  { r: 2.15, tilt: [-0.7, -0.3, 0.6], speed: 0.18 },
];

export default function AICore() {
  const group = useRef();
  const core = useRef();
  const inner = useRef();
  const halo = useRef();
  const ringsGroup = useRef();
  const light = useRef();
  const wave = useRef();

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDisp: { value: 0.06 },
      uEnergy: { value: 1 },
      uOpacity: { value: 1 },
      uGold: { value: GOLD.clone() },
      uWhite: { value: SOFT_WHITE.clone() },
    }),
    []
  );
  const haloMat = useMemo(() => createHaloMaterial({ power: 2.6 }), []);
  const waveMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: { uOpacity: { value: 0 }, uColor: { value: GOLD.clone() } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv;
          void main(){ float d = length(vUv-0.5)*2.0; float a = smoothstep(0.8,0.97,d)*(1.0-smoothstep(0.97,1.0,d));
          gl_FragColor = vec4(uColor*2.0, a*uOpacity);
 #include <colorspace_fragment>
 }`,
      }),
    []
  );
  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c9ccd2',
        metalness: 1,
        roughness: 0.12,
        transparent: true,
        opacity: 0,
        envMapIntensity: 1.6,
      }),
    []
  );
  const ringGlowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: GOLD.clone().multiplyScalar(2),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  );
  const ringGeos = useMemo(
    () => RINGS.map((r) => [new THREE.TorusGeometry(r.r, 0.022, 12, 160), new THREE.TorusGeometry(r.r * 1.012, 0.006, 6, 160)]),
    []
  );

  useEffect(
    () => () => {
      haloMat.dispose();
      waveMat.dispose();
      ringMat.dispose();
      ringGlowMat.dispose();
      ringGeos.flat().forEach((g) => g.dispose());
    },
    [haloMat, waveMat, ringMat, ringGlowMat, ringGeos]
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const s = story;
    const visible = s.spark > 0.001;
    group.current.visible = visible;
    if (!visible) return;

    const sep = (1 - s.approach) * SEP_MAX;
    const w = smooth(s.workflow);
    const x = smooth(s.human) * (CORE_SIDE_X + sep) * (1 - w);
    group.current.position.set(x, 0, 0);

    // Spark pulse -> growth -> hub -> brand light source.
    const grow = smooth(s.coreGrow);
    const pulse = 1 + Math.sin(t * 5.5) * 0.28 * s.spark * (1 - grow);
    let scale = (0.07 + grow * 0.93) * pulse * s.spark;
    scale *= 1 - 0.42 * w;
    scale *= 1 + 0.25 * smooth(s.final);
    core.current.scale.setScalar(scale * 0.9);
    inner.current.scale.setScalar(scale * (0.32 + 0.06 * Math.sin(t * 2.2)));
    halo.current.scale.setScalar(scale * (5.5 - grow * 1.5) + 0.4 * s.spark);

    coreUniforms.uTime.value = t;
    coreUniforms.uEnergy.value = 0.7 + 0.25 * smooth(s.final) + 0.1 * Math.sin(t * 1.3);
    haloMat.uniforms.uOpacity.value = s.spark * (0.32 - 0.12 * grow + 0.12 * smooth(s.final));

    // Rings appear around the grown core, then hand over to the brand rings.
    const ringsVis = smooth(s.rings) * (1 - smooth(seg(s.final, 0, 0.5)));
    ringsGroup.current.visible = ringsVis > 0.001;
    ringsGroup.current.scale.setScalar((0.6 + 0.4 * ringsVis) * (1 - 0.35 * w));
    ringMat.opacity = ringsVis * 0.85;
    ringGlowMat.opacity = ringsVis * 0.6;
    ringsGroup.current.children.forEach((g, i) => {
      g.rotation.z += RINGS[i].speed * dt;
      g.rotation.y += RINGS[i].speed * 0.4 * dt;
    });

    // Golden light spreads through the environment when the spark ignites.
    light.current.intensity = s.spark * (10 + 6 * grow) * (1 - 0.4 * w) + s.final * 4;

    // Shock wave across the floor at ignition.
    const waveT = clamp01(s.spark * 1.15);
    wave.current.visible = waveT > 0 && waveT < 1;
    wave.current.scale.setScalar(0.5 + waveT * 26);
    waveMat.uniforms.uOpacity.value = (1 - waveT) * 0.9;
  });

  return (
    <group>
      <group ref={group}>
        <mesh ref={core}>
          <icosahedronGeometry args={[1, 24]} />
          <shaderMaterial
            vertexShader={coreVertex}
            fragmentShader={coreFragment}
            uniforms={coreUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={inner}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color={new THREE.Color(2.2, 1.7, 1.1)} toneMapped={false} />
        </mesh>
        <Billboard>
          <mesh ref={halo} material={haloMat}>
            <planeGeometry args={[1, 1]} />
          </mesh>
        </Billboard>
        <group ref={ringsGroup}>
          {RINGS.map((r, i) => (
            <group key={i} rotation={r.tilt}>
              <mesh geometry={ringGeos[i][0]} material={ringMat} />
              <mesh geometry={ringGeos[i][1]} material={ringGlowMat} />
            </group>
          ))}
        </group>
        <pointLight ref={light} color={GOLD} distance={26} decay={1.4} intensity={0} />
      </group>
      <mesh ref={wave} material={waveMat} position={[0, FLOOR_Y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  );
}
