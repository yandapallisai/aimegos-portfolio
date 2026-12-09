import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { story, smooth, lerp } from '../utils/story';
import CameraRig from './CameraRig';
import Floor from './Floor';
import MazeScene from './MazeScene';
import ParticleScene from './ParticleScene';
import AICore from './AICore';
import HumanAIScene from './HumanAIScene';
import NetworkScene from './NetworkScene';
import WorkflowScene from './WorkflowScene';
import EcosystemScene from './EcosystemScene';
import FinalReveal from './FinalReveal';

// Composes every scene inside the single persistent canvas, and owns the
// global atmosphere: lights, fog density and the procedural environment map.

export default function SceneManager({ profile }) {
  const { scene } = useThree();
  const key = useRef();
  const rim = useRef();
  const ambient = useRef();

  useFrame(() => {
    const s = story;
    if (scene.fog) {
      // Dense in the maze, clearing as the world opens up, settling for the reveal.
      let d = lerp(0.05, 0.03, smooth(s.dissolve));
      d = lerp(d, 0.016, smooth(s.eco));
      d = lerp(d, 0.011, smooth(s.pull));
      d = lerp(d, 0.02, smooth(s.final));
      scene.fog.density = d;
    }
    key.current.intensity = s.intro * 2.2 * (1 - 0.55 * smooth(s.dissolve)) + smooth(s.eco) * 1.2;
    rim.current.intensity = s.intro * 0.9;
    ambient.current.intensity = 0.04 + s.intro * 0.06 + smooth(s.eco) * 0.18 + smooth(s.final) * 0.05;
  });

  return (
    <>
      <color attach="background" args={['#07080B']} />
      <fogExp2 attach="fog" args={['#07080B', 0.05]} />
      <ambientLight ref={ambient} intensity={0.05} />
      <directionalLight ref={key} position={[12, 18, 8]} color="#f4e2c0" intensity={0} />
      <directionalLight ref={rim} position={[-14, 6, -10]} color="#a9b2c4" intensity={0} />

      {/* Procedural studio environment: gives metal and glass something to reflect. */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#E8B85C" position={[0, 6, -8]} scale={[14, 1.6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#F4F0E8" position={[-9, 2, 0]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#9aa1ad" position={[9, 3, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#E8B85C" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={4} />
      </Environment>

      <CameraRig reducedMotion={profile.reducedMotion} />
      <Floor />
      <MazeScene />
      <ParticleScene count={profile.particleCount} dustCount={profile.dustCount} />
      <AICore />
      <HumanAIScene />
      <NetworkScene />
      <WorkflowScene />
      <EcosystemScene />
      <FinalReveal />
    </>
  );
}
