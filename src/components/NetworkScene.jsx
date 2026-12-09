import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { story, smooth, seg, clamp01 } from '../utils/story';
import { createNeuralLineMaterial, GOLD } from '../utils/materials';
import { NETWORK, PANELS, PANEL_COUNT } from '../utils/layout';

// SCENE 3 → 4 — the neural network spreads outward from the human–AI bridge,
// then its first nodes fly to the workflow ring and become panels.

const dummy = new THREE.Object3D();
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();

function buildEdges() {
  const pos = [];
  const aU = [];
  const aStart = [];
  const aSeed = [];
  const SUB = 6;
  NETWORK.edges.forEach(([i, j], e) => {
    const a = NETWORK.nodes[i];
    const b = NETWORK.nodes[j];
    const start = Math.min(NETWORK.reveal[i], NETWORK.reveal[j]);
    for (let s = 0; s < SUB; s += 1) {
      const u0 = s / SUB;
      const u1 = (s + 1) / SUB;
      pos.push(
        a[0] + (b[0] - a[0]) * u0,
        a[1] + (b[1] - a[1]) * u0,
        a[2] + (b[2] - a[2]) * u0,
        a[0] + (b[0] - a[0]) * u1,
        a[1] + (b[1] - a[1]) * u1,
        a[2] + (b[2] - a[2]) * u1
      );
      aU.push(u0, u1);
      aStart.push(start, start);
      aSeed.push((e * 0.137) % 1, (e * 0.137) % 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aU', new THREE.Float32BufferAttribute(aU, 1));
  g.setAttribute('aStart', new THREE.Float32BufferAttribute(aStart, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(aSeed, 1));
  return g;
}

export default function NetworkScene() {
  const group = useRef();
  const nodesRef = useRef();
  const count = NETWORK.nodes.length;
  const nodeGeo = useMemo(() => new THREE.IcosahedronGeometry(0.075, 1), []);
  const nodeMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(2.2), toneMapped: false }),
    []
  );
  const edgeGeo = useMemo(buildEdges, []);
  const edgeMat = useMemo(() => createNeuralLineMaterial(), []);

  useEffect(
    () => () => {
      nodeGeo.dispose();
      nodeMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
    },
    [nodeGeo, nodeMat, edgeGeo, edgeMat]
  );

  useFrame((state) => {
    const s = story;
    const w = s.workflow;
    const vis = s.neural > 0.001 && w < 0.999;
    group.current.visible = vis;
    if (!vis) return;
    const t = state.clock.elapsedTime;
    const expand = 1 + smooth(seg(w, 0, 0.5)) * 0.35;
    const toPanels = smooth(seg(w, 0.05, 0.75));
    NETWORK.nodes.forEach((n, i) => {
      const r = NETWORK.reveal[i];
      let sc = smooth(clamp01((s.neural - r) / 0.15));
      tmpA.set(n[0] * expand, n[1] * expand, n[2] * expand);
      tmpA.y += Math.sin(t * 0.8 + i) * 0.05;
      if (i < PANEL_COUNT) {
        // These nodes become the workflow panels.
        tmpB.set(...PANELS[i].scatter);
        tmpA.lerp(tmpB, toPanels);
        sc *= 1 + toPanels * 1.5;
        sc *= 1 - smooth(seg(w, 0.55, 0.9));
      } else {
        sc *= 1 - smooth(seg(w, 0.1, 0.6));
      }
      dummy.position.copy(tmpA);
      dummy.scale.setScalar(Math.max(sc, 0.0001) * (1 + Math.sin(t * 3 + i * 1.7) * 0.15));
      dummy.updateMatrix();
      nodesRef.current.setMatrixAt(i, dummy.matrix);
    });
    nodesRef.current.instanceMatrix.needsUpdate = true;

    edgeMat.uniforms.uTime.value = t;
    edgeMat.uniforms.uReveal.value = s.neural * 1.2;
    edgeMat.uniforms.uOpacity.value = 1 - smooth(seg(w, 0, 0.45));
  });

  return (
    <group ref={group}>
      <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, count]} frustumCulled={false} />
      <lineSegments geometry={edgeGeo} material={edgeMat} frustumCulled={false} />
    </group>
  );
}
