import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { drawCard } from './cardArt';
import { navigate } from '../../utils/router';
import Link from '../Link';

// A curved "lens" strip of cards (WebGL). The edges of the strip bend toward the
// viewer, pick up colour fringing and blur, and the strip squeezes while it moves.
// It snaps to the centre card, framed by corner brackets with its title below.
// Filters and a strip/grid toggle sit on top.

const CW = 3.2; // card size in world units
const CH = 2.0;
const GAP = 0.3;
const STEP = CW + GAP;
const CAM_Z = 7.6;
const FOV = 30;
const HALF_H = CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const vertexShader = /* glsl */ `
  uniform float uHalf;
  uniform float uVel;
  uniform float uShown;
  varying vec2 vUv;
  varying float vD;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float d = wp.x / uHalf;
    vD = d;
    float d2 = min(d * d, 2.2);
    wp.z += 1.7 * d2;                       // edges come forward: a concave lens
    wp.y *= 1.0 + 0.2 * d2;                  // and flare taller
    float v = min(abs(uVel), 1.0);
    wp.y *= 1.0 - v * 0.3 * (1.0 - min(d2, 1.0)); // squeeze the middle while moving
    wp.y -= (1.0 - uShown) * 0.8;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uVel;
  uniform float uShown;
  uniform float uActive;
  varying vec2 vUv;
  varying float vD;
  void main() {
    float e = smoothstep(0.3, 1.15, abs(vD));
    float bias = e * 3.0 + abs(uVel) * 1.5;
    vec2 off = vec2(sign(vD) * e * e * 0.018 + uVel * 0.006, 0.0);
    float r = texture2D(uMap, vUv + off, bias).r;
    vec4 g = texture2D(uMap, vUv, bias);
    float b = texture2D(uMap, vUv - off, bias).b;
    vec3 col = vec3(r, g.g, b);
    col *= mix(0.6, 1.0, uActive) * (1.0 - 0.55 * e);
    gl_FragColor = vec4(col, uShown);
    #include <colorspace_fragment>
  }
`;

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);
  return ready;
}

function Card({ index, texture, motion, onPick }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: texture },
          uHalf: { value: 4 },
          uVel: { value: 0 },
          uShown: { value: 0 },
          uActive: { value: 0 },
        },
        vertexShader,
        fragmentShader,
        transparent: true,
      }),
    [texture]
  );
  const geo = useMemo(() => new THREE.PlaneGeometry(CW, CH, 40, 1), []);
  const ref = useRef();
  const born = useRef(performance.now());
  const { viewport } = useThree();

  useFrame(() => {
    const m = motion.current;
    let rel = index - m.pos;
    if (m.loop) rel -= m.n * Math.round(rel / m.n); // endless: wrap to the nearest copy
    const x = rel * STEP;
    ref.current.position.x = x;
    const u = mat.uniforms;
    u.uHalf.value = (viewport.width / 2) * 1.05;
    u.uVel.value = THREE.MathUtils.clamp(m.vel * 2.5, -1, 1);
    const since = (performance.now() - born.current) / 1000 - Math.abs(rel) * 0.08;
    u.uShown.value = Math.min(1, Math.max(0, since / 0.7));
    const act = Math.max(0, 1 - Math.abs(rel));
    u.uActive.value += (act - u.uActive.value) * 0.15;
  });

  return (
    <mesh
      ref={ref}
      geometry={geo}
      material={mat}
      onClick={(e) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        onPick(index);
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    />
  );
}

function Strip({ textures, motion, onPick, onActive }) {
  const last = useRef(-1);
  useFrame(() => {
    const m = motion.current;
    const prev = m.pos;
    m.pos += (m.target - m.pos) * 0.09;
    m.vel += (m.pos - prev - m.vel) * 0.25;
    const a = ((Math.round(m.pos) % m.n) + m.n) % m.n;
    if (a !== last.current) {
      last.current = a;
      onActive(a);
    }
  });
  return textures.map((t, i) => <Card key={t.uuid} index={i} texture={t} motion={motion} onPick={onPick} />);
}

