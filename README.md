# aimegos-portfolio

Cinematic, scroll-driven 3D website for **AiMegos** — *Where Human Potential Meets AI*.

Built with React, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger. Every 3D object is procedural (no image assets): a maze that dissolves into particles, an AI core, a human–AI neural bridge, workflow panels, a connected ecosystem and the final brand structure — all one continuous transformation in a single canvas.

## Run

```bash
npm install
npm run dev
```

Build: `npm run build`

Live: https://yandapallisai.github.io/aimegos-portfolio/

Deploy to GitHub Pages: `npm run deploy`. It builds into the repository root (`index.html`, `404.html`, `assets/`) and pushes `main`, which GitHub Pages serves.

Project layout: the source HTML entry is `app/index.html`; the app code is in `src/`. The root `index.html` is a generated build file, so don't edit it by hand.
