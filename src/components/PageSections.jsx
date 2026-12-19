import { lazy, Suspense } from 'react';
import Link from './Link';

const LensStrip = lazy(() => import('./strip/LensStrip'));
const TeamStrip = lazy(() => import('./strip/TeamStrip'));

// Renders a page's typed sections (see src/content/pages.js).

const pad = (i) => String(i + 1).padStart(2, '0');

function Head({ eyebrow, title, lead }) {
  return (
    <>
      {eyebrow && (
        <p className="eyebrow" data-reveal>
          {eyebrow}
        </p>
      )}
      {title && (
        <h2 className="section__title section__title--md" data-reveal>
          {title}
        </h2>
      )}
      {lead && (
        <p className="ps-lead" data-reveal>
          {lead}
        </p>
      )}
    </>
  );
}

function Ticks({ items, twoCol }) {
  return (
    <ul className={`ticks ${twoCol ? 'ticks--2' : ''}`}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Split({ s }) {
  return (
    <div className="about__grid about__grid--top">
      <div>
        <p className="eyebrow" data-reveal>
          {s.eyebrow}
        </p>
        <h2 className="section__title section__title--md" data-reveal>
          {s.title}
        </h2>
      </div>
      <div className="about__copy" data-reveal>
        {s.body.map((b) => (
          <p key={b}>{b}</p>
        ))}
        {s.facts && (
          <dl className="facts">
            {s.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

function Cards({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} />
      <div className={`ps-cards ps-cards--${s.cols || 3}`}>
        {s.items.map((it, i) => (
          <article key={it.title} className="ps-card" data-reveal>
            <span className="principle__num">{pad(i)}</span>
            <h3>{it.title}</h3>
            {it.kicker && <p className="ps-card__kicker">{it.kicker}</p>}
            {it.text && <p>{it.text}</p>}
            {it.list && <Ticks items={it.list} />}
            {it.to && (
              <Link to={it.to} className="link-arrow">
                {it.cta || 'Learn more'} →
              </Link>
            )}
          </article>
        ))}
      </div>
      {s.note && (
        <p className="ps-note" data-reveal>
          {s.note}
        </p>
      )}
    </>
  );
}

function Stats({ s }) {
  return (
    <dl className={`ps-stats ps-stats--${s.items.length}`} data-reveal>
      {s.items.map((it) => (
        <div key={it.value}>
          <dt>{it.value}</dt>
          <dd>{it.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function Numbered({ s }) {
  return (
    <div className="who">
      <div>
        <p className="eyebrow" data-reveal>
          {s.eyebrow}
        </p>
      </div>
      <ul className="believe" data-reveal>
        {s.items.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </div>
  );
}

function List({ s }) {
  return (
    <div className="who who--flush">
      <div data-reveal>
        <p className="eyebrow">{s.eyebrow}</p>
        <h3 className="why__title">{s.title}</h3>
        {s.body && <p className="who__body">{s.body}</p>}
      </div>
      <div data-reveal>
        <Ticks items={s.items} twoCol={s.twoCol} />
      </div>
    </div>
  );
}

function Steps({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} />
      <ol className={`steps steps--${s.items.length >= 5 ? 5 : s.items.length}`}>
        {s.items.map((st, i) => (
          <li key={st.title} className="step" data-reveal>
            <span className="step__line" />
            <span className="step__num">{pad(i)}</span>
            <h3>{st.title}</h3>
            <p>{st.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

function Table({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} />
      <div className="table-wrap" data-reveal>
        <table className="price-table">
          <thead>
            <tr>
              {s.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.rows.map((r) => (
              <tr key={r[0]}>
                <th scope="row">{r[0]}</th>
                <td className="gold">{r[1]}</td>
                <td>{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Pathways({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} />
      <div className="solutions__list">
        {s.items.map((p, i) => (
          <article key={p.name} className="solution solution--3" data-reveal>
            <div className="solution__head">
              <span className="solution__num">{pad(i)}</span>
              <h3 className="solution__title">{p.name}</h3>
            </div>
            <p className="solution__text">{p.text}</p>
            <div className="solution__side">
              <p className="solution__best">
                <span>Best for:</span> {p.bestFor}
              </p>
              <Link to={p.to || '#contact'} className="link-arrow">
                {p.to ? p.cta || 'Learn more' : 'Ask about this'} →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function Pricing({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} />
      <div className={`ps-pricing ps-pricing--${s.items.length}`}>
        {s.items.map((p) => (
          <article key={p.name} className={`ps-price ${p.featured ? 'is-featured' : ''}`} data-reveal>
            <p className="ps-price__tier">{p.tier}</p>
            <h3>{p.name}</h3>
            <p className="ps-price__value">{p.price}</p>
            <Ticks items={p.list} />
            <Link to={p.cta ? p.cta.to : '#contact'} className={`btn ${p.featured ? 'btn--gold' : 'btn--ghost'}`}>
              {p.cta ? p.cta.label : 'Ask about this'}
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}

function Team({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} lead={s.body} />
      <Suspense fallback={<div className="team-strip team-strip--loading" />}>
        <TeamStrip items={s.items} />
      </Suspense>
    </>
  );
}

function Articles({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} />
      <div className="ps-articles">
        {s.items.map((a) => (
          <a key={a.url} href={a.url} target="_blank" rel="noopener noreferrer" className="ps-article" data-reveal>
            <p className="ps-article__meta">
              <span>{a.category || 'Insight'}</span>
              <time dateTime={a.date}>
                {new Date(a.date).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}
              </time>
            </p>
            <h3>{a.title}</h3>
            <span className="link-arrow">Read on aimegos.com →</span>
          </a>
        ))}
      </div>
    </>
  );
}

function Strip({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} lead={s.lead} />
      <Suspense fallback={<div className="lens lens--loading" />}>
        <LensStrip items={s.items} filters={s.filters} />
      </Suspense>
    </>
  );
}

function Gallery({ s }) {
  return (
    <>
      <div className="about__grid about__grid--top">
        <div>
          <p className="eyebrow" data-reveal>
            {s.eyebrow}
          </p>
          <h2 className="section__title section__title--md" data-reveal>
            {s.title}
          </h2>
        </div>
        <div className="about__copy" data-reveal>
          {s.body.map((b) => (
            <p key={b}>{b}</p>
          ))}
          {s.list && <Ticks items={s.list} />}
        </div>
      </div>
      <div className="ps-gallery">
        {s.images.map((im) => (
          <img key={im.src} src={im.src} alt={im.alt} loading="lazy" referrerPolicy="no-referrer" data-reveal />
        ))}
      </div>
    </>
  );
}

function Duo({ s }) {
  return (
    <div className="ps-duo">
      {s.items.map((d) => (
        <article key={d.title} className="ps-card ps-card--tall" data-reveal>
          <p className="eyebrow">{d.eyebrow}</p>
          <h3 className="why__title">{d.title}</h3>
          {d.body.map((b) => (
            <p key={b}>{b}</p>
          ))}
          <Ticks items={d.list} />
          <p className="ps-card__after">{d.after}</p>
        </article>
      ))}
    </div>
  );
}

function Host({ s }) {
  return (
    <div className="ps-host">
      <figure className="ps-host__photo" data-reveal>
        <img src={s.img} alt={`${s.name}, retreat host`} loading="lazy" referrerPolicy="no-referrer" />
        <figcaption>
          <strong>{s.name}</strong>
          <span>{s.role}</span>
        </figcaption>
      </figure>
      <div data-reveal>
        <p className="eyebrow">{s.eyebrow}</p>
        <h2 className="section__title section__title--md">{s.title}</h2>
        <div className="about__copy">
          {s.body.map((b) => (
            <p key={b}>{b}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

function Quotes({ s }) {
  return (
    <>
      <Head eyebrow={s.eyebrow} title={s.title} />
      <div className="ps-cards ps-cards--3">
        {s.items.map((q) => (
          <blockquote key={q.name} className="ps-quote" data-reveal>
            <p>“{q.quote}”</p>
            <footer>
              <strong>{q.name}</strong>
              <span>{q.role}</span>
            </footer>
          </blockquote>
        ))}
      </div>
      {s.note && (
        <p className="ps-note" data-reveal>
          {s.note}
        </p>
      )}
    </>
  );
}

function Faq({ s }) {
  return (
    <div className="faq__grid">
      <div data-reveal>
        <p className="eyebrow">{s.eyebrow}</p>
        <h2 className="section__title section__title--md">{s.title}</h2>
      </div>
      <div className="faq__list">
        {s.items.map((f, i) => (
          <details key={f.q} className="faq__item" open={i === 0} data-reveal>
            <summary>
              <span>{f.q}</span>
              <span className="faq__icon" aria-hidden="true" />
            </summary>
            <p>{f.a}</p>
            {f.list && <Ticks items={f.list} />}
          </details>
        ))}
      </div>
    </div>
  );
}

function Cta({ s }) {
  return (
    <div className="diag__cta ps-cta" data-reveal>
      <div>
        <p className="eyebrow">{s.eyebrow}</p>
        <p className="why__title">{s.title}</p>
        {s.body && <p className="diag__p">{s.body}</p>}
      </div>
      <Link to={s.button.to} className="btn btn--gold">
        {s.button.label}
      </Link>
    </div>
  );
}

const RENDER = {
  split: Split,
  cards: Cards,
  stats: Stats,
  numbered: Numbered,
  list: List,
  steps: Steps,
  table: Table,
  pathways: Pathways,
  pricing: Pricing,
  team: Team,
  articles: Articles,
  strip: Strip,
  gallery: Gallery,
  duo: Duo,
  host: Host,
  quotes: Quotes,
  faq: Faq,
  cta: Cta,
};

export default function PageSections({ sections }) {
  return sections.map((s, i) => {
    const C = RENDER[s.type];
    if (!C) return null;
    return (
      <section key={i} id={s.id} className={`section ps ps--${s.type}`}>
        <div className="section__inner">
          <C s={s} />
        </div>
      </section>
    );
  });
}
