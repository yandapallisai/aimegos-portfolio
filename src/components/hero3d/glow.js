import * as THREE from 'three';

// Shared palette (matches the CSS tokens).
export const GOLD = new THREE.Color('#e8b85c');
export const GOLD_SOFT = new THREE.Color('#f3d49a');
export const GOLD_DEEP = new THREE.Color('#9c7330');
export const IVORY = new THREE.Color('#f4f0e8');
export const CHARCOAL = new THREE.Color('#15171d');

// Soft round additive points with per-vertex colour and size.
export function glowPointsMaterial({ size = 1, opacity = 1 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uOpacity: { value: opacity },
      uPixel: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uSize;
      uniform float uPixel;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = color;
        vTwinkle = 0.65 + 0.35 * sin(uTime * 1.6 + aPhase * 6.2831);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = min(aSize * uSize * uPixel * (60.0 / -mv.z), 22.0 * uPixel);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        gl_FragColor = vec4(vColor, a * uOpacity * vTwinkle);
        #include <colorspace_fragment>
      }
    `,
  });
}

// Build a points geometry from a list of {p:[x,y,z], c:Color, s:size}.
export function pointsGeometry(count, fill) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const phase = new Float32Array(count);
  const tmp = { p: [0, 0, 0], c: GOLD.clone(), s: 1 };
  for (let i = 0; i < count; i++) {
    fill(i, tmp);
    pos.set(tmp.p, i * 3);
    col.set([tmp.c.r, tmp.c.g, tmp.c.b], i * 3);
    size[i] = tmp.s;
    phase[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  return g;
}

// Random point on a unit sphere.
export function onSphere(out = [0, 0, 0]) {
  const u = Math.random() * 2 - 1;
  const t = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  out[0] = r * Math.cos(t);
  out[1] = u;
  out[2] = r * Math.sin(t);
  return out;
}

// A ring of background dust shared by every scene.
export function dustGeometry(count = 900, inner = 8, outer = 22) {
  const c = new THREE.Color();
  return pointsGeometry(count, (i, o) => {
    const v = onSphere();
    const r = inner + Math.random() * (outer - inner);
    o.p = [v[0] * r, v[1] * r * 0.6, v[2] * r];
    o.c = c.copy(GOLD_DEEP).lerp(IVORY, Math.random() * 0.25);
    o.s = 0.6 + Math.random() * 1.2;
  });
}
