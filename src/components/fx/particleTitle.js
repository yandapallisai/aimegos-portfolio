// Particle title: the heading assembles from scattered gold particles that fly in on a
// swirling noise field, left to right. Then the real text fades in under them. Afterwards
// the cursor scatters particles out of the letters and they drift back.
//
// assembleTitle(heading, host) draws on a canvas that covers `host` (the hero section).
// Returns a cleanup function.

const GOLD = [232, 184, 92];
const IVORY = [244, 240, 232];

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// Cheap smooth swirl (sum of sines): enough to make the flight paths curl.
function swirl(x, y, t) {
  return [
    Math.sin(y * 0.011 + t * 1.3) + Math.sin((x + y) * 0.007 - t * 0.9),
    Math.cos(x * 0.012 - t * 1.1) + Math.cos((x - y) * 0.006 + t * 0.7),
  ];
}

// Draw each word of the heading where the browser laid it out, then sample the pixels.
function sampleHeading(heading, hostRect, dpr, step) {
  const rect = heading.getBoundingClientRect();
  const cs = getComputedStyle(heading);
  const off = document.createElement('canvas');
  off.width = Math.ceil(rect.width * dpr);
  off.height = Math.ceil(rect.height * dpr);
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.scale(dpr, dpr);
  ctx.fillStyle = '#fff';
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing;
  ctx.textBaseline = 'alphabetic';

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent;
    const re = /\S+/g;
    let m;
    while ((m = re.exec(text))) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      // A word can wrap mid-way only with hyphens; take each line box it occupies.
      const box = range.getBoundingClientRect();
      const mt = ctx.measureText(m[0]);
      const asc = mt.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8;
      const desc = mt.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
      const y = box.top - rect.top + (box.height - (asc + desc)) / 2 + asc;
      ctx.fillText(m[0], box.left - rect.left, y);
    }
  }

  const { data, width, height } = ctx.getImageData(0, 0, off.width, off.height);
  const pts = [];
  const s = Math.max(1, Math.round(step * dpr));
  for (let y = 0; y < height; y += s) {
    for (let x = 0; x < width; x += s) {
      if (data[(y * width + x) * 4 + 3] > 140) {
        pts.push(rect.left - hostRect.left + x / dpr, rect.top - hostRect.top + y / dpr);
      }
    }
  }
  return pts;
}

