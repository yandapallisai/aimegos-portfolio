import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { story, smooth, seg, lerp } from '../utils/story';
import { MAZE } from '../utils/maze';

// One continuous camera move for the whole film, driven by story.t (0..100).
//  0–5   aerial reveal, then dive into the maze corridors
//  5–16  fly the corridors towards the centre
//  16+   keyframed cinematic path through scenes 2–6

const AERIAL = { pos: new THREE.Vector3(6, 24, 27), look: new THREE.Vector3(0, -2.5, 0) };
const DIVE_END = 5;
const PATH_END = 16;
const SILHOUETTE = new THREE.Vector3(0, -1.0, 0);

const KEYS = [
  // t, position, look-at
  [22, [0, 0.9, 7.6], [0, -0.3, 0]],
  [29, [0, 0.2, 6.6], [0, -0.75, 0]],
  [35, [0.9, 0.3, 5.9], [0, -0.7, 0]],
  [41, [0, 1.0, 10.2], [0, 0.85, 0]],
  [47, [-1.6, 1.4, 9.6], [0, 0.8, 0]],
  [54, [5.6, 2.1, 7.6], [0, 0.7, 0]],
  [59, [2.5, 5.5, 12.5], [0, 0, 0]],
  [65, [-8.0, 2.4, 8.4], [0, 0.1, 0]],
  [71, [-9.8, 1.4, -2.8], [0, 0.3, 0]],
  [76, [-4.5, 5.5, 14.5], [0, 0.6, 0]],
  [81, [6.5, 11, 25], [0, 0, 0]],
  [86, [0, 16, 33], [0, 0, 0]],
  [92, [0, 2.4, 16], [0, -0.6, 0]],
  [100, [0, 0.4, 12.6], [0, -1.9, 0]],
].map(([t, p, l]) => ({ t, pos: new THREE.Vector3(...p), look: new THREE.Vector3(...l) }));

function catmull(p0, p1, p2, p3, u, out) {
  const u2 = u * u;
  const u3 = u2 * u;
  out.set(0, 0, 0);
  out.addScaledVector(p0, -0.5 * u3 + u2 - 0.5 * u);
  out.addScaledVector(p1, 1.5 * u3 - 2.5 * u2 + 1);
  out.addScaledVector(p2, -1.5 * u3 + 2 * u2 + 0.5 * u);
  out.addScaledVector(p3, 0.5 * u3 - 0.5 * u2);
  return out;
}

export default function CameraRig({ reducedMotion = false }) {
  const { camera, size } = useThree();
  const curPos = useRef(AERIAL.pos.clone());
  const curLook = useRef(AERIAL.look.clone());
  const tmp = useMemo(
    () => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() }),
    []
  );
  const keys = useMemo(() => {
    const path = MAZE.cameraPath;
    const end = path.getPointAt(1);
    return [{ t: PATH_END, pos: end.clone(), look: SILHOUETTE.clone() }, ...KEYS];
  }, []);

  useFrame((state, dt) => {
    const t = story.t;
    const path = MAZE.cameraPath;
    // Look about one corridor cell ahead, whatever the route's length.
    const ahead = Math.min(0.5, 2.4 / path.getLength());
    let mazeWeight = 0;

    if (t < DIVE_END) {
      // Aerial -> descend into the first corridor. Horizontal travel finishes
      // early so the final drop is near-vertical and never clips a wall.
      const u = seg(t, 0, DIVE_END);
      const start = path.getPointAt(0);
      const xz = smooth(seg(u, 0, 0.8));
      tmp.pos.set(lerp(AERIAL.pos.x, start.x, xz), lerp(AERIAL.pos.y, start.y, u ** 1.7), lerp(AERIAL.pos.z, start.z, xz));
      path.getPointAt(ahead * 0.8, tmp.a);
      tmp.look.lerpVectors(AERIAL.look, tmp.a, smooth(seg(u, 0.3, 1)));
      // Slow drift while the visitor is still on the opening frame.
      const drift = state.clock.elapsedTime * 0.05;
      tmp.pos.x += Math.sin(drift) * 2 * (1 - u);
      mazeWeight = smooth(seg(u, 0.6, 1));
    } else if (t < PATH_END) {
      const u = smooth(seg(t, DIVE_END, PATH_END)) * 0.999;
      path.getPointAt(u, tmp.pos);
      path.getPointAt(Math.min(u + ahead, 1), tmp.a);
      tmp.look.lerpVectors(tmp.a, SILHOUETTE, smooth(seg(u, 0.75, 1)));
      tmp.look.y = lerp(tmp.look.y, SILHOUETTE.y, 0.3);
      mazeWeight = 1;
    } else {
      let i = 0;
      while (i < keys.length - 2 && t > keys[i + 1].t) i += 1;
      const k1 = keys[i];
      const k2 = keys[i + 1];
      const k0 = keys[Math.max(i - 1, 0)];
      const k3 = keys[Math.min(i + 2, keys.length - 1)];
      const u = smooth(seg(t, k1.t, k2.t));
      catmull(k0.pos, k1.pos, k2.pos, k3.pos, u, tmp.pos);
      catmull(k0.look, k1.look, k2.look, k3.look, u, tmp.look);
      mazeWeight = 1 - smooth(seg(t, PATH_END, PATH_END + 3));
    }

    // Portrait screens: pull back so the subject stays framed.
    const aspect = size.width / size.height;
    if (aspect < 1.2) {
      const f = 1 + (1.2 - aspect) * 0.75 * (1 - mazeWeight);
      tmp.a.subVectors(tmp.pos, tmp.look).multiplyScalar(f);
      tmp.pos.addVectors(tmp.look, tmp.a);
    }

    // Subtle pointer parallax (disabled inside the corridors and for reduced motion).
    if (!reducedMotion) {
      const p = 1 - mazeWeight * 0.9;
      tmp.pos.x += story.pointer.x * 0.45 * p;
      tmp.pos.y += story.pointer.y * 0.25 * p;
    }

    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    curPos.current.lerp(tmp.pos, k);
    curLook.current.lerp(tmp.look, k);
    camera.position.copy(curPos.current);
    camera.lookAt(curLook.current);
  });

  return null;
}
