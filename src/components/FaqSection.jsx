import { FAQ } from '../content/siteContent';

export default function FaqSection() {
  return (
    <section className="section faq" id="faq">
      <div className="section__inner faq__grid">
        <div data-reveal>
          <p className="eyebrow">F&amp;Q</p>
          <h2 className="section__title">Questions, answered.</h2>
        </div>
        <div className="faq__list">
          {FAQ.map((f, i) => (
            <details key={f.q} className="faq__item" open={i === 0} data-reveal>
              <summary>
                <span>{f.q}</span>
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              {f.list ? (
                <ul className="ticks">
                  {f.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              ) : (
                <p>{f.a}</p>
              )}
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
