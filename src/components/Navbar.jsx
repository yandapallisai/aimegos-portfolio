import { useEffect, useState } from 'react';
import Logo from './Logo';
import { scrollToTarget } from '../utils/scroll';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const content = document.getElementById('about');
      setSolid(content ? content.getBoundingClientRect().top < 80 : false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(id);
  };

  return (
    <header className={`nav ${solid ? 'nav--solid' : ''} ${open ? 'nav--open' : ''}`}>
      <a href="#home" className="nav__brand" onClick={go('home')} aria-label="AiMegos home">
        <Logo />
      </a>
      <nav className="nav__links" aria-label="Primary">
        {LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={go(l.id)} className="nav__link">
            {l.label}
          </a>
        ))}
      </nav>
      <a href="#contact" className="btn btn--ghost nav__cta" onClick={go('contact')}>
        Get Started
      </a>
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
        {LINKS.map((l, i) => (
          <a key={l.id} href={`#${l.id}`} onClick={go(l.id)} style={{ transitionDelay: `${open ? 80 + i * 60 : 0}ms` }} tabIndex={open ? 0 : -1}>
            <small>0{i + 1}</small>
            {l.label}
          </a>
        ))}
        <a href="#contact" className="btn btn--gold" onClick={go('contact')} tabIndex={open ? 0 : -1}>
          Get Started
        </a>
      </div>
    </header>
  );
}
