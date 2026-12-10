import { SERVICES as C } from '../content/siteContent';
import { scrollToTarget } from '../utils/scroll';

export default function ServicesSection() {
  return (
    <section className="section solutions" id="services">
      <div className="section__inner">
        <p className="eyebrow" data-reveal>
          {C.eyebrow}
        </p>
        <h2 className="section__title" data-reveal>
          {C.title}
        </h2>
        <div className="about__grid about__grid--top" data-reveal>
          <p className="section__lead">{C.lead}</p>
          <div className="about__copy">
            <p>{C.body}</p>
            <p className="gold-soft">{C.trustTitle}</p>
            {C.trustBody.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>

        <h3 className="subhead" data-reveal>
          {C.pathwaysTitle}
        </h3>
        <div className="solutions__list">
          {C.pathways.map((s, i) => (
            <article key={s.name} className="solution solution--3" data-reveal>
              <div className="solution__head">
                <span className="solution__num">0{i + 1}</span>
                <h3 className="solution__title">{s.name}</h3>
              </div>
              <p className="solution__text">{s.text}</p>
              <div className="solution__side">
                <p className="solution__best">
                  <span>Best for:</span> {s.bestFor}
                </p>
                {s.cta && (
                  <a
                    href={`#${s.target}`}
                    className="link-arrow"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToTarget(s.target);
                    }}
                  >
                    {s.cta} →
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="who" data-reveal>
          <div>
            <p className="eyebrow">Deliverables</p>
            <h3 className="why__title">{C.deliverTitle}</h3>
          </div>
          <ul className="ticks">
            {C.deliver.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
