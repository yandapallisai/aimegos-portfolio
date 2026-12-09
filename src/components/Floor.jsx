import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { story, smooth } from '../utils/story';
import { CELL, FLOOR_Y } from '../utils/maze';
import { GOLD } from '../utils/materials';

// Dark ground plane with a faint blueprint grid aligned to the maze cells
// and a warm light pool that follows the AI core's energy.

const vertex = /* glsl */ `
  varying vec3 vW;
  void main(){
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const fragment = /* glsl */ `
  uniform float uIntro, uGrid, uGlow, uFog, uCell;
  uniform vec3 uGold, uCam, uBase, uFogColor;
  varying vec3 vW;
  float gridLine(vec2 p, float size, float width){
    vec2 g = abs(fract(p / size - 0.5) - 0.5) * size;
    vec2 fw = fwidth(p) * width;
    vec2 l = 1.0 - smoothstep(vec2(0.0), fw + 0.002, g);
    return max(l.x, l.y);
  }
  void main(){
    vec2 p = vW.xz + uCell * 0.5;
    float d = length(vW.xz);
    float major = gridLine(p, uCell, 1.2);
    float minor = gridLine(p, uCell / 4.0, 0.7) * 0.35;
    float grid = (major + minor) * exp(-d * 0.045) * uGrid;
    float pool = exp(-d * d * 0.06) * uGlow;
    vec3 col = uBase * uIntro;
    col += uGold * grid * 0.12;
    col += uGold * pool * 0.07;
    float dist = length(vW - uCam);
    float fog = exp(-uFog * uFog * dist * dist);
    gl_FragColor = vec4(mix(uFogColor, col, fog), 1.0);
    #include <colorspace_fragment>
  }
`;

export default function Floor() {
  const { scene, camera } = useThree();
  const uniforms = useMemo(
    () => ({
      uIntro: { value: 0 },
      uGrid: { value: 0 },
      uGlow: { value: 0 },
      uFog: { value: 0.04 },
      uCell: { value: CELL },
      uGold: { value: GOLD.clone() },
      uCam: { value: new THREE.Vector3() },
      uBase: { value: new THREE.Color('#0b0c10') },
      uFogColor: { value: new THREE.Color('#07080B') },
    }),
    []
  );
  useFrame(() => {
    const s = story;
    uniforms.uIntro.value = s.intro;
    uniforms.uGrid.value = s.intro * (0.5 + 0.5 * smooth(s.eco)) * (1 - 0.6 * smooth(s.final));
    uniforms.uGlow.value = s.spark * (0.8 + 0.6 * smooth(s.coreGrow)) + s.intro * 0.25 * (1 - s.dissolve);
    uniforms.uFog.value = scene.fog ? scene.fog.density : 0.03;
    uniforms.uCam.value.copy(camera.position);
  });
  return (
    <mesh position={[0, FLOOR_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[240, 240]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}
