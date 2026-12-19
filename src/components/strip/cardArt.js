// Card artwork for the lens strip, drawn on a canvas in the site palette.
// (The old site's images can't be used as WebGL textures: no CORS headers.)

const BLACK = '#07080b';
const CHARCOAL = '#15171d';
const GOLD = '#e8b85c';
const GOLD_SOFT = '#f3d49a';
const GOLD_DEEP = '#9c7330';
const IVORY = '#f4f0e8';

export const CARD_W = 960;
export const CARD_H = 600;

// Small seeded random so each card always draws the same.
function rng(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const MOTIFS = {
  // Concentric orbits around a core: connection, trust.
  orbits(ctx, r, w, h) {
    const cx = w * (0.62 + r() * 0.2);
    const cy = h * (0.35 + r() * 0.2);
    for (let i = 1; i < 9; i++) {
      ctx.strokeStyle = `rgba(232,184,92,${0.5 - i * 0.045})`;
      ctx.lineWidth = i === 3 ? 2.2 : 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, i * 46, i * 30, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      const a = r() * Math.PI * 2;
      ctx.fillStyle = i % 3 ? GOLD : IVORY;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * i * 46, cy + Math.sin(a) * i * 30, 3 + r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70);
    g.addColorStop(0, GOLD_SOFT);
    g.addColorStop(0.35, GOLD);
    g.addColorStop(1, 'rgba(232,184,92,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
    ctx.fill();
  },
  // Flowing lines: leadership, direction.
  flow(ctx, r, w, h) {
    for (let i = 0; i < 26; i++) {
      const y0 = h * 0.05 + i * 14 + r() * 10;
      ctx.strokeStyle = `rgba(232,184,92,${0.12 + (i % 5 === 0 ? 0.5 : r() * 0.25)})`;
      ctx.lineWidth = i % 5 === 0 ? 2 : 1;
      ctx.beginPath();
      for (let x = w * 0.3; x <= w + 10; x += 12) {
        const y = y0 + Math.sin(x * 0.008 + i * 0.4) * 40 + Math.sin(x * 0.02 + i) * 8;
        if (x === w * 0.3) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  },
  // Dot field rising into bars: process, building.
  bars(ctx, r, w, h) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const x = w * 0.42 + i * ((w * 0.52) / n);
      const bh = 40 + Math.pow(i / n, 1.4) * h * 0.5 + r() * 30;
      for (let y = 0; y < bh; y += 12) {
        ctx.fillStyle = y + 12 >= bh ? GOLD_SOFT : `rgba(232,184,92,${0.25 + (y / bh) * 0.55})`;
        ctx.fillRect(x, h * 0.62 - y, 14, 8);
      }
    }
  },
  // Sound wave rings: podcast, conversation.
  wave(ctx, r, w, h) {
    const cy = h * 0.36;
    for (let i = 0; i < 64; i++) {
      const x = w * 0.36 + i * 9;
      const a = Math.abs(Math.sin(i * 0.35) * Math.sin(i * 0.11 + r())) * 120 + 6;
      ctx.fillStyle = i % 7 === 0 ? IVORY : GOLD;
      ctx.globalAlpha = 0.35 + (a / 126) * 0.65;
      ctx.fillRect(x, cy - a / 2, 4, a);
    }
    ctx.globalAlpha = 1;
  },
  // Constellation network: collective intelligence.
  network(ctx, r, w, h) {
    const pts = Array.from({ length: 22 }, () => [w * (0.35 + r() * 0.62), h * (0.06 + r() * 0.56)]);
    ctx.strokeStyle = 'rgba(232,184,92,0.28)';
    ctx.lineWidth = 1;
    pts.forEach((p, i) =>
      pts.slice(i + 1).forEach((q) => {
        if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 150) {
          ctx.beginPath();
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(q[0], q[1]);
          ctx.stroke();
        }
      })
    );
    pts.forEach((p, i) => {
      ctx.fillStyle = i % 4 ? GOLD : IVORY;
      ctx.beginPath();
      ctx.arc(p[0], p[1], 2.5 + r() * 4, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  // Mountain ridges and a sun: retreat.
  ridge(ctx, r, w, h) {
    const g = ctx.createRadialGradient(w * 0.72, h * 0.3, 0, w * 0.72, h * 0.3, 110);
    g.addColorStop(0, 'rgba(243,212,154,0.95)');
    g.addColorStop(1, 'rgba(232,184,92,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let L = 0; L < 4; L++) {
      ctx.fillStyle = ['#2a2116', '#1f1a13', '#17140f', '#0f0d0a'][L];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 16) {
        ctx.lineTo(x, h * (0.38 + L * 0.08) + Math.sin(x * 0.006 + L * 2 + r()) * 34 + Math.sin(x * 0.017 + L) * 12);
      }
      ctx.lineTo(w, h);
      ctx.fill();
      ctx.strokeStyle = `rgba(232,184,92,${0.5 - L * 0.1})`;
      ctx.stroke();
    }
  },
  // Scanning rings: diagnostic.
  scan(ctx, r, w, h) {
    const cx = w * 0.7;
    const cy = h * 0.34;
    for (let i = 1; i < 6; i++) {
      ctx.strokeStyle = `rgba(232,184,92,${0.15 + i * 0.06})`;
      ctx.setLineDash(i % 2 ? [6, 8] : []);
      ctx.beginPath();
      ctx.arc(cx, cy, i * 34, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    const g = ctx.createLinearGradient(cx, cy, cx + 180, cy - 80);
    g.addColorStop(0, 'rgba(243,212,154,0.8)');
    g.addColorStop(1, 'rgba(232,184,92,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 175, -0.9, -0.35);
    ctx.fill();
  },
};

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  });
  if (line) lines.push(line);
  return lines;
}

// item: { title, kicker, meta, motif }
export function drawCard(item, index) {
  const c = document.createElement('canvas');
  c.width = CARD_W;
  c.height = CARD_H;
  const ctx = c.getContext('2d');
  const r = rng(item.title);
  const w = CARD_W;
  const h = CARD_H;

  // Base: charcoal with a warm glow in one corner.
  ctx.fillStyle = CHARCOAL;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.8, h * 0.2, 0, w * 0.8, h * 0.2, w * 0.7);
  glow.addColorStop(0, 'rgba(156,115,48,0.45)');
  glow.addColorStop(1, 'rgba(7,8,11,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  (MOTIFS[item.motif] || MOTIFS.network)(ctx, r, w, h);

  // Text sits on a dark fade at the bottom.
  const fade = ctx.createLinearGradient(0, h * 0.4, 0, h);
  fade.addColorStop(0, 'rgba(7,8,11,0)');
  fade.addColorStop(0.55, 'rgba(7,8,11,0.85)');
  fade.addColorStop(1, BLACK);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = GOLD;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(`${String(index + 1).padStart(2, '0')}  —  ${(item.kicker || '').toUpperCase()}`, 52, 66);

  ctx.fillStyle = IVORY;
  ctx.font = '400 58px "Space Grotesk", sans-serif';
  const lines = wrap(ctx, item.title, w - 120).slice(0, 3);
  lines.forEach((l, i) => ctx.fillText(l, 52, h - 64 - (lines.length - 1 - i) * 66 - (item.meta ? 44 : 0)));

  if (item.meta) {
    ctx.fillStyle = 'rgba(244,240,232,0.6)';
    ctx.font = '400 22px "JetBrains Mono", monospace';
    ctx.fillText(item.meta.toUpperCase(), 52, h - 52);
  }

  // Thin gold frame.
  ctx.strokeStyle = 'rgba(232,184,92,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);
  ctx.fillStyle = GOLD_DEEP;
  ctx.fillRect(52, 86, 60, 2);
  return c;
}
