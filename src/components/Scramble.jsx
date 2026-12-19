import { useEffect, useRef } from 'react';

// Letter scramble: on hover / focus / tap of the surrounding link, the letters jumble
// through random glyphs for a moment and then lock back into place from left to right.
// Pass `play` (any changing value) to run it from outside, e.g. when a menu opens.
//
// The real text stays in the DOM (transparent, it also keeps the width steady), and the
// jumbled copy is laid over it and hidden from screen readers.

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>?';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (ch) => (ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch);

export default function Scramble({ text, play, delay = 0, duration = 650 }) {
  const live = useRef();
  const run = useRef(() => {});

  useEffect(() => {
    const el = live.current;
    if (!el) return undefined;
    let raf = 0;
    let timer = 0;
    let lastSwap = 0;
    let shown = '';

    const start = (wait = 0) => {
      if (reduced()) return;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      timer = setTimeout(() => {
        const t0 = performance.now();
        const chars = [...text];
        // Each letter settles at its own time, left to right with a little jitter.
        const settle = chars.map((_, i) => duration * (0.25 + (i / Math.max(1, chars.length - 1)) * 0.6) + Math.random() * 60);
        const frame = (now) => {
          const t = now - t0;
          // Swap glyphs every ~45ms so it reads as a jumble, not noise.
          if (now - lastSwap > 45) {
            lastSwap = now;
            shown = chars
              .map((ch, i) => {
                if (ch === ' ' || t >= settle[i]) return esc(ch);
                return `<i>${esc(GLYPHS[(Math.random() * GLYPHS.length) | 0])}</i>`;
              })
              .join('');
            el.innerHTML = shown;
          }
          if (t < duration + 80) raf = requestAnimationFrame(frame);
          else el.textContent = text;
        };
        raf = requestAnimationFrame(frame);
      }, wait);
    };
    run.current = start;

    // Hover (mouse), keyboard focus, and touch (phones have no hover).
    const host = el.closest('a, button') || el.parentElement;
    const onEnter = (e) => {
      if (e.pointerType === 'touch') return; // handled by pointerdown
      start();
    };
    const onDown = (e) => e.pointerType === 'touch' && start();
    const onFocus = () => host.matches(':focus-visible') && start();
    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointerdown', onDown);
    host.addEventListener('focus', onFocus);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('focus', onFocus);
      el.textContent = text;
    };
  }, [text, duration]);

  // External trigger (e.g. the mobile menu opening).
  useEffect(() => {
    if (play) run.current(delay);
  }, [play, delay]);

  return (
    <span className="scramble">
      <span className="scramble__text">{text}</span>
      <span className="scramble__live" ref={live} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
