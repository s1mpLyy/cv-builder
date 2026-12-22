# Contributing to CV Builder

Thanks for helping out! This guide explains how to propose a change.

## Ways to contribute

- **Report a bug** or **suggest a feature** with the [issue forms](https://github.com/s1mpLyy/cv-builder/issues/new/choose).
- **Ask a question or share an idea** in [Discussions](https://github.com/s1mpLyy/cv-builder/discussions).
- **Send a pull request.** Issues labelled `good first issue` and `help wanted` are a good place to start.

For anything larger than a small fix (a new template, a new section type, a
refactor), please open an issue first so we can agree on the approach before
you spend time on it.

## Development setup

1. [Fork](https://github.com/s1mpLyy/cv-builder/fork) the repository and clone your fork.
2. Install dependencies with `npm ci` (Node.js 22.17+).
3. Run `npm run dev` and open http://localhost:5173.
4. Create a branch: `git checkout -b fix/short-description`.

## Making a change

- Read [CLAUDE.md](CLAUDE.md). It describes the architecture and the rules that matter most:
  - All CV data flows through `src/lib/stores/cvStore.js`.
  - Templates are pure consumers of the store, and switching templates must never lose data.
  - **PDF export is the core feature.** It uses print CSS; keep it template-agnostic.
  - Inline editing uses `contenteditable`; always sanitise pasted content.
  - When you add a CV field, template, font or style option, add it to `src/lib/agent/cvFormat.js` too.
- The project uses Svelte 5 runes (`$props`, `$state`, `$derived`). Please don't add Svelte 4 syntax (`export let`, `$:`, `on:click`).
- Prefer Tailwind utilities; shared styles live in `src/app.css`.

## Before you open a pull request

Run the tests with `npm test` ([Vitest](https://vitest.dev); `npm run test:watch` re-runs them as you edit).
Tests live next to the code they cover, as `*.test.js` files. They cover the
pure logic (the CV check rules and the resume JSON import/export); the editor
and PDF export are still checked by hand:

- [ ] `npm test` passes.
- [ ] `npm run build` succeeds.
- [ ] The editor works in `npm run preview`.
- [ ] Download a PDF (print to PDF) with each template you touched and check it fits and looks right.
- [ ] Check the editor on a narrow (phone) screen and in dark mode if you changed the UI.

## Pull requests

- Keep each pull request focused on one thing.
- Fill in the pull request template, and add screenshots for visual changes.
- Use clear commit messages in the imperative mood, e.g. `Add a two-column template`.
- CI must pass, and a maintainer will review before merging. PRs are squash-merged into `main`.

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
