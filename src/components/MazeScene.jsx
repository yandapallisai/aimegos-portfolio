import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MAZE, WALL_H, WALL_T, FLOOR_Y } from '../utils/maze';
import { story, clamp01 } from '../utils/story';
import { mulberry32, range } from '../utils/random';
import {
  createDissolveMaterial,
  dissolveUniforms,
  createShaftMaterial,
  createHumanGeometry,
  GOLD,
} from '../utils/materials';

// SCENE 1 — The World of Complexity.
// Metallic walls rise from the floor, data cubes drift through corridors,
// a lone human figure stands in the centre. Then everything burns into gold.

const dummy = new THREE.Object3D();
const CUBE_COUNT = 70;
const SHAFT_H = 16;

function Walls() {
  const wallRef = useRef();
  const trimRef = useRef();
  const walls = MAZE.walls;
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mat = useMemo(
    () =>
      createDissolveMaterial({
        color: '#3a3e47',
        metalness: 0.82,
        roughness: 0.26,
        envMapIntensity: 1.8,
      }),
    []
  );
  const trimMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#E8B85C').multiplyScalar(1.6),
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
    []
  );
  const lastRise = useRef(-1);

  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
      trimMat.dispose();
    },
    [geo, mat, trimMat]
  );

  useFrame(() => {
    // Walls rise in a wave from the centre outwards during the intro.
    const rise = story.intro;
    if (Math.abs(rise - lastRise.current) > 0.0005) {
      lastRise.current = rise;
      walls.forEach((w, i) => {
        const local = clamp01((rise * 1.6 - w.distN * 0.6) / 1.0);
        const e = 1 - (1 - local) ** 3;
        const h = Math.max(0.001, WALL_H * e);
        dummy.position.set(w.x, FLOOR_Y + h / 2, w.z);
        dummy.rotation.set(0, w.rotY, 0);
        dummy.scale.set(w.len, h, WALL_T);
        dummy.updateMatrix();
        wallRef.current.setMatrixAt(i, dummy.matrix);
        dummy.position.set(w.x, FLOOR_Y + h + 0.012, w.z);
        dummy.scale.set(w.len, 0.024, WALL_T + 0.02);
        dummy.updateMatrix();
        trimRef.current.setMatrixAt(i, dummy.matrix);
      });
      wallRef.current.instanceMatrix.needsUpdate = true;
      trimRef.current.instanceMatrix.needsUpdate = true;
    }
    dissolveUniforms.uDissolve.value = story.dissolve;
    trimMat.opacity = story.intro * 0.55 * (1 - clamp01(story.dissolve * 2.2));
  });

  return (
    <group>
      <instancedMesh ref={wallRef} args={[geo, mat, walls.length]} frustumCulled={false} />
      <instancedMesh ref={trimRef} args={[geo, trimMat, walls.length]} frustumCulled={false} />
    </group>
  );
}

