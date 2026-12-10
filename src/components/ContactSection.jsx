import { useState } from 'react';
import Logo from './Logo';
import { scrollToTarget } from '../utils/scroll';
import { CONTACT, FOOTER, LINKS } from '../content/siteContent';

const SOCIALS = [
  { label: 'LinkedIn', href: LINKS.linkedin },
  { label: 'Instagram', href: LINKS.instagram },
  { label: 'X', href: LINKS.x },
];

export default function ContactSection() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    // No backend is wired up yet — connect this to your CRM / email service.
    setSent(true);
  };

  return (
    <section className="section contact" id="contact">
      <div className="section__inner contact__grid">
        <div data-reveal>
          <p className="eyebrow">{CONTACT.eyebrow}</p>
          <h2 className="section__title section__title--md">{CONTACT.title}</h2>
          <div className="contact__next">
            <h3>{CONTACT.nextTitle}</h3>
            <p>{CONTACT.next}</p>
          </div>
          <div className="socials">
            {SOCIALS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <form className="contact__form" onSubmit={onSubmit} data-reveal>
          {sent ? (
            <div className="contact__thanks" role="status">
              <h3>Thank you.</h3>
              <p>{CONTACT.next}</p>
            </div>
          ) : (
            <>
              <div className="field">
                <input id="name" name="name" required placeholder=" " autoComplete="name" />
                <label htmlFor="name">Name</label>
              </div>
              <div className="field">
                <input id="email" name="email" type="email" required placeholder=" " autoComplete="email" />
                <label htmlFor="email">Work email</label>
              </div>
              <div className="field">
                <input id="company" name="company" placeholder=" " autoComplete="organization" />
                <label htmlFor="company">Company</label>
              </div>
              <div className="field">
                <textarea id="message" name="message" rows="4" required placeholder=" " />
                <label htmlFor="message">How can we help?</label>
              </div>
              <button type="submit" className="btn btn--gold">
                {CONTACT.submit}
              </button>
            </>
          )}
        </form>
      </div>

      <footer className="footer">
        <div className="footer__brand">
          <Logo size={26} />
          <p>{FOOTER.tagline}</p>
          <p className="footer__owned">{FOOTER.owned}</p>
          <p className="footer__note">{FOOTER.inclusion}</p>
        </div>
        <div className="footer__col">
          <h4>Quick Links</h4>
          <a href={LINKS.terms} target="_blank" rel="noopener noreferrer">
            Legals Terms &amp; Conditions
          </a>
          <a href={LINKS.privacy} target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>
          <a href={LINKS.cookies} target="_blank" rel="noopener noreferrer">
            Cookie Policy
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('contact');
            }}
          >
            Contact Us
          </a>
        </div>
        <div className="footer__col">
          <h4>Get Social</h4>
          <p className="footer__note">{FOOTER.subscribe}</p>
          {SOCIALS.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </div>
        <small>© aimegos All rights reserved.</small>
      </footer>
    </section>
  );
}