// Options: reduced (skip the effect), origin (a DOMRect the particles burst out of,
// e.g. a photo; default: anywhere in the host), delay (seconds), cap (max particles).
export function assembleTitle(heading, host, { reduced = false, origin = null, delay = 0, cap: maxCount = 0 } = {}) {
  if (reduced || !heading || !host) {
    if (heading) heading.style.opacity = '';
    return () => {};
  }

  let disposed = false;
  let raf = 0;
  const canvas = document.createElement('canvas');
  canvas.className = 'particle-title';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  heading.style.opacity = '0';

  let W = 0;
  let H = 0;
  let P = null; // Float32Array: tx, ty, x, y, vx, vy, sx, sy, delay, tone
  let count = 0;
  let start = 0;
  let revealed = false;
  const mouse = { x: -9999, y: -9999, active: 0 };
  let lastActive = 0;

  function build() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const hostRect = host.getBoundingClientRect();
    W = hostRect.width;
    H = hostRect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fs = parseFloat(getComputedStyle(heading).fontSize);
    let step = Math.max(2, fs / 26);
    let pts = sampleHeading(heading, hostRect, dpr, step);
    // Keep the count sane on big screens and slow phones.
    const cap = maxCount || (W < 700 ? 3200 : 7000);
    while (pts.length / 2 > cap) {
      step *= 1.2;
      pts = sampleHeading(heading, hostRect, dpr, step);
    }
    const prev = P;
    count = pts.length / 2;
    P = new Float32Array(count * 10);
    const minX = Math.min(...pts.filter((_, i) => i % 2 === 0));
    const maxX = Math.max(...pts.filter((_, i) => i % 2 === 0));
    for (let i = 0; i < count; i++) {
      const o = i * 10;
      const tx = pts[i * 2];
      const ty = pts[i * 2 + 1];
      P[o] = tx;
      P[o + 1] = ty;
      if (prev && revealed) {
        P[o + 2] = tx;
        P[o + 3] = ty;
      } else {
        if (origin) {
          // Burst out of the origin area (e.g. a photo).
          P[o + 6] = origin.left - hostRect.left + Math.random() * origin.width;
          P[o + 7] = origin.top - hostRect.top + Math.random() * origin.height;
        } else {
          // Start anywhere in the hero, biased to the right where the 3D scene is.
          P[o + 6] = W * (0.15 + Math.random() * 0.85);
          P[o + 7] = Math.random() * H;
        }
        P[o + 2] = P[o + 6];
        P[o + 3] = P[o + 7];
      }
      P[o + 4] = 0;
      P[o + 5] = 0;
      // Assemble left to right with a little randomness.
      P[o + 8] = ((tx - minX) / Math.max(1, maxX - minX)) * 0.55 + Math.random() * 0.25;
      P[o + 9] = Math.random();
    }
  }

  const ASSEMBLE = 1.5; // seconds per particle flight
  const SPREAD = 0.8; // extra seconds across the stagger

  function frame(now) {
    if (disposed) return;
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, W, H);
    if (t < 0) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const assembling = t < ASSEMBLE + SPREAD + 0.1;
    const fade = revealed ? Math.max(0, 1 - (t - (ASSEMBLE + SPREAD)) / 0.9) : 1;
    mouse.active += ((now - lastActive < 900 ? 1 : 0) - mouse.active) * 0.08;
    let moving = false;

    for (let i = 0; i < count; i++) {
      const o = i * 10;
      const tx = P[o];
      const ty = P[o + 1];
      let x;
      let y;
      if (assembling) {
        const k = Math.min(1, Math.max(0, (t - P[o + 8] * SPREAD) / ASSEMBLE));
        const e = easeOut(k);
        const [wx, wy] = swirl(P[o + 6], P[o + 7], t);
        const amp = (1 - e) * 90;
        x = P[o + 6] + (tx - P[o + 6]) * e + wx * amp;
        y = P[o + 7] + (ty - P[o + 7]) * e + wy * amp;
        P[o + 2] = x;
        P[o + 3] = y;
      } else {
        // Spring back home, pushed away by the cursor.
        x = P[o + 2];
        y = P[o + 3];
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const d2 = dx * dx + dy * dy;
        const R = 90;
        if (d2 < R * R && mouse.active > 0.05) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 2.4 * mouse.active;
          P[o + 4] += (dx / d) * f;
          P[o + 5] += (dy / d) * f;
        }
        P[o + 4] = (P[o + 4] + (tx - x) * 0.045) * 0.86;
        P[o + 5] = (P[o + 5] + (ty - y) * 0.045) * 0.86;
        x += P[o + 4];
        y += P[o + 5];
        P[o + 2] = x;
        P[o + 3] = y;
      }

      const disp = Math.abs(x - tx) + Math.abs(y - ty);
      if (disp > 0.6) moving = true;
      // After the reveal, only particles knocked out of place are visible.
      const a = assembling ? 0.9 : Math.max(fade, Math.min(1, disp / 14));
      if (a < 0.02) continue;
      const c = P[o + 9] > 0.75 ? IVORY : GOLD;
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a})`;
      const sz = assembling ? 1.6 : 1.4;
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }

    if (!revealed && t > ASSEMBLE + SPREAD - 0.35) {
      revealed = true;
      heading.style.transition = 'opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
      heading.style.opacity = '';
    }

    // Sleep when nothing moves; wake on pointer movement.
    if (assembling || fade > 0 || moving || mouse.active > 0.05) {
      raf = requestAnimationFrame(frame);
    } else {
      raf = 0;
    }
  }

  function wake() {
    if (!raf && !disposed) raf = requestAnimationFrame(frame);
  }

  function onMove(e) {
    const r = host.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    lastActive = performance.now();
    if (revealed) wake();
  }

  let resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (disposed) return;
      build();
      wake();
    }, 150);
  }

  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    if (disposed) return;
    build();
    start = performance.now() + delay * 1000;
    raf = requestAnimationFrame(frame);
  });

  host.addEventListener('pointermove', onMove);
  window.addEventListener('resize', onResize);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    clearTimeout(resizeTimer);
    host.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', onResize);
    canvas.remove();
    heading.style.opacity = '';
    heading.style.transition = '';
  };
}
