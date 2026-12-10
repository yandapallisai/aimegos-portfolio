import { ABOUT as C } from '../content/siteContent';

export default function AboutSection() {
  return (
    <section className="section about" id="about">
      <div className="section__inner">
        <p className="eyebrow" data-reveal>
          {C.eyebrow}
        </p>
        <div className="about__grid">
          <h2 className="section__title" data-reveal>
            {C.title}
          </h2>
          <div className="about__copy" data-reveal>
            <p>{C.body}</p>
          </div>
        </div>

        <div className="who" data-reveal>
          <div>
            <p className="eyebrow">Our Name</p>
            <h3 className="why__title">{C.nameTitle}</h3>
          </div>
          <div className="about__copy">
            {C.name.map((n) => (
              <p key={n}>{n}</p>
            ))}
          </div>
        </div>

        <div className="who" data-reveal>
          <div>
            <p className="eyebrow">{C.believeTitle}</p>
          </div>
          <ul className="believe">
            {C.believe.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>

        <div className="who" data-reveal>
          <div>
            <p className="eyebrow">What We Do</p>
            <h3 className="why__title">{C.doTitle}</h3>
          </div>
          <ul className="ticks">
            {C.do.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>

        <p className="eyebrow about__methods-eyebrow" data-reveal>
          Our Methodologies
        </p>
        <h3 className="subhead" data-reveal>
          {C.methodsTitle}
        </h3>
        <ol className="principles principles--4">
          {C.methods.map((m, i) => (
            <li key={m.name} className="principle" data-reveal>
              <span className="principle__num">0{i + 1}</span>
              <h3>{m.name}</h3>
              <p>{m.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
