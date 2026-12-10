import { SCENES } from '../utils/story';
import { scrollToTarget } from '../utils/scroll';
import { STORY, BRAND_SCENE } from '../content/siteContent';

// Story captions layered over the canvas. Every reveal is choreographed by the
// master GSAP timeline in ScrollController, keyed by the data attributes below.

function Words({ text }) {
  return text.split(' ').map((w, i) => (
    <span className="word" key={i}>
      <span className="word__inner">{w}</span>
    </span>
  ));
}

export default function TextSections() {
  return (
    <div className="captions">
      {STORY.map((s, i) => (
        <article key={i} className={`caption caption--${s.align}`} data-scene={i + 1}>
          <span className="caption__scrim" data-scrim aria-hidden="true" />
          <p className="eyebrow" data-kicker>
            {s.kicker}
          </p>
          <h2 className="caption__title" data-title>
            <Words text={s.title} />
          </h2>
          <p className="caption__body" data-body>
            {s.body}
          </p>
        </article>
      ))}

      <article className="caption caption--brand" data-scene="6">
        <span className="caption__scrim" data-scrim aria-hidden="true" />
        <p className="eyebrow" data-kicker>
          {BRAND_SCENE.kicker}
        </p>
        <h2 className="caption__title caption__title--sm" data-title>
          <Words text={BRAND_SCENE.title} />
        </h2>
        <div className="brand-mark" data-logo>
          <span className="brand-mark__word">AiMegos</span>
        </div>
        <p className="caption__body" data-body>
          {BRAND_SCENE.body}
        </p>
        <a
          href="#services"
          className="btn btn--gold"
          data-cta
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('services');
          }}
        >
          {BRAND_SCENE.cta}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </a>
      </article>

      <div className="hud" aria-hidden="true">
        <ol className="hud__rail">
          {SCENES.map((s) => (
            <li key={s.key} className="hud__dot" data-hud-dot>
              <span className="hud__label">{s.label}</span>
            </li>
          ))}
        </ol>
        <div className="hud__progress">
          <span data-hud-fill />
        </div>
      </div>
    </div>
  );
}
