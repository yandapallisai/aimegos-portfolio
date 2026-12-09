import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { story, smooth, seg } from '../utils/story';
import { createFlowMaterial, GOLD } from '../utils/materials';
import { createDashboardTexture } from '../utils/dashboardTexture';
import { PANELS, PANEL_W, PANEL_H, PANEL_RING_R, PANEL_COUNT, CLUSTERS } from '../utils/layout';

// SCENE 4 — Business Transformation.
// Network nodes become glass workflow panels; scattered panels align into a ring
// around the AI hub; data pulses travel the circular pathway and the spokes,
// lighting each step of the process in sequence.

class CircleCurve extends THREE.Curve {
  constructor(r, y = 0) {
    super();
    this.r = r;
    this.y = y;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2;
    return target.set(Math.sin(a) * this.r, this.y, Math.cos(a) * this.r);
  }
}

const PACKETS = 36;
const qA = new THREE.Quaternion();
const qB = new THREE.Quaternion();
const eul = new THREE.Euler();
const vA = new THREE.Vector3();
const vB = new THREE.Vector3();
const dummy = new THREE.Object3D();

export default function WorkflowScene() {
  const group = useRef();
  const panelRefs = useRef([]);
  const packetsRef = useRef();

  const textures = useMemo(() => Array.from({ length: 6 }, (_, i) => createDashboardTexture(i)), []);
  const panelGeo = useMemo(() => new THREE.PlaneGeometry(PANEL_W, PANEL_H), []);
  const backGeo = useMemo(() => new THREE.BoxGeometry(PANEL_W * 1.03, PANEL_H * 1.04, 0.035), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(PANEL_W * 1.03, PANEL_H * 1.04)), []);

  const panelMats = useMemo(
    () =>
      PANELS.map(
        (_, i) =>
          new THREE.MeshBasicMaterial({
            map: textures[i % textures.length],
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide,
            toneMapped: false,
            blending: THREE.AdditiveBlending,
          })
      ),
    [textures]
  );
  const backMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#15171D',
        metalness: 0.7,
        roughness: 0.18,
        transparent: true,
        opacity: 0,
        envMapIntensity: 1.4,
        depthWrite: false,
      }),
    []
  );
  const edgeMats = useMemo(
    () =>
      PANELS.map(
        () =>
          new THREE.LineBasicMaterial({
            color: GOLD.clone().multiplyScalar(1.5),
            transparent: true,
            opacity: 0,
            toneMapped: false,
          })
      ),
    []
  );

  const ringGeo = useMemo(() => new THREE.TubeGeometry(new CircleCurve(PANEL_RING_R), 256, 0.018, 8, true), []);
  const ring2Geo = useMemo(() => new THREE.TubeGeometry(new CircleCurve(PANEL_RING_R * 0.62, -0.02), 200, 0.012, 6, true), []);
  const spokeGeos = useMemo(
    () =>
      PANELS.map((p) => {
        const end = new THREE.Vector3(p.ring[0] * 0.92, p.ring[1], p.ring[2] * 0.92);
        const mid = new THREE.Vector3(p.ring[0] * 0.45, p.ring[1] * 0.2 - 0.3, p.ring[2] * 0.45);
        return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, end), 40, 0.012, 6, false);
      }),
    []
  );
  const ringMat = useMemo(() => createFlowMaterial({ count: 10, speed: 0.4, base: 0.18 }), []);
  const ring2Mat = useMemo(() => createFlowMaterial({ count: 6, speed: -0.3, base: 0.1 }), []);
  const spokeMat = useMemo(() => createFlowMaterial({ count: 2, speed: 0.6, base: 0.12 }), []);

  const packetGeo = useMemo(() => new THREE.BoxGeometry(0.09, 0.09, 0.09), []);
  const packetMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.2), toneMapped: false }),
    []
  );

  useEffect(
    () => () => {
      textures.forEach((t) => t.dispose());
      [panelGeo, backGeo, edgeGeo, ringGeo, ring2Geo, packetGeo, ...spokeGeos].forEach((g) => g.dispose());
      [...panelMats, ...edgeMats, backMat, ringMat, ring2Mat, spokeMat, packetMat].forEach((m) => m.dispose());
    },
    [textures, panelGeo, backGeo, edgeGeo, ringGeo, ring2Geo, packetGeo, spokeGeos, panelMats, edgeMats, backMat, ringMat, ring2Mat, spokeMat, packetMat]
  );

  useFrame((state) => {
    const s = story;
    const fadeFinal = 1 - smooth(seg(s.final, 0, 0.6));
    const vis = s.workflow > 0.001 && fadeFinal > 0.001;
    group.current.visible = vis;
    if (!vis) return;
    const t = state.clock.elapsedTime;
    const appear = smooth(seg(s.workflow, 0.5, 1));
    const align = smooth(s.align);
    const toCluster = smooth(seg(s.eco, 0.1, 0.9));

    PANELS.forEach((p, i) => {
      const g = panelRefs.current[i];
      if (!g) return;
      // scattered -> aligned ring -> carried out to an ecosystem cluster
      vA.set(...p.scatter).lerp(vB.set(...p.ring), align);
      const cl = CLUSTERS[i % CLUSTERS.length].pos;
      vB.set(cl[0] * 0.92, cl[1] + 1.9 + (i >= CLUSTERS.length ? 0.9 : 0), cl[2] * 0.92);
      vA.lerp(vB, toCluster);
      vA.y += Math.sin(t * 0.6 + i) * 0.06 * (1 - align * 0.6);
      g.position.copy(vA);
      qA.setFromEuler(eul.set(...p.scatterRot));
      qB.setFromEuler(eul.set(...p.ringRot));
      qA.slerp(qB, align);
      g.quaternion.copy(qA);
      const sc = appear * (1 - toCluster * 0.62);
      g.scale.setScalar(Math.max(sc, 0.0001));

      // Sequential illumination as the flow passes each step.
      const lit = smooth(seg(s.flow, i / PANEL_COUNT, i / PANEL_COUNT + 0.12));
      const op = appear * fadeFinal;
      panelMats[i].opacity = op * (0.55 + lit * 0.45);
      panelMats[i].color.setScalar(1 + lit * 0.9);
      edgeMats[i].opacity = op * (0.35 + lit * 0.65);
    });
    backMat.opacity = appear * fadeFinal * 0.55;

    const pathFade = (1 - smooth(seg(s.eco, 0, 0.7))) * fadeFinal;
    [ringMat, ring2Mat, spokeMat].forEach((m) => {
      m.uniforms.uTime.value = t;
      m.uniforms.uOpacity.value = pathFade;
    });
    ringMat.uniforms.uReveal.value = align * 1.05;
    ring2Mat.uniforms.uReveal.value = smooth(seg(s.flow, 0, 0.5)) * 1.05;
    spokeMat.uniforms.uReveal.value = smooth(seg(s.flow, 0, 0.7)) * 1.05;

    // Data packets travelling along the ring and spokes.
    const packets = packetsRef.current;
    const pVis = align * pathFade;
    packets.visible = pVis > 0.01;
    if (packets.visible) {
      for (let k = 0; k < PACKETS; k += 1) {
        if (k < 22) {
          const a = (k / 22) * Math.PI * 2 + t * 0.35;
          dummy.position.set(Math.sin(a) * PANEL_RING_R, 0, Math.cos(a) * PANEL_RING_R);
        } else {
          const p = PANELS[k % PANEL_COUNT];
          const u = (t * 0.3 + k * 0.37) % 1;
          dummy.position.set(p.ring[0] * 0.92 * u, p.ring[1] * u, p.ring[2] * 0.92 * u);
        }
        dummy.rotation.set(t + k, t * 0.7 + k, 0);
        dummy.scale.setScalar(pVis * smooth(s.flow * 2));
        dummy.updateMatrix();
        packets.setMatrixAt(k, dummy.matrix);
      }
      packets.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      {PANELS.map((p, i) => (
        <group key={i} ref={(el) => (panelRefs.current[i] = el)}>
          <mesh geometry={backGeo} material={backMat} position={[0, 0, -0.03]} />
          <mesh geometry={panelGeo} material={panelMats[i]} position={[0, 0, 0.001]} />
          <lineSegments geometry={edgeGeo} material={edgeMats[i]} position={[0, 0, 0.002]} />
        </group>
      ))}
      <mesh geometry={ringGeo} material={ringMat} />
      <mesh geometry={ring2Geo} material={ring2Mat} />
      {spokeGeos.map((g, i) => (
        <mesh key={i} geometry={g} material={spokeMat} />
      ))}
      <instancedMesh ref={packetsRef} args={[packetGeo, packetMat, PACKETS]} frustumCulled={false} />
    </group>
  );
}
