const PRINCIPLES = [
  {
    title: 'Human-first',
    text: 'We start with the people who do the work — their judgement, creativity and goals — and design AI around them.',
  },
  {
    title: 'Practical',
    text: 'We focus on real processes and real problems, delivering improvements teams can feel in their day-to-day work.',
  },
  {
    title: 'Responsible',
    text: 'Transparent, explainable and secure solutions that earn trust across your organisation.',
  },
];

export default function AboutSection() {
  return (
    <section className="section about" id="about">
      <div className="section__inner">
        <p className="eyebrow" data-reveal>
          About AiMegos
        </p>
        <div className="about__grid">
          <h2 className="section__title" data-reveal>
            Complexity becomes clarity. <span className="gold">People become more powerful.</span>
          </h2>
          <div className="about__copy" data-reveal>
            <p>
              AiMegos is an AI solutions and business transformation company. We connect human potential with
              intelligent technology to create a better way of working.
            </p>
            <p>
              Technology moves business forward — people give it purpose. Our role is to make AI a trusted partner
              that removes repetitive work and gives teams more time for creativity, innovation and growth.
            </p>
          </div>
        </div>
        <ol className="principles">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="principle" data-reveal>
              <span className="principle__num">0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
