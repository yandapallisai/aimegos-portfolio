const STEPS = [
  { title: 'Discover', text: 'Understand your goals, people and processes. Find where complexity costs the most.' },
  { title: 'Design', text: 'Shape human-centred AI solutions and workflows with your team, not around them.' },
  { title: 'Implement', text: 'Build, integrate and launch — carefully, measurably, with adoption in mind.' },
  { title: 'Evolve', text: 'Learn from real use, refine continuously and scale what works.' },
];

const REASONS = [
  ['People at the centre', 'AI that amplifies your team’s strengths instead of replacing their judgement.'],
  ['Business outcomes first', 'Every engagement starts from a real problem and a clear definition of success.'],
  ['End-to-end partner', 'From strategy to implementation to enablement — one connected journey.'],
  ['Trust by design', 'Transparent, secure and responsible practices built in from day one.'],
];

export default function ServicesSection() {
  return (
    <section className="section services" id="services">
      <div className="section__inner">
        <p className="eyebrow" data-reveal>
          Services · How we work
        </p>
        <h2 className="section__title" data-reveal>
          From first spark to <span className="gold">connected system.</span>
        </h2>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="step" data-reveal>
              <span className="step__line" />
              <span className="step__num">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="why">
          <div className="why__intro" data-reveal>
            <p className="eyebrow">Why AiMegos</p>
            <h3 className="why__title">
              Technology moves business forward.
              <br />
              <span className="gold">People give it purpose.</span>
            </h3>
          </div>
          <dl className="why__list">
            {REASONS.map(([t, d]) => (
              <div key={t} className="why__item" data-reveal>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
