// Opening frame, layered over the dark maze reveal. Fades out as the
// visitor begins to scroll (driven by the master timeline).
export default function Hero() {
  return (
    <div className="hero" data-hero>
      <p className="eyebrow hero__eyebrow" data-hero-item>
        AiMegos · Human-first AI
      </p>
      <h1 className="hero__title" data-hero-item>
        Technology moves business forward.
        <em>People give it purpose.</em>
      </h1>
      <div className="hero__cue" data-hero-item>
        <span className="hero__cue-line" />
        <span>Scroll to begin the journey</span>
      </div>
    </div>
  );
}
