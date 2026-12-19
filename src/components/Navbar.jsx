import { useEffect, useState } from 'react';
import Logo from './Logo';
import Link from './Link';
import Scramble from './Scramble';

export const NAV = [
  { to: '/', label: 'Home' },
  {
    to: '/about/',
    label: 'About',
    children: [
      { to: '/about/', label: 'About AiMegos', note: 'Our name, beliefs and team' },
      { to: '/about/hcos-framework/', label: 'HCOS Framework', note: 'Human Cognitive Operating System' },
    ],
  },
  {
    to: '/services/',
    label: 'Services',
    children: [
      { to: '/services/', label: 'All Services', note: 'Five pathways, one approach' },
      { to: '/services/ai-trust-diagnostic/', label: 'AI Trust Diagnostic', note: 'Your safest first step' },
      { to: '/services/ai-insights/', label: 'AI Insights', note: 'Thinking for human-first leaders' },
      { to: '/services/event-retreat/', label: 'Event Retreat', note: 'Ember & Edge, Byron Bay' },
      { to: '/services/learning-labs/', label: 'Learning Labs', note: 'Practical AI workshops' },
    ],
  },
  { to: '/#how-we-work', label: 'How we work' },
  { to: '/#faq', label: 'FAQ' },
];

const isActive = (item, path) =>
  item.to === '/' ? path === '/' : item.children ? path.startsWith(item.to) : false;

export default function Navbar({ path }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const content = document.getElementById('what-we-do');
      setSolid(content ? content.getBoundingClientRect().top < 80 : window.scrollY > 60);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [path]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => setOpen(false), [path]);

  const close = () => setOpen(false);
  // Every page ends with its own contact section.
  const contactTo = `${path}#contact`;

  return (
    <header className={`nav ${solid ? 'nav--solid' : ''} ${open ? 'nav--open' : ''}`}>
      <Link to="/" className="nav__brand" aria-label="AiMegos home">
        <Logo />
      </Link>
      <nav className="nav__links" aria-label="Primary">
        {NAV.map((item) =>
          item.children ? (
            <div key={item.label} className="nav__item">
              <Link to={item.to} className={`nav__link ${isActive(item, path) ? 'is-active' : ''}`} aria-haspopup="true">
                <Scramble text={item.label} />
                <svg className="nav__caret" width="9" height="9" viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M1 3.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </Link>
              <div className="nav__menu" role="menu">
                {item.children.map((c) => (
                  <Link key={c.to} to={c.to} role="menuitem" className={`nav__menu-link ${path === c.to ? 'is-active' : ''}`}>
                    <span>
                      <Scramble text={c.label} />
                    </span>
                    <small>{c.note}</small>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <Link key={item.label} to={item.to} className={`nav__link ${isActive(item, path) ? 'is-active' : ''}`}>
              <Scramble text={item.label} />
            </Link>
          )
        )}
      </nav>
      <Link to={contactTo} className="btn btn--ghost nav__cta">
        <Scramble text="Contact" />
      </Link>
      <button
        type="button"
        className="nav__toggle"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
      </button>
      <div className="nav__drawer" aria-hidden={!open}>
        {NAV.map((item, i) => (
          <div key={item.label} className="nav__drawer-group" style={{ transitionDelay: `${open ? 80 + i * 60 : 0}ms` }}>
            <Link to={item.to} onNavigate={close} tabIndex={open ? 0 : -1}>
              <small>0{i + 1}</small>
              <Scramble text={item.label} play={open} delay={180 + i * 90} duration={750} />
            </Link>
            {item.children && (
              <div className="nav__drawer-sub">
                {item.children
                  .filter((c) => c.to !== item.to)
                  .map((c, j) => (
                    <Link key={c.to} to={c.to} onNavigate={close} tabIndex={open ? 0 : -1}>
                      <Scramble text={c.label} play={open} delay={260 + i * 90 + j * 50} />
                    </Link>
                  ))}
              </div>
            )}
          </div>
        ))}
        <Link to={contactTo} onNavigate={close} className="btn btn--gold" tabIndex={open ? 0 : -1}>
          <Scramble text="Contact" play={open} delay={700} />
        </Link>
      </div>
    </header>
  );
}
