# Axiom — Robotics & Artificial Intelligence

Single-page marketing site for **Axiom**, built with plain HTML, CSS, and JavaScript. No build step required.

## Live site

Deployed with [GitHub Pages](https://pages.github.com/) from the `main` branch (root folder):

`https://hazemezz123.github.io/axiom/`

## Run locally

Option 1 — just open the file:

```
index.html
```

Option 2 — serve it locally (recommended, matches the deployed behaviour):

```bash
python -m http.server 8000
# then open http://localhost:8000
```

```bash
npx serve .
```

## Project structure

```
.
├── index.html   # page markup (all sections)
├── style.css    # design system + responsive styles
├── script.js    # section interactions (hero slider, tabs, accordion, brief form…)
├── motion.js    # scroll reveals, parallax, mobile nav
└── images/      # imagery used by the page
```

## Deploy

This is a static site. Push to `main` and GitHub Pages republishes automatically in about a minute:

```bash
git add .
git commit -m "Update site"
git push origin main
```

GitHub Pages is served from the repository root — `index.html` at the top level is the entry point, and all asset paths are relative (`images/…`, `style.css`), so no configuration is needed.
