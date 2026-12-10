import { DIAGNOSTIC as C } from '../content/siteContent';
import { scrollToTarget } from '../utils/scroll';

function Block({ eyebrow, title, items }) {
  return (
    <div className="diag__block" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h3 className="diag__title">{title}</h3>
      <ul className="ticks">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

export default function DiagnosticSection() {
  return (
    <section className="section diag" id="diagnostic">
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

        <div className="diag__why" data-reveal>
          <p className="eyebrow">Why This Matters</p>
          <h3 className="why__title">{C.whyTitle}</h3>
          {C.why.map((w) => (
            <p key={w} className="diag__p">
              {w}
            </p>
          ))}
        </div>

        <div className="diag__grid">
          <Block eyebrow="Who It Is For" title={C.forTitle} items={C.forList} />
          <Block eyebrow="What We Review" title={C.reviewTitle} items={C.review} />
          <Block eyebrow="What You Receive" title={C.receiveTitle} items={C.receive} />
        </div>

        <div className="diag__invest" data-reveal>
          <p className="eyebrow">Investment</p>
          <h3 className="diag__title">{C.investmentTitle}</h3>
          <div className="table-wrap">
            <table className="price-table">
              <thead>
                <tr>
                  <th scope="col">Level</th>
                  <th scope="col">Indicative Investment</th>
                  <th scope="col">Best For</th>
                </tr>
              </thead>
              <tbody>
                {C.levels.map((l) => (
                  <tr key={l.level}>
                    <th scope="row">{l.level}</th>
                    <td className="gold">{l.price}</td>
                    <td>{l.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="diag__cta" data-reveal>
          <p className="why__title">{C.closing}</p>
          <a
            href="#contact"
            className="btn btn--gold"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('contact');
            }}
          >
            {C.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
