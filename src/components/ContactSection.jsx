import { useState } from 'react';
import Logo from './Logo';
import { scrollToTarget } from '../utils/scroll';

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
          <p className="eyebrow">Contact</p>
          <h2 className="section__title">
            Let’s build a better way of working — <span className="gold">together.</span>
          </h2>
          <p className="contact__lead">
            Tell us where complexity slows your business down. We’ll help you find where AI can make the biggest,
            most human difference.
          </p>
        </div>

        <form className="contact__form" onSubmit={onSubmit} data-reveal>
          {sent ? (
            <div className="contact__thanks" role="status">
              <h3>Thank you.</h3>
              <p>Your message is on its way. We’ll be in touch shortly.</p>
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
                Start the conversation
              </button>
            </>
          )}
        </form>
      </div>

      <footer className="footer">
        <Logo size={26} />
        <p>Where human potential meets AI.</p>
        <nav aria-label="Footer">
          {['about', 'solutions', 'services', 'contact'].map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(id);
              }}
            >
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>
        <small>© {new Date().getFullYear()} AiMegos. All rights reserved.</small>
      </footer>
    </section>
  );
}
