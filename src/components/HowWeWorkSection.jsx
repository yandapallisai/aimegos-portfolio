import { HOW_WE_WORK as C } from '../content/siteContent';

export default function HowWeWorkSection() {
  return (
    <section className="section services" id="how-we-work">
      <div className="section__inner">
        <p className="eyebrow" data-reveal>
          {C.eyebrow}
        </p>
        <h2 className="section__title" data-reveal>
          {C.title}
        </h2>
        <ol className="steps steps--5">
          {C.steps.map((s, i) => (
            <li key={s.title} className="step" data-reveal>
              <span className="step__line" />
              <span className="step__num">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>

        <dl className="why__list why__list--wide">
          <div className="why__item" data-reveal>
            <dt>{C.projectsTitle}</dt>
            <dd>{C.projects}</dd>
          </div>
          <div className="why__item" data-reveal>
            <dt>{C.resultsTitle}</dt>
            <dd>{C.results}</dd>
          </div>
        </dl>

        <div className="diag__cta" data-reveal>
          <p className="why__title">{C.closingTitle}</p>
          <p className="diag__p">{C.closing}</p>
        </div>
      </div>
    </section>
  );
}
