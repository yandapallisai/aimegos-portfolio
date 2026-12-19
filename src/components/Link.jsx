import { href, linkHandler } from '../utils/router';

// Internal link: real href (works in a new tab), client-side navigation on click.
// External links (http…, mailto:) render as plain anchors opening a new tab.
export default function Link({ to, onNavigate, children, ...rest }) {
  if (/^(https?:|mailto:|tel:)/.test(to)) {
    return (
      <a href={to} target={to.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <a href={href(to)} onClick={linkHandler(to, onNavigate)} {...rest}>
      {children}
    </a>
  );
}
