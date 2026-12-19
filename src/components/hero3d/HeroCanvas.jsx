import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { SCENES } from './scenes';

// Pointer parallax shared by all hero scenes: the whole scene leans gently.
// A scene can bring its own framing (`view`) with a camera for wide and narrow screens.
function Parallax({ children, pointer, motion, view }) {
  const g = useRef();
  const { size, camera } = useThree();
  // On wide screens the scene sits to the right, clear of the headline.
  // On narrow screens it moves up and shrinks, above the text block.
  const wide = size.width > 980;
  const offset = wide ? Math.min(4, (size.width / size.height) * 1.6) : 0;
  const lift = wide || view ? 0 : 3.3;
  const scale = wide || view ? 1 : 0.72;
  const lean = view ? view.lean : 1;
  useEffect(() => {
    if (!view) return;
    const v = wide ? view.wide : view.narrow;
    camera.position.set(...v.camera);
    camera.lookAt(...v.look);
    camera.fov = v.fov;
    camera.updateProjectionMatrix();
  }, [view, wide, camera]);
  useFrame((_, dt) => {
    if (!g.current) return;
    const k = 1 - Math.exp(-dt * 2.5);
    g.current.rotation.y += (pointer.current.x * 0.22 * motion * lean - g.current.rotation.y) * k;
    g.current.rotation.x += (-pointer.current.y * 0.12 * motion * lean - g.current.rotation.x) * k;
  });
  return (
    <group position={[offset || (view ? view.narrow.x : 0), lift, 0]} scale={scale}>
      <group ref={g}>{children}</group>
    </group>
  );
}

// One small canvas per page hero. Renders only while the hero is on screen.
export default function HeroCanvas({ scene, profile, stage, onStage }) {
  const wrap = useRef();
  const pointer = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const Scene = SCENES[scene];
  const motion = profile.reducedMotion ? 0.25 : 1;

  useEffect(() => {
    const el = wrap.current;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    if (!profile.isMobile && !profile.reducedMotion) window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [profile]);

  if (!Scene) return null;

  return (
    <div className="page-hero__canvas" ref={wrap} aria-hidden="true">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={profile.dpr}
        camera={{ fov: 42, near: 0.1, far: 120, position: Scene.camera || [0, 1.5, 14] }}
        gl={{
          antialias: !profile.bloom,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      >
        <fog attach="fog" args={['#07080b', 14, 42]} />
        <Suspense fallback={null}>
          <Parallax pointer={pointer} motion={motion} view={Scene.view}>
            <Scene motion={motion} isMobile={profile.isMobile} stage={stage} onStage={onStage} />
          </Parallax>
          {profile.bloom && (
            <EffectComposer multisampling={0}>
              <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.55} luminanceSmoothing={0.25} radius={0.7} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
