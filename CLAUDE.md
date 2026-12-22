# CLAUDE.md

Guidance for working in this repository.

## What this is

A free online **CV / resume builder** (live at https://s1mplyy.github.io/cv-builder/). A
single-page app: a `Controls` sidebar on the left and a live, inline-editable
CV preview on the right. Users edit fields directly (`contenteditable`),
pick color schemes/fonts, upload a photo, and export to PDF. No backend, no
accounts — everything runs client-side.

## Stack

- **SvelteKit 3** + **Svelte 5** in runes mode (`$props`, `$state`, `$derived`,
  `$effect`, snippets, `onclick`). Shared state still lives in Svelte stores,
  read with `$store`. Don't add Svelte 4 syntax (`export let`, `$:`, `on:click`,
  `<slot>`, `use:`).
- Imports from `src/lib` use `#lib/...` with the file extension (the `imports`
  field in `package.json`); `$lib` no longer exists in SvelteKit 3.
- SvelteKit is configured in `vite.config.js`; there is no `svelte.config.js`.
- **TailwindCSS 3** (config in `tailwind.config.js`, custom component classes
  in `src/app.css`).
- **Vite 8**, `@sveltejs/adapter-static` (every page prerendered to static HTML; there is no server code). Do not switch to adapter-auto: the site needs no server adapter.
- Package manager: npm.

## Commands

- `npm run dev` — start the Vite dev server.
- `npm run build` — production build.
- `npm run preview` — preview the production build.
- `BASE_PATH=/cv-builder npm run build` — build for a sub-path (GitHub Pages does this in `.github/workflows/pages.yml`). Links to app routes must use `resolve()` from `$app/paths`, and static assets in `app.html` use `%sveltekit.assets%`.
- `npm run deploy` — build and deploy to Cloudflare (Workers static assets,
  config in `wrangler.jsonc`; needs `wrangler login` or `CLOUDFLARE_API_TOKEN`).

- `npm test` — run the Vitest unit tests (`*.test.js` next to the code; CI runs
  them). They cover pure logic only: `cvStore.js`, `cvCheck.js`, `agent/cvFormat.js` and
  `agent/docxImport.js` (fixtures in `agent/fixtures/`).

There is no linter configured. UI changes are verified manually in the browser.

## Architecture

- `src/routes/+page.svelte` — the page shell: top bar, the Content outline
  (left), the zoomed CV paper (centre), the Design panel (right), a bottom bar
  with sheets on phones. Owns PDF export and page-level `<svelte:head>` SEO.
  The start screen and the "Check and download" sheet are overlays on this one
  route, so `#cv` is always mounted.
- `src/routes/+layout.svelte` — global CSS import, font preload, accessibility
  styles, navigation structured data.
- `src/app.html` — `<head>` with the bulk of SEO (structured data, OG/Twitter
  meta, favicons) and the Microsoft Clarity analytics snippet.
- `src/lib/stores/cvStore.js` — single source of truth for all CV data
  (personal info, colors, summary, work, education, languages, tools).
- `src/lib/stores/fontStore.js` — body font (`selectedFont`) and `headingFont`
  ids; the font list lives in `src/lib/config/fonts.js`.
- `src/lib/stores/styleStore.js` — page/typography options (margins, spacing,
  paper size, heading style, photo shape, skill style, text size, line
  spacing). `styleVars()` turns them into CSS variables on `#cv`; app.css
  reads them, so templates and print stay option-agnostic.
- `cvStore` also holds `sectionOrder`, `hiddenSections` and `customSections`;
  `normalizeCv` migrates older saves. Templates render sections through
  `MainSections` / `SectionBlock`, never in a hardcoded order.
- `src/lib/stores/history.js` — snapshot undo/redo (`cvHistory`).
- `src/lib/templates/` — CV layout templates; each is a pure consumer of
  `cvStore`. Switching templates must never lose data.
- `src/lib/stores/uiStore.js` — editor-only state: `started`, `startOpen`,
  `finishOpen`, `mobilePanel`, `pageFit`, `toast`.
- `src/lib/utils/fit.js` — `measureFit()` measures `#cv` as the PDF lays it
  out (class `cv-measuring` hides `.no-print`) and feeds the page meter;
  `fitToOnePage()` tightens style options until it fits.
