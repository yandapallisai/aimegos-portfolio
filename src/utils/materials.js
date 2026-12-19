import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SIMPLEX_NOISE } from './glsl';

export const GOLD = new THREE.Color('#E8B85C');
export const SOFT_WHITE = new THREE.Color('#F4F0E8');
export const SILVER = new THREE.Color('#9aa1ad');

// Shared uniform objects for the maze dissolve: walls and silhouette burn
// away together with a golden edge.
export const dissolveUniforms = {
  uDissolve: { value: 0 },
  uEdgeColor: { value: new THREE.Color('#ffcf7a') },
};

export function createDissolveMaterial(params) {
  const mat = new THREE.MeshStandardMaterial(params);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uDissolve = dissolveUniforms.uDissolve;
    shader.uniforms.uEdgeColor = dissolveUniforms.uEdgeColor;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDPos;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 dwp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dwp = instanceMatrix * dwp;
        #endif
        vDPos = (modelMatrix * dwp).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vDPos;
        uniform float uDissolve;
        uniform vec3 uEdgeColor;
        ${SIMPLEX_NOISE}`
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float dn = snoise(vDPos * 0.55) * 0.5 + 0.5;
        float radial = clamp(length(vDPos.xz) / 20.0, 0.0, 1.0);
        float dval = dn * 0.65 + (1.0 - radial) * 0.35;
        float dth = uDissolve * 1.15 - 0.05;
        if (dval < dth) discard;
        float dEdge = 1.0 - smoothstep(0.0, 0.035, dval - dth);
        dEdge *= step(0.001, uDissolve);`
      )
      .replace(
        '#include <dithering_fragment>',
        `gl_FragColor.rgb += uEdgeColor * dEdge * 0.75;
        #include <dithering_fragment>`
      );
  };
  return mat;
}

// Energy pathway material: pulses run along a tube's length (uv.x).
export function createFlowMaterial({ color = GOLD, count = 6, speed = 0.35, base = 0.12 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: color.clone() },
      uCount: { value: count },
      uSpeed: { value: speed },
      uBase: { value: base },
      uBoost: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uReveal, uOpacity, uCount, uSpeed, uBase, uBoost;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main(){
        float reveal = smoothstep(uReveal, uReveal - 0.04, vUv.x);
        float ph = fract(vUv.x * uCount - uTime * uSpeed);
        float pulse = smoothstep(0.75, 1.0, ph) * (1.0 - smoothstep(0.98, 1.0, ph));
        float a = (uBase + pulse * 1.2) * reveal * uOpacity;
        gl_FragColor = vec4(uColor * (1.2 + pulse * 2.0) * uBoost, a);
 #include <colorspace_fragment>

      }
    `,
  });
}

// Neural line material for LineSegments: draws each line on progressively
// (aStart + aU) and sends a bright pulse travelling along it.
export function createNeuralLineMaterial({ color = GOLD } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: color.clone() },
    },
    vertexShader: /* glsl */ `
      attribute float aU;
      attribute float aStart;
      attribute float aSeed;
      uniform float uTime, uReveal;
      varying float vA;
      void main(){
        float head = aStart + aU * 0.15;
        float r = smoothstep(head, head + 0.04, uReveal);
        float ph = fract(aU * 0.9 - uTime * 0.32 + aSeed);
        float pulse = smoothstep(0.86, 1.0, ph);
        vA = r * (0.16 + pulse * 0.95);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying float vA;
      void main(){ gl_FragColor = vec4(uColor * 1.8, vA * uOpacity);
 #include <colorspace_fragment>
 }
    `,
  });
}

// Soft radial glow for billboards (halos, light pools).
export function createHaloMaterial({ color = GOLD, power = 2.2 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: { uColor: { value: color.clone() }, uOpacity: { value: 1 }, uPower: { value: power } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity, uPower;
      varying vec2 vUv;
      void main(){
        float d = length(vUv - 0.5) * 2.0;
        float a = pow(clamp(1.0 - d, 0.0, 1.0), uPower);
        gl_FragColor = vec4(uColor * 1.5, a * uOpacity);
 #include <colorspace_fragment>

      }
    `,
  });
}

// Fake volumetric light shaft for an open cone.
export function createShaftMaterial(height) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#f3d49a') }, uHeight: { value: height } },
    vertexShader: /* glsl */ `
      uniform float uHeight;
      varying float vY; varying float vFacing;
      void main(){
        vY = position.y / uHeight + 0.5;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vec3 n = normalize(normalMatrix * normal);
        vFacing = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform vec3 uColor;
      varying float vY; varying float vFacing;
      void main(){
        // Clamp before pow(): a slightly negative input gives NaN, and a single
        // NaN pixel turns the whole bloom pass black.
        float y = clamp(vY, 0.0, 1.0);
        float a = pow(y, 1.6) * pow(clamp(vFacing, 0.0, 1.0), 2.5) * smoothstep(0.0, 0.25, y);
        gl_FragColor = vec4(uColor, a * uOpacity);
 #include <colorspace_fragment>

      }
    `,
  });
}

// Abstract, faceless human figure built from primitives (no external model).
export function createHumanGeometry() {
  const parts = [];
  const head = new THREE.SphereGeometry(0.13, 20, 16);
  head.translate(0, 1.66, 0);
  parts.push(head);
  const neck = new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10);
  neck.translate(0, 1.5, 0);
  parts.push(neck);
  const torso = new THREE.CapsuleGeometry(0.17, 0.48, 6, 16);
  torso.scale(1.15, 1, 0.7);
  torso.translate(0, 1.15, 0);
  parts.push(torso);
  [-1, 1].forEach((side) => {
    const arm = new THREE.CapsuleGeometry(0.05, 0.62, 4, 10);
    arm.rotateZ(side * 0.12);
    arm.translate(side * 0.27, 1.08, 0);
    parts.push(arm);
    const leg = new THREE.CapsuleGeometry(0.07, 0.74, 4, 10);
    leg.rotateZ(side * -0.04);
    leg.translate(side * 0.1, 0.45, 0);
    parts.push(leg);
  });
  const merged = mergeGeometries(parts.map((g) => g.toNonIndexed()));
  parts.forEach((g) => g.dispose());
  merged.computeVertexNormals();
  return merged;
}
