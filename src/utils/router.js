import { useEffect, useState } from 'react';
import ROUTES from '../content/routes.json';
import { scrollToTarget } from './scroll';

// Tiny History-API router. Paths are app-relative ('/about/'); the Vite base
// ('/aimegos-portfolio/' on GitHub Pages) is added and stripped here only.

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const KNOWN = new Set(ROUTES.map((r) => r.path));

export function currentPath() {
  let p = window.location.pathname;
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length);
  if (!p.startsWith('/')) p = `/${p}`;
  if (!p.endsWith('/')) p = `${p}/`;
  return KNOWN.has(p) ? p : '/';
}

export function href(to) {
  const [path, hash] = to.split('#');
  return `${BASE}${path || currentPath()}${hash ? `#${hash}` : ''}`;
}

// Scroll to an element once it exists (a new page may still be mounting).
function scrollWhenReady(id, tries = 40) {
  const el = document.getElementById(id);
  if (el) {
    scrollToTarget(id);
    return;
  }
  if (tries > 0) requestAnimationFrame(() => scrollWhenReady(id, tries - 1));
}

export function navigate(to) {
  const [rawPath, hash] = to.split('#');
  const path = rawPath || currentPath();
  if (path === currentPath()) {
    if (hash) scrollToTarget(hash);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  window.history.pushState({}, '', href(`${path}${hash ? `#${hash}` : ''}`));
  window.dispatchEvent(new Event('app:navigate'));
  window.scrollTo(0, 0);
  if (hash) setTimeout(() => scrollWhenReady(hash), 60);
}

export function usePath() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const update = () => setPath(currentPath());
    window.addEventListener('popstate', update);
    window.addEventListener('app:navigate', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('app:navigate', update);
    };
  }, []);
  useEffect(() => {
    const route = ROUTES.find((r) => r.path === path);
    if (route) document.title = route.title;
  }, [path]);
  return path;
}

// Click handler for internal links: keeps modifier-clicks (new tab) native.
export function linkHandler(to, after) {
  return (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (after) after();
    navigate(to);
  };
}