function DataCubes() {
  const ref = useRef();
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3a3d44',
        metalness: 0.9,
        roughness: 0.25,
        emissive: new THREE.Color('#E8B85C'),
        emissiveIntensity: 0.35,
        envMapIntensity: 1.2,
      }),
    []
  );
  const cubes = useMemo(() => {
    const rand = mulberry32(77);
    const cells = MAZE.corridorCells;
    return Array.from({ length: CUBE_COUNT }, () => {
      const [x, z] = cells[Math.floor(rand() * cells.length)];
      const high = rand() < 0.45;
      return {
        x,
        z,
        y: high ? range(rand, 1.2, 6) : range(rand, FLOOR_Y + 0.6, 0.2),
        axis: Math.floor(rand() * 3),
        amp: range(rand, 0.6, high ? 4 : 1.1),
        speed: range(rand, 0.2, 0.7) * (rand() > 0.5 ? 1 : -1),
        phase: rand() * Math.PI * 2,
        size: range(rand, 0.16, 0.42),
        spin: range(rand, -0.6, 0.6),
      };
    });
  }, []);

  useEffect(() => {
    const white = new THREE.Color('#d8d2c6');
    const gold = new THREE.Color('#E8B85C');
    const dark = new THREE.Color('#4a4e57');
    cubes.forEach((_, i) => ref.current.setColorAt(i, i % 5 === 0 ? gold : i % 3 === 0 ? white : dark));
    ref.current.instanceColor.needsUpdate = true;
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [cubes, geo, mat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const cam = state.camera.position;
    const fade = story.intro * (1 - clamp01(story.dissolve * 1.4));
    ref.current.visible = fade > 0.001;
    if (!ref.current.visible) return;
    cubes.forEach((c, i) => {
      const o = Math.sin(t * c.speed + c.phase) * c.amp;
      dummy.position.set(c.x + (c.axis === 0 ? o : 0), c.y + (c.axis === 1 ? o * 0.4 : 0), c.z + (c.axis === 2 ? o : 0));
      dummy.rotation.set(t * c.spin, t * c.spin * 0.7, 0);
      // Cubes shrink out of the camera's way so none ever fills the lens.
      const near = clamp01((dummy.position.distanceTo(cam) - 1.2) / 1.8);
      dummy.scale.setScalar(Math.max(0.0001, c.size * fade * near));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, CUBE_COUNT]} frustumCulled={false} />;
}

// Disconnected geometric objects floating above the maze.
function FloatingFragments() {
  const group = useRef();
  const items = useMemo(() => {
    const rand = mulberry32(5);
    const geos = [
      new THREE.OctahedronGeometry(0.9),
      new THREE.TetrahedronGeometry(1.0),
      new THREE.IcosahedronGeometry(0.8),
      new THREE.BoxGeometry(1.1, 1.1, 1.1),
      new THREE.TorusGeometry(0.7, 0.04, 8, 40),
    ];
    return Array.from({ length: 9 }, (_, i) => ({
      geo: new THREE.EdgesGeometry(geos[i % geos.length]),
      pos: [range(rand, -14, 14), range(rand, 3.5, 8), range(rand, -14, 14)],
      spin: [range(rand, -0.3, 0.3), range(rand, -0.3, 0.3)],
      scale: range(rand, 0.6, 1.4),
    }));
  }, []);
  const mat = useMemo(
    () => new THREE.LineBasicMaterial({ color: '#aeb4bf', transparent: true, opacity: 0, depthWrite: false }),
    []
  );
  useEffect(
    () => () => {
      items.forEach((it) => it.geo.dispose());
      mat.dispose();
    },
    [items, mat]
  );
  useFrame((state, dt) => {
    const fade = story.intro * (1 - clamp01(story.dissolve * 1.5));
    group.current.visible = fade > 0.001;
    mat.opacity = fade * 0.45;
    group.current.children.forEach((m, i) => {
      m.rotation.x += items[i].spin[0] * dt;
      m.rotation.y += items[i].spin[1] * dt;
      m.position.y = items[i].pos[1] + Math.sin(state.clock.elapsedTime * 0.4 + i) * 0.3;
    });
  });
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <lineSegments key={i} geometry={it.geo} material={mat} position={it.pos} scale={it.scale} />
      ))}
    </group>
  );
}

function Silhouette() {
  const geo = useMemo(() => createHumanGeometry(), []);
  const mat = useMemo(
    () =>
      createDissolveMaterial({
        color: '#1c1e23',
        metalness: 0.6,
        roughness: 0.35,
        emissive: new THREE.Color('#E8B85C'),
        emissiveIntensity: 0.06,
      }),
    []
  );
  const ref = useRef();
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );
  useFrame(() => {
    ref.current.visible = story.dissolve < 0.999;
    ref.current.scale.setScalar(clamp01(story.intro * 1.4 - 0.3));
  });
  return <mesh ref={ref} geometry={geo} material={mat} position={[0, FLOOR_Y, 0]} rotation={[0, 0.6, 0]} />;
}

// Cheap volumetric light shafts falling into the maze.
function LightShafts() {
  const group = useRef();
  const geo = useMemo(() => new THREE.CylinderGeometry(0.4, 3.2, SHAFT_H, 32, 1, true), []);
  const mats = useMemo(() => [0, 1, 2].map(() => createShaftMaterial(SHAFT_H)), []);
  useEffect(
    () => () => {
      geo.dispose();
      mats.forEach((m) => m.dispose());
    },
    [geo, mats]
  );
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const fade = story.intro * (1 - clamp01(story.dissolve * 1.3));
    group.current.visible = fade > 0.001;
    mats.forEach((m, i) => {
      m.uniforms.uOpacity.value = fade * (0.16 + Math.sin(t * 0.5 + i * 2) * 0.03) * (i === 0 ? 1.4 : 1);
    });
  });
  const y = FLOOR_Y + SHAFT_H / 2;
  return (
    <group ref={group}>
      <mesh geometry={geo} material={mats[0]} position={[0, y, 0]} />
      <mesh geometry={geo} material={mats[1]} position={[-7.8, y, 5.2]} rotation={[0.08, 0, 0.12]} />
      <mesh geometry={geo} material={mats[2]} position={[7.8, y, -6.5]} rotation={[-0.1, 0, -0.1]} />
    </group>
  );
}

export default function MazeScene() {
  const group = useRef();
  const light = useRef();
  useFrame(() => {
    group.current.visible = story.dissolve < 0.999 || story.t < 24;
    if (light.current) light.current.intensity = story.intro * 9 * (1 - clamp01(story.dissolve * 1.2));
  });
  return (
    <group ref={group}>
      <Walls />
      <DataCubes />
      <FloatingFragments />
      <Silhouette />
      <LightShafts />
      <pointLight ref={light} position={[0, 2.5, 0]} color={GOLD} distance={14} decay={1.6} intensity={0} />
    </group>
  );
}
