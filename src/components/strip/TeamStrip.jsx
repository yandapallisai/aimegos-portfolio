import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { assembleTitle } from '../fx/particleTitle';

// Team as a curved, endless strip of real photos (CSS 3D, so the images need no CORS).
// Side cards turn in toward the viewer with blur and colour fringing; the strip squeezes
// while moving and snaps to the centre. Clicking the centre card zooms the photo out into
// a profile panel: gold particles burst from the photo and assemble the person's details.

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Profile({ m, from, onClose }) {
  const panel = useRef();
  const photo = useRef();
  const closeBtn = useRef();

  useLayoutEffect(() => {
    const reduced = reducedMotion();
    const el = panel.current;
    const img = photo.current;
    const cleanups = [];
    // Hidden until their particles arrive.
    const textNodes = el.querySelectorAll('[data-particles]');
    if (!reduced) textNodes.forEach((node) => (node.style.opacity = '0'));
    // gsap.context so a cleanup (e.g. React's dev double-run) restores every style.
    const ctx = gsap.context(() => {}, el);
    const tl = gsap.timeline();
    ctx.add(() => tl);
    tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' });

    // Zoom: the photo flies from its card in the strip to its place in the panel.
    if (from && !reduced) {
      const to = img.getBoundingClientRect();
      tl.from(
        img,
        {
          x: from.left + from.width / 2 - (to.left + to.width / 2),
          y: from.top + from.height / 2 - (to.top + to.height / 2),
          scaleX: from.width / to.width,
          scaleY: from.height / to.height,
          duration: 0.9,
          ease: 'expo.inOut',
        },
        0
      );
    }
    tl.from(el.querySelectorAll('[data-pin]'), { autoAlpha: 0, y: 18, stagger: 0.07, duration: 0.6, ease: 'power3.out' }, 0.95);

    // Then the details form out of particles bursting from the photo.
    const go = setTimeout(() => {
      const origin = img.getBoundingClientRect();
      const host = el.querySelector('.tp__card');
      textNodes.forEach((node, i) => {
        cleanups.push(assembleTitle(node, host, { reduced, origin, delay: i * 0.18, cap: 4200 }));
      });
    }, reduced ? 0 : 700);

    closeBtn.current?.focus({ preventScroll: true });
    const key = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(go);
      tl.revert();
      ctx.revert();
      textNodes.forEach((node) => (node.style.opacity = ''));
      cleanups.forEach((fn) => fn());
      window.removeEventListener('keydown', key);
      document.body.style.overflow = prevOverflow;
    };
  }, [from, onClose]);

  return createPortal(
    <div className="tp" ref={panel} role="dialog" aria-modal="true" aria-label={m.name} onClick={onClose}>
      <div className="tp__card" onClick={(e) => e.stopPropagation()}>
        <button ref={closeBtn} type="button" className="tp__close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div className="tp__photo" ref={photo}>
          <img src={m.img} alt={`${m.name}, ${m.role}`} referrerPolicy="no-referrer" />
          <span className="tp__country">{m.country}</span>
        </div>
        <div className="tp__body">
          <p className="eyebrow" data-pin>
            Meet the team
          </p>
          <h3 className="tp__name" data-particles>
            {m.name}
          </h3>
          {m.tagline && (
            <p className="tp__tagline" data-particles>
              {m.tagline}
            </p>
          )}
          <p className="tp__role" data-pin>
            {m.role}
          </p>
          {m.bio && (
            <p className="tp__bio" data-particles>
              {m.bio}
            </p>
          )}
          {m.expertise && (
            <ul className="tp__list">
              {m.expertise.map((x) => (
                <li key={x} data-pin>
                  {x}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function TeamStrip({ items }) {
  const stage = useRef();
  const cards = useRef([]);
  const m = useRef({ pos: 0, target: 0, vel: 0 });
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(null); // { index, from }
  const n = items.length;
  const wrapRel = (r) => r - n * Math.round(r / n);
  const idx = (v) => ((Math.round(v) % n) + n) % n;

  // Render loop: place every card on the curve.
  useEffect(() => {
    const el = stage.current;
    let raf = 0;
    let visible = false;
    let last = -1;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(el);

    function tick() {
      raf = 0;
      const s = m.current;
      const prev = s.pos;
      s.pos += (s.target - s.pos) * 0.1;
      s.vel += (s.pos - prev - s.vel) * 0.25;
      const cw = cards.current[0]?.offsetWidth || 280;
      const gap = cw * 0.12;
      const squeeze = 1 - Math.min(Math.abs(s.vel) * 2.2, 0.22);
      cards.current.forEach((card, i) => {
        if (!card) return;
        const r = wrapRel(i - s.pos);
        const a = Math.abs(r);
        const x = r * (cw + gap) * (1 + a * 0.04);
        const rot = -Math.max(-2, Math.min(2, r)) * 24; // edges turn in: a concave lens
        const z = Math.min(a, 2.5) ** 2 * 34;
        const blur = Math.max(0, a - 0.35) * 1.6;
        const fringe = Math.min(a, 2) * 2.2;
        card.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${rot}deg) scaleY(${(1 + Math.min(a, 2) * 0.05) * (a < 1 ? squeeze : 1)})`;
        card.style.filter = `blur(${blur.toFixed(2)}px) brightness(${(1 - Math.min(a, 2) * 0.22).toFixed(2)}) drop-shadow(${fringe}px 0 0 rgba(255,60,40,.35)) drop-shadow(${-fringe}px 0 0 rgba(40,140,255,.35))`;
        card.style.zIndex = String(100 - Math.round(a * 10));
        card.style.opacity = a > n / 2 - 0.5 ? '0' : '1';
        card.setAttribute('aria-hidden', a > 0.5 ? 'true' : 'false');
        card.tabIndex = a < 0.5 ? 0 : -1;
      });
      const now = idx(s.pos);
      if (now !== last) {
        last = now;
        setActive(now);
      }
      if (visible) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  // Drag, flick, sideways wheel, arrow keys.
  useEffect(() => {
    const el = stage.current;
    const s = m.current;
    let drag = null;
    let timer = 0;
    const per = () => (cards.current[0]?.offsetWidth || 280) * 1.12;
    const down = (e) => {
      drag = { x: e.clientX, t: s.target, lx: e.clientX, lt: performance.now(), v: 0, moved: 0 };
    };
    const move = (e) => {
      if (!drag) return;
      const now = performance.now();
      drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt);
      drag.lx = e.clientX;
      drag.lt = now;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x));
      s.target = drag.t - (e.clientX - drag.x) / per();
    };
    const up = () => {
      if (!drag) return;
      if (drag.moved > 6) {
        el.dataset.dragged = '1';
        setTimeout(() => delete el.dataset.dragged, 0);
      }
      s.target = Math.round(s.target - (drag.v * 160) / per());
      drag = null;
    };
    const wheel = (e) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx) return;
      e.preventDefault();
      s.target += dx / 300;
      clearTimeout(timer);
      timer = setTimeout(() => (s.target = Math.round(s.target)), 140);
    };
    const key = (e) => {
      if (e.key === 'ArrowRight') s.target = Math.round(s.target) + 1;
      else if (e.key === 'ArrowLeft') s.target = Math.round(s.target) - 1;
      else return;
      e.preventDefault();
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('keydown', key);
    };
  }, []);

  const click = (i) => {
    if (stage.current.dataset.dragged) return;
    const s = m.current;
    const r = wrapRel(i - s.pos);
    if (Math.abs(r) < 0.5) {
      setOpen({ index: i, from: cards.current[i].querySelector('img').getBoundingClientRect() });
    } else {
      s.target = Math.round(s.pos + r);
    }
  };

  const cur = items[active];
  const close = useRef(() => setOpen(null)).current;

  return (
    <div className="team-strip" data-reveal>
      <div className="team-strip__stage" ref={stage} tabIndex={0} aria-label="Team. Arrow keys to browse, Enter to open a profile">
        <div className="team-strip__track">
          {items.map((p, i) => (
            <button
              key={p.name}
              type="button"
              ref={(el) => (cards.current[i] = el)}
              className="team-strip__card"
              onClick={() => click(i)}
              aria-label={`${p.name}: open profile`}
            >
              <img src={p.img} alt="" draggable="false" referrerPolicy="no-referrer" />
              <span className="team-strip__country">{p.country}</span>
            </button>
          ))}
        </div>
        <span className="lens__frame team-strip__frame" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <button type="button" className="lens__arrow lens__arrow--prev" aria-label="Previous" onClick={() => (m.current.target = Math.round(m.current.target) - 1)}>
          ←
        </button>
        <button type="button" className="lens__arrow lens__arrow--next" aria-label="Next" onClick={() => (m.current.target = Math.round(m.current.target) + 1)}>
          →
        </button>
      </div>
      <div className="lens__caption" key={active} aria-live="polite">
        <p className="lens__count">
          {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </p>
        <p className="lens__title">{cur.name}</p>
        <p className="lens__sub">{cur.role}</p>
        <button type="button" className="link-arrow team-strip__open" onClick={() => click(active)}>
          View profile →
        </button>
      </div>
      {open && <Profile m={items[open.index]} from={open.from} onClose={close} />}
    </div>
  );
}
