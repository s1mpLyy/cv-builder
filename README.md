# CV Builder

A free, open source CV / resume builder that runs entirely in your browser.
Type straight onto the page, pick a template and colours, and download a clean,
print-ready PDF. No sign-up, no server, and your data never leaves your device.

**[Try the live preview →](https://s1mplyy.github.io/cv-builder/)**

[![CI](https://github.com/s1mpLyy/cv-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/s1mpLyy/cv-builder/actions/workflows/ci.yml)
[![Deploy](https://github.com/s1mpLyy/cv-builder/actions/workflows/pages.yml/badge.svg)](https://github.com/s1mpLyy/cv-builder/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

![Demo: start from the example CV, edit the name on the page, switch accent colours, templates and fonts, then open Check and download](docs/screenshots/demo.gif)

## Features

- **Edit on the page.** Every field on the CV is editable in place, with undo and redo.
- **Templates you can switch freely.** Sidebar, banner, minimal and more. Switching never loses data.
- **Design controls.** Colour schemes and gradients, fonts, text size, spacing, margins, photo shape, paper size (A4 / Letter).
- **Sections your way.** Reorder, hide, or add custom sections.
- **Fits on one page.** A live page meter and a one-click "fit to one page".
- **CV check.** Rule-based tips before you download, computed locally.
- **PDF export** through the browser's print engine, so text stays selectable and sharp.
- **Import from Word.** Drop in an existing `.docx` resume; it's read in your browser and sorted into sections for you to check.
- **Works with AI assistants.** A public resume JSON format (`/llms.txt`, `/cv-schema.json`) lets ChatGPT, Claude and others fill in your CV.
- **Private by design.** Everything is saved in your browser's `localStorage`.
- Dark mode, keyboard accessible, and usable on phones.

## Quick start

You need Node.js 22.17 or newer.

```bash
git clone https://github.com/s1mpLyy/cv-builder.git
cd cv-builder
npm ci
npm run dev
```

Then open http://localhost:5173.

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Start the dev server with hot reload           |
| `npm run build`   | Build the static site into `build/`            |
| `npm run preview` | Serve the production build locally             |

To build for a sub-path (like GitHub Pages), set `BASE_PATH`, e.g.
`BASE_PATH=/cv-builder npm run build`.

## Tech stack

[SvelteKit 3](https://svelte.dev/docs/kit) with Svelte 5, [Tailwind CSS 3](https://tailwindcss.com),
Vite 8, and `@sveltejs/adapter-static`. Every page is prerendered to static HTML;
there is no backend.

## Project structure

```
src/
  routes/          the editor page, /ai docs page, and prerendered JSON/txt endpoints
  lib/
    templates/     CV layout templates (pure consumers of the CV store)
    components/    editor UI and CV building blocks
    stores/        CV data, fonts, styles, history (undo/redo), UI state
    agent/         the resume JSON format for AI agents, and the Word (.docx) importer
    utils/         page fitting, CV check, font loading
static/            favicon, robots.txt, sitemap, OG image
```

[CLAUDE.md](CLAUDE.md) has a deeper architecture tour and the rules that keep
PDF export and SEO intact. It is worth a read before a bigger change.

## Deploying

The output of `npm run build` is a plain static site, so any static host works.

- **GitHub Pages:** `.github/workflows/pages.yml` deploys every push to `main`.
- **Cloudflare Workers:** `npm run deploy` (config in `wrangler.jsonc`).
- **Vercel / Netlify:** build command `npm run build`, output directory `build`.

## Contributing

Contributions of all sizes are welcome: bug reports, new templates, fonts,
translations, accessibility fixes and docs. Read [CONTRIBUTING.md](CONTRIBUTING.md)
to get started, and look for issues labelled
[`good first issue`](https://github.com/s1mpLyy/cv-builder/labels/good%20first%20issue).

Please follow our [Code of Conduct](CODE_OF_CONDUCT.md). To report a security
problem, see [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

[MIT](LICENSE)