- `src/lib/utils/cvCheck.js` — the rule-based "CV check" (pure function of
  the CV and the page fit; nothing leaves the browser).
- `src/lib/components/` — editor chrome: `ContentPanel`, `DesignPanel`,
  `CheckList`, `FitMeter`, `StartScreen`, `FinishSheet`, `TemplateThumb`,
  `EntryTools` (move/duplicate/delete on a CV entry). CV pieces: `CVSection`,
  `WorkEntry`, `EducationEntry`, `ProjectEntry`, `CertificationEntry`,
  `ToolsSection`. Optional sections (Projects, Certifications) are wrapped in
  `class:no-print` when empty so they drop out of the PDF; entries carry
  `cv-entry` so print never splits one across pages.
- `src/lib/agent/` — the public resume JSON format for AI agents.
  `cvFormat.js` parses/escapes imports (every text value is HTML-escaped
  before it reaches `bind:innerHTML`) and serializes exports; `docs.js` builds
  the prompt, JSON Schema, example and `/llms.txt` from the app's own
  constants (served by prerendered endpoints in `src/routes/`); `cvBridge.js`
  applies imports to the stores, handles `#cv=` / `#cv-url=` links and exposes
  `window.cvGenerator`. `docxImport.js` reads a Word `.docx` in the browser
  (unzips with `DecompressionStream`, no library), guesses the sections from
  the headings and returns the same format, so it goes through `parseCvData`
  and its escaping too; it is lazy-loaded by the Import dialog. When you add a CV field, template, font or style
  option, add it to `cvFormat.js` too so agents can set it.
- `src/lib/utils/fontLoader.js` — dynamic Google Fonts loading (load on
  select, preload on hover).

## Conventions

- **Data flows through `cvStore`.** Components bind to store fields directly;
  don't introduce parallel local copies of CV data.
- **Inline editing** uses `contenteditable` with `bind:innerHTML`. Always
  sanitize pasted content (plaintext paste) — `bind:innerHTML` is an XSS
  surface.
- **Styling**: prefer Tailwind utilities; shared button/affordance styles live
  as component classes in `src/app.css`. Theme colors come from `cvStore`
  (`bgColor`, `textColor`, `headerColor`, `accentColor`) — drive CV chrome
  (dividers, headers) from these, never hardcode.
- **Editor chrome tokens** (`ink`, `muted`, `paper`, `sand`, `desk`, `line`)
  are CSS variables defined in `app.css`; dark mode swaps the variables, so
  chrome components need no `dark:` classes. Anything drawn on the CV paper
  uses fixed colours instead.
- **Editor dark mode** styles the editor chrome only. The CV preview stays driven by `cvStore`
  colors so it always reflects the printed output.

## Hard constraints — do not regress

1. **SEO.** The structured data, OG/Twitter meta, canonical URLs, and Clarity
   snippet in `app.html` and `+page.svelte` are load-bearing for search
   ranking. Preserve them.
2. **PDF export fidelity.** Export is the core value of the tool. It uses a
   print-CSS approach (`@media print` + `window.print()`): print styles hide
   editor chrome and size `#cv` to A4. Keep export template-agnostic — never
   couple it to one template's DOM structure.

## Gotchas

- The CV paper is a fixed size (`--cv-w`) scaled with CSS `zoom` on
  `.cv-zoom`; print resets the zoom. Templates must not use viewport
  breakpoints (`sm:`/`md:`), and no ancestor of `#cv` may be positioned,
  because print places `#cv` absolutely at the top of the page.

- Saved data is loaded after the page mounts, not when the stores are created:
  the first render has to match the prerendered HTML or hydration fails. Every
  page calls `loadSaved()` (`stores/persisted.js`) first in `onMount`; code that
  needs the saved data at start-up goes in `onSavedLoaded()`.
- CV entries are edited through `updateEntry()` in `cvStore.js`. Mutating an
  `entry` prop doesn't notify the store, so the edit would not be saved.
- `cvStore` data is persisted to `localStorage`; hydration is guarded against
  malformed/old shapes and falls back to defaults.
