import { useEffect, useState } from 'react';
import DOCS from '../content/legal.json';
import ContactSection from './ContactSection';
import Link from './Link';
import Logo from './Logo';

// Turn the email and web addresses inside policy text into links.
const ADDRESS = /([\w.]+@aimegos\.com|aimegos\.com\/[\w-]+)/g;
function Rich({ text }) {
  return text.split(ADDRESS).map((part, i) => {
    if (i % 2 === 0) return part;
    return (
      <a key={i} href={part.includes('@') ? `mailto:${part}` : `https://${part}/`} target={part.includes('@') ? undefined : '_blank'} rel="noopener noreferrer">
        {part}
      </a>
    );
  });
}

function Block({ b }) {
  if (b.list) {
    return (
      <ul className={b.marked ? 'legal__marked' : 'ticks'}>
        {b.list.map((t) => (
          <li key={t}>
            <Rich text={t} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p>
      <Rich text={b.p} />
    </p>
  );
}

// Privacy Policy and Cookie Policy: a quiet reading page with a contents list.
export default function LegalPage({ path }) {
  const doc = DOCS[path];
  const [current, setCurrent] = useState(0);

  // Highlight the section being read.
  useEffect(() => {
    const onScroll = () => {
      let at = 0;
      doc.sections.forEach((_, i) => {
        const el = document.getElementById(`section-${i + 1}`);
        if (el && el.getBoundingClientRect().top < 200) at = i;
      });
      setCurrent(at);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [doc]);

  return (
    <main className="subpage legal">
      <header className="legal__hero" id="top">
        <div className="legal__mark" aria-hidden="true">
          <Logo size={420} withWord={false} />
        </div>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>{doc.title}</span>
        </nav>
        <h1 className="page-hero__title">{doc.title}</h1>
        <p className="legal__updated">{doc.updated}</p>
      </header>

      <div className="legal__grid">
        <nav className="legal__toc" aria-label="On this page">
          <p>On this page</p>
          <ol>
            {doc.sections.map((s, i) => (
              <li key={s.title}>
                <a
                  href={`#section-${i + 1}`}
                  aria-current={i === current ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    // Stops below the fixed navbar (scroll-margin-top in the CSS).
                    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    document.getElementById(`section-${i + 1}`).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
                  }}
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="legal__body">
          {doc.intro.map((b, i) => (
            <Block key={i} b={b} />
          ))}
          {doc.sections.map((s, i) => (
            <section key={s.title} id={`section-${i + 1}`}>
              <h2>{s.title}</h2>
              {s.blocks.map((b, j) => (
                <Block key={j} b={b} />
              ))}
            </section>
          ))}
        </article>
      </div>
      <ContactSection />
    </main>
  );
}
