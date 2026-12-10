import { WHAT_WE_DO as C } from '../content/siteContent';

export default function WhatWeDoSection() {
  return (
    <section className="section what" id="what-we-do">
      <div className="section__inner">
        <p className="eyebrow" data-reveal>
          {C.eyebrow}
        </p>
        <div className="about__grid">
          <h2 className="section__title" data-reveal>
            {C.title}. <span className="gold">{C.lead}</span>
          </h2>
          <div className="about__copy" data-reveal>
            <p>{C.body}</p>
          </div>
        </div>
        <ol className="principles principles--4">
          {C.pillars.map((p, i) => (
            <li key={p.title} className="principle" data-reveal>
              <span className="principle__num">0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>

        <div className="who" data-reveal>
          <div>
            <p className="eyebrow">Who it’s for</p>
            <h3 className="why__title">{C.whoTitle}</h3>
            <p className="who__body">{C.whoBody}</p>
          </div>
          <ul className="ticks">
            {C.who.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
