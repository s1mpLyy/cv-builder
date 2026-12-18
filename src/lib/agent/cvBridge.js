// Connects the public CV format to the editor's stores: imports from the
// editor's Import dialog, from `#cv=` / `#cv-url=` links, and from
// `window.cvGenerator` for agents that script the browser.

import { get, writable } from "svelte/store";
import { cvStore, normalizeCv } from "$lib/stores/cvStore.js";
import { cvStyle } from "$lib/stores/styleStore.js";
import { selectedTemplate } from "$lib/stores/templateStore.js";
import { selectedFont, headingFont } from "$lib/stores/fontStore.js";
import { loadFont } from "$lib/utils/fontLoader.js";
import { parseCvData, serializeCv, shareLink, readHash, FORMAT_VERSION } from "./cvFormat.js";
import { cvSchema } from "./docs.js";

/** Shown after an import: `{ message, warnings, canUndo }` or null. */
export const importNotice = writable(null);

let undoSnapshot = null;

function snapshot() {
  return {
    cv: structuredClone(get(cvStore)),
    style: { ...get(cvStyle) },
    template: get(selectedTemplate),
    body: get(selectedFont),
    heading: get(headingFont),
  };
}

function restore(s) {
  cvStore.set(s.cv);
  cvStyle.set(s.style);
  selectedTemplate.set(s.template);
  selectedFont.set(s.body);
  headingFont.set(s.heading);
}

/**
 * Load resume data (object or JSON string) into the editor, replacing the
 * current content. Returns `{ ok: true, warnings }` or `{ ok: false, error }`.
 */
export function importCv(input, { source = "data" } = {}) {
  let parsed;
  try {
    parsed = parseCvData(input);
  } catch (e) {
    return { ok: false, error: e.message };
  }
  const { cv, design, warnings } = parsed;

  undoSnapshot = snapshot();
  const current = get(cvStore);
  // Keep current colours unless the import sets them.
  cvStore.set(
    normalizeCv({
      bgColor: current.bgColor,
      textColor: current.textColor,
      headerColor: current.headerColor,
      accentColor: current.accentColor,
      ...cv,
    })
  );
  if (design.template) selectedTemplate.set(design.template);
  if (design.style) cvStyle.update((s) => ({ ...s, ...design.style }));
  for (const [store, id] of [[headingFont, design.headingFont], [selectedFont, design.bodyFont]]) {
    if (!id) continue;
    store.set(id);
    loadFont(id).catch(() => {});
  }

  importNotice.set({
    message:
      source === "link" ? "Resume loaded from the link."
      : source === "word" ? "Resume loaded from your Word file. Check each section, Word layouts vary."
      : "Resume loaded.",
    warnings,
    canUndo: true,
  });
  return { ok: true, warnings };
}

/** Put back everything as it was before the last import. */
export function undoImport() {
  if (undoSnapshot) restore(undoSnapshot);
  undoSnapshot = null;
  importNotice.set(null);
}

export function exportCv() {
  return serializeCv(get(cvStore), {
    template: get(selectedTemplate),
    headingFont: get(headingFont),
    bodyFont: get(selectedFont),
    style: get(cvStyle),
  });
}

/** A link to the current resume. An uploaded photo is left out: it would make the link too long. */
export function currentShareLink() {
  const data = exportCv();
  if (data.cv.photo?.startsWith("data:")) delete data.cv.photo;
  return shareLink(data, location.origin);
}

/** Import from the page's `#cv=` / `#cv-url=` fragment, then clear it. */
export async function importFromHash() {
  let instruction;
  try {
    instruction = readHash(location.hash);
  } catch {
    importNotice.set({ message: "That resume link is damaged, so nothing was loaded.", warnings: [], canUndo: false });
    return;
  }
  if (!instruction) return;
  // Clear the fragment so a reload doesn't import again over later edits.
  history.replaceState(null, "", location.pathname + location.search);

  let data = instruction.json;
  if (instruction.url) {
    try {
      const url = new URL(instruction.url);
      if (url.protocol !== "https:") throw new Error("not https");
      const res = await fetch(url, { credentials: "omit" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.text();
    } catch (e) {
      importNotice.set({ message: `Couldn't fetch the resume from that link (${e.message}).`, warnings: [], canUndo: false });
      return;
    }
  }
  const result = importCv(data, { source: "link" });
  if (!result.ok) importNotice.set({ message: `The link's resume couldn't be loaded: ${result.error}`, warnings: [], canUndo: false });
}

/** Expose the scripting API for agents that drive the browser. */
export function installAgentApi(downloadPdf) {
  window.cvGenerator = {
    version: FORMAT_VERSION,
    docs: `${location.origin}/llms.txt`,
    schema: cvSchema,
    importCv: (data) => importCv(data),
    exportCv,
    shareLink: currentShareLink,
    downloadPdf,
  };
}
