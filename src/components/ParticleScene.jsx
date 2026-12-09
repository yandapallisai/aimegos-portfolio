import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildParticleTargets } from '../utils/shapes';
import { story, smooth } from '../utils/story';
import { GOLD, SOFT_WHITE } from '../utils/materials';
import { SEP_MAX } from '../utils/layout';

// The connective tissue of the whole film: ONE particle system whose
// positions are interpolated on the GPU between six target shapes.

const vertexShader = /* glsl */ `
  uniform float uTime, uMorph, uSize, uPixelRatio, uCoreScale, uSep, uReveal, uFog;
  attribute vec3 aB; attribute vec3 aC; attribute vec3 aD; attribute vec3 aE; attribute vec3 aF;
  attribute vec4 aRand;
  uniform vec3 uGold; uniform vec3 uWhite;
  varying float vAlpha; varying vec3 vColor;

  vec3 shapeAt(float i){
    if (i < 0.5) return position;
    if (i < 1.5) return aB * uCoreScale;
    if (i < 2.5) { vec3 c = aC; c.x += sign(c.x) * uSep; return c; }
    if (i < 3.5) return aD;
    if (i < 4.5) return aE;
    return aF;
  }

  void main(){
    float m = clamp(uMorph, 0.0, 5.0);
    float seg = min(floor(m), 4.0);
    float local = m - seg;
    float delay = aRand.x * 0.4;
    float k = smoothstep(delay, delay + 0.6, local);
    vec3 a = shapeAt(seg);
    vec3 b = shapeAt(seg + 1.0);
    vec3 p = mix(a, b, k);

    // Mid-flight swirl: particles arc through space instead of sliding linearly.
    float arc = sin(k * 3.14159);
    vec3 swirl = vec3(
      sin(aRand.y * 6.2831 + uTime * 0.6 + p.y * 0.5),
      cos(aRand.z * 6.2831 + uTime * 0.5),
      sin(aRand.w * 6.2831 + uTime * 0.4 + p.x * 0.5)
    );
    p += swirl * arc * (0.6 + aRand.y * 1.8);

    // Gentle breathing so resting shapes never look frozen.
    p += vec3(
      sin(uTime * 0.7 + aRand.x * 20.0),
      cos(uTime * 0.6 + aRand.y * 20.0),
      sin(uTime * 0.5 + aRand.z * 20.0)
    ) * 0.022 * (1.0 + aRand.w);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    gl_PointSize = min(uSize * (0.35 + aRand.w * 0.9) * uPixelRatio * (60.0 / depth), 48.0);

    float reveal = smoothstep(aRand.z * 0.6, aRand.z * 0.6 + 0.4, uReveal);
    float vis = max(reveal, clamp(m * 2.5, 0.0, 1.0));
    // While compressed into the spark, dim individual particles so the cluster
    // reads as a single point of light rather than a white-out.
    float compress = (1.0 - uCoreScale) * (1.0 - clamp(abs(m - 1.0) * 2.0, 0.0, 1.0));
    float twinkle = 0.65 + 0.35 * sin(uTime * 2.0 + aRand.x * 40.0);
    float fog = exp(-uFog * uFog * depth * depth);
    vAlpha = vis * twinkle * fog * (1.0 - 0.85 * compress) * (0.55 + 0.45 * k + 0.45 * (1.0 - k));
    vColor = mix(uGold, uWhite, aRand.y * aRand.y * 0.8);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uAlpha;
  varying float vAlpha; varying vec3 vColor;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, d), 2.0);
    gl_FragColor = vec4(vColor * 1.45, glow * vAlpha * uAlpha);
 #include <colorspace_fragment>

  }
`;

const dustVertex = /* glsl */ `
  uniform float uTime, uPixelRatio, uFog;
  attribute vec4 aRand;
  varying float vAlpha;
  void main(){
    vec3 p = position;
    p.y += mod(uTime * (0.05 + aRand.x * 0.12) + aRand.y * 20.0, 20.0) - 10.0;
    p.x += sin(uTime * 0.2 + aRand.z * 6.28) * 0.6;
    p.z += cos(uTime * 0.17 + aRand.w * 6.28) * 0.6;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    gl_PointSize = min((0.4 + aRand.w) * uPixelRatio * (30.0 / depth), 12.0);
    vAlpha = (0.25 + 0.5 * aRand.z) * exp(-uFog * uFog * depth * depth * 0.6);
  }
`;
const dustFragment = /* glsl */ `
  uniform float uAlpha; uniform vec3 uColor;
  varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vAlpha * uAlpha);
 #include <colorspace_fragment>

  }
`;

export default function ParticleScene({ count = 12000, dustCount = 1200 }) {
  const { gl, scene } = useThree();
  const matRef = useRef();
  const dustRef = useRef();

  const geometry = useMemo(() => {
    const t = buildParticleTargets(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(t.A, 3));
    g.setAttribute('aB', new THREE.BufferAttribute(t.B, 3));
    g.setAttribute('aC', new THREE.BufferAttribute(t.C, 3));
    g.setAttribute('aD', new THREE.BufferAttribute(t.D, 3));
    g.setAttribute('aE', new THREE.BufferAttribute(t.E, 3));
    g.setAttribute('aF', new THREE.BufferAttribute(t.F, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(t.R, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    return g;
  }, [count]);

  const dustGeometry = useMemo(() => {
    const pos = new Float32Array(dustCount * 3);
    const rnd = new Float32Array(dustCount * 4);
    for (let i = 0; i < dustCount; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = Math.random() * 10 - 1;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 50;
      for (let j = 0; j < 4; j += 1) rnd[i * 4 + j] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(rnd, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    return g;
  }, [dustCount]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uSize: { value: 1 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uCoreScale: { value: 0.02 },
      uSep: { value: SEP_MAX },
      uReveal: { value: 0 },
      uFog: { value: 0.04 },
      uAlpha: { value: 1 },
      uGold: { value: GOLD.clone() },
      uWhite: { value: SOFT_WHITE.clone() },
    }),
    [gl]
  );

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uFog: { value: 0.04 },
      uAlpha: { value: 0 },
      uColor: { value: new THREE.Color('#d9c39a') },
    }),
    [gl]
  );

  useEffect(
    () => () => {
      geometry.dispose();
      dustGeometry.dispose();
    },
    [geometry, dustGeometry]
  );

  useFrame((state) => {
    const u = uniforms;
    const time = state.clock.elapsedTime;
    const fog = scene.fog ? scene.fog.density : 0.03;
    u.uTime.value = time;
    u.uMorph.value = story.morph;
    u.uReveal.value = story.dissolve;
    // Spark (tiny) -> AI core shell (full size)
    u.uCoreScale.value = 0.015 + smooth(story.coreGrow) * 0.985;
    u.uSep.value = (1 - story.approach) * SEP_MAX;
    u.uFog.value = fog * 0.9;
    // Slightly larger points in the wide ecosystem shot, smaller in the dense maze.
    u.uSize.value = 0.85 + story.pull * 0.6 - story.final * 0.25;
    u.uAlpha.value = story.morph < 0.01 ? story.dissolve : 1;

    dustUniforms.uTime.value = time;
    dustUniforms.uFog.value = fog;
    dustUniforms.uAlpha.value = story.intro * (0.55 + story.eco * 0.4);
  });

  return (
    <group>
      <points geometry={geometry} frustumCulled={false} renderOrder={5}>
        <shaderMaterial
          ref={matRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <points geometry={dustGeometry} frustumCulled={false} ref={dustRef}>
        <shaderMaterial
          vertexShader={dustVertex}
          fragmentShader={dustFragment}
          uniforms={dustUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
