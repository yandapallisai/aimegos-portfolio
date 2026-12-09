import * as THREE from 'three';
import { mulberry32 } from './random';

// Procedurally drawn "dashboard" faces for the glass workflow panels.
// Drawn on a canvas at runtime — no image assets.

const TITLES = ['INTAKE', 'CLASSIFY', 'AUTOMATE', 'REVIEW', 'INSIGHT', 'DELIVER'];

export function createDashboardTexture(variant = 0) {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(31 + variant * 17);
  const gold = 'rgba(232,184,92,';
  const white = 'rgba(244,240,232,';

  // glass body
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, 'rgba(232,184,92,0.10)');
  g.addColorStop(0.5, 'rgba(244,240,232,0.03)');
  g.addColorStop(1, 'rgba(232,184,92,0.07)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 22);
  ctx.fill();
  ctx.strokeStyle = `${gold}0.55)`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // header
  ctx.fillStyle = `${white}0.85)`;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(TITLES[variant % TITLES.length], 28, 46);
  ctx.fillStyle = `${gold}0.9)`;
  ctx.beginPath();
  ctx.arc(w - 40, 38, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `${white}0.35)`;
  ctx.font = '400 15px "JetBrains Mono", monospace';
  ctx.fillText(`STEP 0${(variant % 9) + 1} · LIVE`, 28, 72);

  const type = variant % 3;
  if (type === 0) {
    // line chart
    ctx.strokeStyle = `${white}0.08)`;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(28, 110 + i * 46);
      ctx.lineTo(w - 28, 110 + i * 46);
      ctx.stroke();
    }
    ctx.strokeStyle = `${gold}1)`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    let y = 240;
    for (let x = 28; x <= w - 28; x += 24) {
      y = Math.max(110, Math.min(270, y - rand() * 22 + 6));
      if (x === 28) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.lineTo(w - 28, 280);
    ctx.lineTo(28, 280);
    ctx.fillStyle = `${gold}0.12)`;
    ctx.fill();
  } else if (type === 1) {
    // bars
    const n = 9;
    const bw = (w - 56) / n;
    for (let i = 0; i < n; i += 1) {
      const bh = 40 + rand() * 150;
      ctx.fillStyle = i === n - 2 ? `${gold}0.95)` : `${white}0.22)`;
      ctx.beginPath();
      ctx.roundRect(28 + i * bw + 6, 280 - bh, bw - 12, bh, 6);
      ctx.fill();
    }
  } else {
    // process nodes
    const pts = [];
    for (let i = 0; i < 5; i += 1) pts.push([60 + i * 98, 150 + Math.sin(i * 1.7 + variant) * 50]);
    ctx.strokeStyle = `${gold}0.7)`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach(([x, py], i) => (i ? ctx.lineTo(x, py) : ctx.moveTo(x, py)));
    ctx.stroke();
    pts.forEach(([x, py], i) => {
      ctx.fillStyle = i < 3 ? `${gold}1)` : `${white}0.4)`;
      ctx.beginPath();
      ctx.arc(x, py, i < 3 ? 11 : 8, 0, Math.PI * 2);
      ctx.fill();
    });
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = `${white}${0.12 + i * 0.05})`;
      ctx.beginPath();
      ctx.roundRect(28, 236 + i * 14, (w - 56) * (0.4 + rand() * 0.6), 6, 3);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
