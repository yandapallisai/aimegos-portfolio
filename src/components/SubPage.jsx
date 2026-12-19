import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroCanvas from './hero3d/HeroCanvas';
import { SCENES } from './hero3d/scenes';
import PageSections from './PageSections';
import ContactSection from './ContactSection';
import Link from './Link';
import { assembleTitle } from './fx/particleTitle';

gsap.registerPlugin(ScrollTrigger);

// About / Services pages: a 3D hero, the page's sections, then contact + footer.
// What the hero animation is showing right now, step by step.
function SceneStory({ steps, stage }) {
  if (!steps || !steps.length) return null;
  const s = steps[stage % steps.length];
  return (
    <aside className="scene-story" aria-label="What the animation shows">
      <div className="scene-story__bar">
        {steps.map((st, i) => (
          <span key={st.label} className={i === stage % steps.length ? 'is-on' : ''} />
        ))}
      </div>
      <div className="scene-story__body" key={stage}>
        <p className="scene-story__count">
          {String((stage % steps.length) + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
        </p>
        <p className="scene-story__label">{s.label}</p>
        <p className="scene-story__text">{s.text}</p>
      </div>
    </aside>
  );
}

export default function SubPage({ page, path, profile }) {
  const root = useRef();
  const [stage, setStage] = useState(0);
  const driven = Boolean(SCENES[page.scene] && SCENES[page.scene].drivesStages);

  // Scenes without their own timeline step through the story on a timer.
  useEffect(() => {
    if (driven || !page.story) return undefined;
    const id = setInterval(() => setStage((v) => (v + 1) % page.story.length), 5200);
    return () => clearInterval(id);
  }, [driven, page.story]);

  useLayoutEffect(() => {
    const reduced = profile.reducedMotion;
    const ctx = gsap.context(() => {
      // The title is assembled from particles (below), so it is left out here.
      gsap.from('[data-page-hero] > *:not(.page-hero__title)', {
        autoAlpha: 0,
        y: reduced ? 0 : 30,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.15,
      });
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: reduced ? 0 : 36,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    }, root);
    const refresh = () => ScrollTrigger.refresh();
    const t = setTimeout(refresh, 300);
    window.addEventListener('load', refresh);
    return () => {
      clearTimeout(t);
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [path, profile]);

  // Headline forms from flying gold particles; the cursor scatters them.
  const heroRef = useRef();
  useEffect(() => {
    const h = heroRef.current;
    if (!h) return undefined;
    return assembleTitle(h.querySelector('.page-hero__title'), h, { reduced: profile.reducedMotion });
  }, [path, profile]);

  const { hero } = page;
  const crumbs = path.split('/').filter(Boolean);

  return (
    <main ref={root} className="subpage">
      <section className="page-hero" id="top" ref={heroRef}>
        <HeroCanvas key={path} scene={page.scene} profile={profile} stage={stage} onStage={setStage} />
        <span className="page-hero__scrim" aria-hidden="true" />
        <div className="page-hero__inner" data-page-hero>
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            {crumbs.length > 1 && (
              <>
                <span aria-hidden="true">/</span>
                <Link to={`/${crumbs[0]}/`}>{crumbs[0] === 'about' ? 'About' : 'Services'}</Link>
              </>
            )}
          </nav>
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="page-hero__title">{hero.title}</h1>
          <p className="page-hero__body">{hero.body}</p>
          <div className="hero__actions">
            {hero.buttons.map((b) => (
              <Link key={b.label} to={b.to} className={`btn ${b.primary ? 'btn--gold' : 'btn--ghost'}`}>
                {b.label}
              </Link>
            ))}
          </div>
        </div>
        {page.storyCard !== false && <SceneStory steps={page.story} stage={stage} />}
        <div className="page-hero__cue" aria-hidden="true">
          <span className="hero__cue-line" />
        </div>
      </section>

      <div className="page-content">
        <PageSections sections={page.sections} />
        <ContactSection key={path} content={page.contact} />
      </div>
    </main>
  );
}
