import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import SceneManager from './SceneManager';
import { story } from '../utils/story';

// The single, persistent WebGL canvas behind the entire page.

export default function VisualScenes({ profile }) {
  useEffect(() => {
    if (profile.reducedMotion || profile.isMobile) return undefined;
    const onMove = (e) => {
      story.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      story.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [profile]);

  return (
    <div className="canvas-wrap" aria-hidden="true">
      <Canvas
        dpr={profile.dpr}
        camera={{ fov: profile.isMobile ? 58 : 48, near: 0.1, far: 220, position: [6, 24, 27] }}
        gl={{
          antialias: !profile.bloom,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <Suspense fallback={null}>
          <SceneManager profile={profile} />
          {profile.bloom && (
            <EffectComposer multisampling={0}>
              <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.62} luminanceSmoothing={0.25} radius={0.7} />
            </EffectComposer>
          )}
        </Suspense>
        <AdaptiveDpr pixelated={false} />
      </Canvas>
    </div>
  );
}
