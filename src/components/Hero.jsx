import { HERO } from '../content/siteContent';
import { scrollToTarget } from '../utils/scroll';

// Opening frame over the dark maze reveal. Says what AiMegos does straight
// away and offers direct routes past the film; fades out as scrolling starts.
export default function Hero() {
  const go = (id) => (e) => {
    e.preventDefault();
    scrollToTarget(id);
  };
  return (
    <div className="hero" data-hero>
      <span className="hero__scrim" aria-hidden="true" />
      <p className="eyebrow hero__eyebrow" data-hero-item>
        {HERO.eyebrow}
      </p>
      <h1 className="hero__title" data-hero-item>
        {HERO.title}
      </h1>
      <p className="hero__body" data-hero-item>
        {HERO.body}
      </p>
      <div className="hero__actions" data-hero-item>
        <a href="#diagnostic" className="btn btn--gold" onClick={go('diagnostic')}>
          {HERO.primary}
        </a>
        <a href="#services" className="btn btn--ghost" onClick={go('services')}>
          {HERO.secondary}
        </a>
      </div>
      <div className="hero__cue" data-hero-item>
        <span className="hero__cue-line" />
        <span>Scroll to begin the journey</span>
      </div>
    </div>
  );
}