const wrapIndex = (v, n) => ((Math.round(v) % n) + n) % n;

function step(m, d) {
  const t = Math.round(m.target) + d;
  m.target = m.loop ? t : Math.min(m.n - 1, Math.max(0, t));
}

function openItem(it) {
  if (it.href) window.open(it.href, '_blank', 'noopener');
  else if (it.to) navigate(it.to);
}

export default function LensStrip({ items, filters }) {
  const [filter, setFilter] = useState('All');
  const [view, setView] = useState('strip');
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [px, setPx] = useState(100); // px per world unit
  const wrap = useRef();
  const motion = useRef({ pos: 0, target: 0, vel: 0, n: 1, loop: false });
  const fonts = useFontsReady();

  const list = useMemo(
    () => (filter === 'All' ? items : items.filter((it) => it.category === filter)),
    [items, filter]
  );

  // Card art: one canvas per item, reused as a WebGL texture and as the grid image.
  const art = useMemo(() => {
    if (!fonts) return null;
    return items.map((it, i) => {
      const canvas = drawCard(it, i);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      return { tex, url: canvas.toDataURL('image/jpeg', 0.86) };
    });
  }, [items, fonts]);

  const listArt = useMemo(() => (art ? list.map((it) => art[items.indexOf(it)]) : []), [art, list, items]);
  const textures = useMemo(() => listArt.map((a) => a.tex), [listArt]);

  // Reset to the first card when the filter changes. Five or more cards loop endlessly.
  useEffect(() => {
    motion.current.n = Math.max(1, list.length);
    motion.current.loop = list.length >= 5;
  }, [list]);
  useEffect(() => {
    // Cards fade in afresh (uShown), so jump straight to the first one.
    motion.current.target = 0;
    motion.current.pos = 0;
    motion.current.vel = 0;
    setActive(0);
  }, [filter]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    const measure = () => setPx(el.clientHeight / (2 * HALF_H));
    measure();
    window.addEventListener('resize', measure);
    return () => {
      io.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [view]);

  // Drag, flick, horizontal wheel and arrow keys move the strip.
  useEffect(() => {
    const el = wrap.current;
    if (!el || view !== 'strip') return undefined;
    const m = motion.current;
    const max = () => Math.max(0, list.length - 1);
    const clamp = (v) => (m.loop ? v : Math.min(max() + 0.35, Math.max(-0.35, v)));
    let drag = null;
    let snapTimer = 0;
    const snap = () => {
      m.target = m.loop ? Math.round(m.target) : Math.min(max(), Math.max(0, Math.round(m.target)));
    };
    const perIndex = () => STEP * (el.clientHeight / (2 * HALF_H));

    const down = (e) => {
      drag = { x: e.clientX, t: m.target, lastX: e.clientX, lastT: performance.now(), v: 0 };
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      if (!drag) return;
      const now = performance.now();
      drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
      drag.lastX = e.clientX;
      drag.lastT = now;
      m.target = clamp(drag.t - (e.clientX - drag.x) / perIndex());
    };
    const up = () => {
      if (!drag) return;
      m.target -= (drag.v * 160) / perIndex(); // flick: ~160ms of momentum
      drag = null;
      snap();
    };
    const wheel = (e) => {
      // Only sideways scrolling moves the strip, so the page still scrolls normally.
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx) return;
      e.preventDefault();
      m.target = clamp(m.target + dx / 260);
      clearTimeout(snapTimer);
      snapTimer = setTimeout(snap, 140);
    };
    const key = (e) => {
      if (e.key === 'ArrowRight') step(m, 1);
      else if (e.key === 'ArrowLeft') step(m, -1);
      else if (e.key === 'Enter') openItem(list[wrapIndex(m.target, m.n)]);
      else return;
      e.preventDefault();
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('keydown', key);
    return () => {
      clearTimeout(snapTimer);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('keydown', key);
    };
  }, [list, view]);

  const go = (d) => step(motion.current, d);
  const pick = (i) => {
    const m = motion.current;
    let rel = i - m.pos;
    if (m.loop) rel -= m.n * Math.round(rel / m.n);
    if (Math.abs(rel) < 0.5) openItem(list[i]);
    else m.target = Math.round(m.pos + rel);
  };

  const cur = list[Math.min(active, list.length - 1)] || list[0];
  const tabs = filters ? ['All', ...filters] : null;

  return (
    <div className={`lens lens--${view}`} data-reveal>
      <div className="lens__bar">
        {tabs ? (
          <div className="lens__filters" role="group" aria-label="Filter">
            {tabs.map((f) => (
              <button
                key={f}
                type="button"
                className={f === filter ? 'is-on' : ''}
                aria-pressed={f === filter}
                onClick={() => setFilter(f)}
              >
                {f}
                {f !== 'All' && <sup>{items.filter((it) => it.category === f).length}</sup>}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <div className="lens__views" role="group" aria-label="View">
          <button
            type="button"
            aria-label="As a strip"
            aria-pressed={view === 'strip'}
            className={view === 'strip' ? 'is-on' : ''}
            onClick={() => setView('strip')}
          >
            <svg viewBox="0 0 22 12" aria-hidden="true">
              <path d="M1 2 Q11 5 21 2 V10 Q11 7 1 10 Z" fill="none" stroke="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="As a grid"
            aria-pressed={view === 'grid'}
            className={view === 'grid' ? 'is-on' : ''}
            onClick={() => setView('grid')}
          >
            <svg viewBox="0 0 22 12" aria-hidden="true">
              <rect x="1" y="1" width="9" height="4" fill="none" stroke="currentColor" />
              <rect x="12" y="1" width="9" height="4" fill="none" stroke="currentColor" />
              <rect x="1" y="7" width="9" height="4" fill="none" stroke="currentColor" />
              <rect x="12" y="7" width="9" height="4" fill="none" stroke="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      {view === 'strip' ? (
        <>
          <div
            ref={wrap}
            className="lens__stage"
            tabIndex={0}
            aria-label="Use the arrow keys to browse, Enter to open"
            style={{ '--cw': `${CW * px}px`, '--ch': `${CH * px}px` }}
          >
            {art && (
              <Canvas
                key={filter}
                frameloop={visible ? 'always' : 'never'}
                dpr={[1, 2]}
                gl={{ antialias: true, alpha: true }}
                camera={{ position: [0, 0, CAM_Z], fov: FOV }}
              >
                <Strip textures={textures} motion={motion} onPick={pick} onActive={setActive} />
              </Canvas>
            )}
            <span className="lens__frame" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <button type="button" className="lens__arrow lens__arrow--prev" aria-label="Previous" onClick={() => go(-1)}>
              ←
            </button>
            <button type="button" className="lens__arrow lens__arrow--next" aria-label="Next" onClick={() => go(1)}>
              →
            </button>
          </div>
          {cur && (
            <div className="lens__caption" key={`${filter}-${active}`} aria-live="polite">
              <p className="lens__count">
                {String(Math.min(active, list.length - 1) + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
              </p>
              <p className="lens__title">{cur.title}</p>
              <p className="lens__sub">{cur.meta || cur.kicker}</p>
              {cur.href ? (
                <a className="link-arrow" href={cur.href} target="_blank" rel="noopener noreferrer">
                  {cur.cta || 'Open'} →
                </a>
              ) : (
                <Link className="link-arrow" to={cur.to}>
                  {cur.cta || 'Open'} →
                </Link>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="lens__grid">
          {list.map((it, i) => {
            const a = listArt[i];
            const body = (
              <>
                <span className="lens__thumb">{a && <img src={a.url} alt="" loading="lazy" />}</span>
                <span className="lens__gtitle">{it.title}</span>
                <span className="lens__gsub">{it.meta || it.kicker}</span>
                <span className="lens__corners" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              </>
            );
            return it.href ? (
              <a key={it.title} className="lens__cell" href={it.href} target="_blank" rel="noopener noreferrer" style={{ '--i': i }}>
                {body}
              </a>
            ) : (
              <Link key={it.title} className="lens__cell" to={it.to} style={{ '--i': i }}>
                {body}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
