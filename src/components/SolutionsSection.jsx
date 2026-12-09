const SOLUTIONS = [
  {
    tag: 'AI Solutions',
    title: 'Intelligent tools built around your business',
    text: 'Custom AI assistants, knowledge search and decision support that turn scattered information into clear answers.',
    points: ['AI assistants & copilots', 'Document & knowledge intelligence', 'Predictive insights'],
  },
  {
    tag: 'Business Automation',
    title: 'Repetitive processes become intelligent workflows',
    text: 'We map how work actually flows, then automate the repetitive steps — with people kept in control of the decisions that matter.',
    points: ['Process discovery & mapping', 'Workflow automation', 'System integration'],
  },
  {
    tag: 'AI Consulting',
    title: 'A clear, confident path to adoption',
    text: 'Strategy, readiness and enablement so leaders and teams understand where AI creates value — and how to use it well.',
    points: ['AI strategy & roadmap', 'Use-case prioritisation', 'Team enablement'],
  },
];

export default function SolutionsSection() {
  return (
    <section className="section solutions" id="solutions">
      <div className="section__inner">
        <p className="eyebrow" data-reveal>
          Solutions
        </p>
        <h2 className="section__title" data-reveal>
          Ideas become valuable when they <span className="gold">solve real problems.</span>
        </h2>
        <div className="solutions__list">
          {SOLUTIONS.map((s, i) => (
            <article key={s.tag} className="solution" data-reveal>
              <div className="solution__head">
                <span className="solution__num">0{i + 1}</span>
                <span className="solution__tag">{s.tag}</span>
              </div>
              <h3 className="solution__title">{s.title}</h3>
              <p className="solution__text">{s.text}</p>
              <ul className="solution__points">
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
