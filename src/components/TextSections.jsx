import { SCENES } from '../utils/story';
import { scrollToTarget } from '../utils/scroll';

// Story captions layered over the canvas. Every reveal is choreographed by the
// master GSAP timeline in ScrollController, keyed by the data attributes below.

export const SCENE_TEXT = [
  {
    kicker: '01 — The world of complexity',
    title: 'Business is getting more complex.',
    body: 'Disconnected systems. Repetitive work. Information overload.',
    teaser: 'What if there was a smarter way?',
    align: 'left',
  },
  {
    kicker: '02 — The first spark',
    title: 'What if there was a smarter way?',
    body: 'Every transformation begins with a single idea.',
    align: 'center-low',
  },
  {
    kicker: '03 — Human × Artificial',
    title: 'Human intelligence. Artificial intelligence.',
    body: 'Working together.',
    align: 'center-high',
  },
  {
    kicker: '04 — Transformation',
    title: 'Connection creates possibilities.',
    body: 'Less repetitive work. More meaningful progress.',
    align: 'left',
  },
  {
    kicker: '05 — Possibilities',
    title: 'One connected world. Endless possibilities.',
    body: 'Technology moves business forward. People give it purpose.',
    align: 'right',
  },
];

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
      {SCENE_TEXT.map((s, i) => (
        <article key={i} className={`caption caption--${s.align}`} data-scene={i + 1}>
          <p className="eyebrow" data-kicker>
            {s.kicker}
          </p>
          <h2 className="caption__title" data-title>
            <Words text={s.title} />
          </h2>
          <p className="caption__body" data-body>
            {s.body}
          </p>
          {s.teaser && (
            <p className="caption__teaser" data-teaser>
              {s.teaser}
            </p>
          )}
        </article>
      ))}

      <article className="caption caption--brand" data-scene="6">
        <p className="eyebrow" data-kicker>
          06 — Where it all connects
        </p>
        <h2 className="caption__title caption__title--sm" data-title>
          <Words text="Where human potential meets AI." />
        </h2>
        <div className="brand-mark" data-logo>
          <span className="brand-mark__word">AiMegos</span>
        </div>
        <p className="caption__body" data-body>
          Human-first AI. Meaningful business transformation.
        </p>
        <a
          href="#solutions"
          className="btn btn--gold"
          data-cta
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('solutions');
          }}
        >
          Explore the possibilities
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
