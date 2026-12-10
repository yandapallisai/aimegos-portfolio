import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { story, STORY_LENGTH, sceneIndexAt } from '../utils/story';

gsap.registerPlugin(ScrollTrigger);

// The conductor. One GSAP master timeline, scrubbed by ScrollTrigger across the
// tall .story section, animates both the shared 3D story state and the DOM
// captions — so every transformation and every word stays in sync.

export default function ScrollController({ profile }) {
  useLayoutEffect(() => {
    const reduced = profile.reducedMotion;
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const ctx = gsap.context(() => {
      // ---- Intro: begin in darkness, light reveals the maze ----
      gsap.set('[data-hero-item]', { autoAlpha: 0, y: 24 });
      if (reduced) {
        story.intro = 1;
        gsap.set('[data-hero-item]', { autoAlpha: 1, y: 0 });
      } else {
        gsap.to(story, { intro: 1, duration: 4.2, ease: 'power2.inOut', delay: 0.4 });
        gsap.to('[data-hero-item]', { autoAlpha: 1, y: 0, duration: 1.4, stagger: 0.25, ease: 'power3.out', delay: 1.8 });
      }

      // Captions start hidden.
      gsap.set('[data-scene]', { autoAlpha: 0 });
      gsap.set('[data-scene] .word__inner', { yPercent: 115 });
      gsap.set('[data-scene] [data-kicker], [data-scene] [data-body], [data-cta]', {
        autoAlpha: 0,
        y: 18,
      });
      gsap.set('[data-scrim]', { autoAlpha: 0 });
      gsap.set('[data-logo]', { autoAlpha: 0, scale: 0.92, '--sweep': '-60%', letterSpacing: '0.4em' });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.story',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reduced ? true : 1.1,
        },
      });

      const showCaption = (n, at, until) => {
        const sel = `[data-scene="${n}"]`;
        tl.set(sel, { autoAlpha: 1 }, at);
        tl.to(`${sel} [data-scrim]`, { autoAlpha: 1, duration: 1.2, ease: 'power1.out' }, at - 0.4);
        tl.to(`${sel} [data-kicker]`, { autoAlpha: 1, y: 0, duration: 1.2 }, at);
        tl.to(`${sel} .word__inner`, { yPercent: 0, duration: 1.8, stagger: 0.18, ease: 'power3.out' }, at + 0.3);
        tl.to(`${sel} [data-body]`, { autoAlpha: 1, y: 0, duration: 1.4 }, at + 1.6);
        if (until != null) {
          // Animate the children: the article itself keeps its CSS centring transform.
          tl.to(`${sel} > *`, { autoAlpha: 0, y: -40, filter: 'blur(6px)', duration: 1.8, stagger: 0.08, ease: 'power2.in' }, until);
          tl.set(sel, { autoAlpha: 0 }, until + 2.2);
        }
      };

      // Master clock: the camera path reads story.t.
      tl.to(story, { t: STORY_LENGTH, duration: STORY_LENGTH, ease: 'none' }, 0);

      // Opening frame leaves as soon as the journey starts.
      tl.to('[data-hero]', { autoAlpha: 0, y: -50, filter: 'blur(8px)', duration: 2.5, ease: 'power2.in' }, 0.4);

      // SCENE 1 — complexity -> the maze dissolves into golden particles
      showCaption(1, 3, 15.5);
      tl.to(story, { dissolve: 1, duration: 7, ease: 'power1.inOut' }, 14);

      // SCENE 2 — particles converge, one spark ignites, the AI core expands
      tl.to(story, { morph: 1, duration: 6, ease: 'power2.inOut' }, 18);
      tl.to(story, { spark: 1, duration: 3, ease: 'power2.out' }, 22.5);
      tl.to(story, { coreGrow: 1, duration: 6, ease: 'power3.inOut' }, 25.5);
      tl.to(story, { rings: 1, duration: 5 }, 28.5);
      showCaption(2, 21.5, 34);

      // SCENE 3 — a human emerges, both move together, the network forms
      tl.to(story, { morph: 2, duration: 6, ease: 'power2.inOut' }, 36);
      tl.to(story, { human: 1, duration: 6 }, 36);
      tl.to(story, { approach: 1, duration: 5 }, 41.5);
      tl.to(story, { connect: 1, duration: 5 }, 45);
      tl.to(story, { neural: 1, duration: 6, ease: 'power1.inOut' }, 48);
      showCaption(3, 38.5, 53);

      // SCENE 4 — nodes become workflow panels that align and light up in sequence
      tl.to(story, { morph: 3, duration: 6, ease: 'power2.inOut' }, 55);
      tl.to(story, { workflow: 1, duration: 6 }, 55);
      tl.to(story, { align: 1, duration: 5 }, 59);
      tl.to(story, { flow: 1, duration: 9, ease: 'none' }, 63);
      showCaption(4, 59, 70.5);

      // SCENE 5 — the ecosystem forms and the camera pulls back
      tl.to(story, { morph: 4, duration: 6, ease: 'power2.inOut' }, 72);
      tl.to(story, { eco: 1, duration: 6 }, 72);
      tl.to(story, { pull: 1, duration: 10, ease: 'power1.inOut' }, 76);
      showCaption(5, 75, 85);

      // SCENE 6 — everything converges into the AiMegos brand structure
      tl.to(story, { morph: 5, duration: 6, ease: 'power2.inOut' }, 86);
      tl.to(story, { final: 1, duration: 6 }, 86);
      tl.to(story, { logo: 1, duration: 5, ease: 'power1.inOut' }, 92);
      showCaption(6, 90.5, null);
      tl.to('[data-logo]', { autoAlpha: 1, scale: 1, letterSpacing: '0.02em', duration: 3, ease: 'power3.out' }, 92);
      tl.to('[data-logo]', { '--sweep': '160%', duration: 4, ease: 'power1.inOut' }, 93);
      tl.to('[data-cta]', { autoAlpha: 1, y: 0, duration: 2 }, 96);

      // HUD: progress fill + active scene marker (direct DOM writes, no React state).
      const dots = gsap.utils.toArray('[data-hud-dot]');
      let active = -1;
      tl.to('[data-hud-fill]', { scaleY: 1, duration: STORY_LENGTH, ease: 'none' }, 0);
      tl.eventCallback('onUpdate', () => {
        const idx = sceneIndexAt(tl.time());
        if (idx !== active) {
          active = idx;
          dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
        }
      });

      // After the film: dim the canvas so supporting content reads clearly.
      gsap.to('.canvas-wrap', {
        opacity: 0.32,
        ease: 'none',
        scrollTrigger: { trigger: '.content', start: 'top bottom', end: 'top 20%', scrub: true },
      });
      gsap.to('.hud', {
        autoAlpha: 0,
        scrollTrigger: { trigger: '.content', start: 'top bottom', end: 'top 70%', scrub: true },
      });

      // Supporting sections: gentle reveals.
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: reduced ? 0 : 40,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        });
      });
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onLoad);

    return () => {
      window.removeEventListener('load', onLoad);
      ctx.revert();
    };
  }, [profile]);

  return null;
}
