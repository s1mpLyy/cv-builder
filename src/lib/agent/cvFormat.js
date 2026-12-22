// The public CV data format: what AI agents (and people) send to the site to
// fill in a resume, and what "Copy JSON" gives back. Pure functions only (no
// stores, no DOM), so the docs endpoints can import this at build time.
//
// The format mirrors cvStore's own field names, with a few forgiving extras
// for hand-written or AI-written data (role + company instead of title,
// start + end instead of date, bullet arrays instead of one string, skills as
// plain strings). Every text value is treated as plain text and HTML-escaped
// before it reaches the contenteditable fields, which render with
// bind:innerHTML.

import { BUILTIN_SECTIONS, withUniqueIds } from "#lib/stores/cvStore.js";
import { STYLE_OPTIONS } from "#lib/stores/styleStore.js";
import { TEMPLATES } from "#lib/stores/templateStore.js";
import { FONT_IDS } from "#lib/config/fonts.js";

export const FORMAT_VERSION = 1;
export const SITE = "https://s1mplyy.github.io/cv-builder";

const TEMPLATE_IDS = TEMPLATES.map((t) => t.id);
const SECTION_IDS = Object.keys(BUILTIN_SECTIONS);
const HEX = /^#[0-9a-f]{6}$/i;
// Photos: an https URL, or an inline PNG/JPEG/WebP/GIF data URL.
const PHOTO = /^(https:\/\/[^\s"'<>]+|data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+)$/i;

// ---- Text <-> stored HTML ---------------------------------------------------

/** Plain text (newlines allowed) to the escaped HTML the editor stores. */
export function textToHtml(value) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/\n/g, "<br>");
}

/** Stored editor HTML back to plain text. */
export function htmlToText(value) {
  return String(value ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(div|p|li)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** A string, or an array of lines/bullets, as one plain-text block. */
function block(value) {
  if (Array.isArray(value)) {
    return value
      .map((line) => String(line ?? "").trim())
      .filter(Boolean)
      .map((line) => (/^[•\-*–]\s/.test(line) ? "• " + line.replace(/^[•\-*–]\s+/, "") : "• " + line))
      .join("\n");
  }
  return value == null ? "" : String(value);
}

const html = (v) => textToHtml(block(v));
const join = (a, b, sep) => [a, b].map((s) => (s == null ? "" : String(s).trim())).filter(Boolean).join(sep);
const list = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : []);

// ---- Import -----------------------------------------------------------------

/**
 * Turn incoming data into store values.
 *
 * Accepts `{ cv, design }`, or a bare CV object. Returns
 * `{ cv, design, warnings }` where `cv` is a complete cvStore value (every
 * text field escaped) and `design` holds only the design keys that were given
 * and valid. Throws an Error with a readable message if the data is unusable.
 */
export function parseCvData(input) {
  let data = input;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch (e) {
      throw new Error(`That isn't valid JSON (${e.message}).`);
    }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Expected a JSON object like { \"cv\": { ... }, \"design\": { ... } }.");
  }

  const warnings = [];
  const src = data.cv && typeof data.cv === "object" ? data.cv : data;
  if (!src.name && !src.title && !list(src.workEntries ?? src.experience).length) {
    throw new Error("No resume content found. Put at least a \"name\" inside \"cv\".");
  }

  const work = list(src.workEntries ?? src.experience).map((w) => ({
    id: w.id,
    title: html(w.title ?? join(w.role ?? w.position, w.company, " - ")),
    date: html(w.date ?? join(w.start, w.end, " - ")),
    description: html(w.description ?? w.highlights ?? w.bullets),
  }));

  const education = list(src.education).map((e) => ({
    id: e.id,
    degree: html(e.degree),
    field: html(e.field),
    institution: html(e.institution ?? e.school),
    location: html(e.location),
    from: html(e.from ?? e.start),
    to: html(e.to ?? e.end),
  }));

  const languages = list(src.languages).map((l) =>
    typeof l === "string"
      ? { id: null, name: html(l), proficiency: "" }
      : { id: l.id, name: html(l.name ?? l.language), proficiency: html(l.proficiency ?? l.level) }
  );

  const tools = list(src.tools ?? src.skills).map((t) => {
    const name = typeof t === "string" ? t : t.name;
    const level = typeof t === "object" ? Number(t.level) : NaN;
    return { name: html(name), level: level >= 1 && level <= 5 ? Math.round(level) : 4 };
  });

  const projects = list(src.projects).map((p) => ({
    id: p.id,
    name: html(p.name),
    link: html(p.link ?? p.url),
    date: html(p.date),
    description: html(p.description ?? p.highlights),
  }));

  const certifications = list(src.certifications).map((c) => ({
    id: c.id,
    name: html(c.name),
    issuer: html(c.issuer),
    date: html(c.date),
  }));

  const customSections = withUniqueIds(list(src.customSections).map((c) => ({
    id: c.id,
    title: html(c.title),
    body: html(c.body ?? c.content),
  })));

  const photo = String(src.profileImage ?? src.photo ?? "").trim();
  if (photo && !PHOTO.test(photo)) warnings.push("photo ignored: use an https:// image URL or a data:image/... URL.");

  const cv = {
    name: html(src.name),
    title: html(src.title ?? src.headline),
    email: html(src.email),
    phone: html(src.phone),
    location: html(src.location),
    profileImage: PHOTO.test(photo) ? photo : "",
    summary: html(src.summary),
    workEntries: withUniqueIds(work),
    education: withUniqueIds(education),
    languages: withUniqueIds(languages),
    tools,
    projects: withUniqueIds(projects),
    certifications: withUniqueIds(certifications),
    customSections,
  };

  // Section order: given ids first (unknown ones dropped), then the rest.
  const known = [...SECTION_IDS, ...customSections.map((c) => `custom-${c.id}`)];
  const wanted = list(src.sectionOrder).map(String);
  for (const s of wanted) if (!known.includes(s)) warnings.push(`sectionOrder: unknown section "${s}" ignored.`);
  const order = wanted.filter((s, i) => known.includes(s) && wanted.indexOf(s) === i);
  for (const s of known) if (!order.includes(s)) order.push(s);
  cv.sectionOrder = order;

  // Hidden sections: as given, otherwise hide every section left empty so no
  // placeholder content shows.
  if (Array.isArray(src.hiddenSections)) {
    cv.hiddenSections = src.hiddenSections.map(String).filter((s) => known.includes(s));
  } else {
    const empty = {
      summary: !cv.summary,
      experience: !work.length,
      projects: !projects.length,
      education: !education.length,
      certifications: !certifications.length,
      skills: !tools.length,
      languages: !languages.length,
    };
    cv.hiddenSections = SECTION_IDS.filter((s) => empty[s]);
  }

  // Colours ride along in the CV object in the editor's store.
  const d = data.design && typeof data.design === "object" ? data.design : {};
  const colours = {
    headerColor: d.accentColor ?? d.headerColor,
    bgColor: d.bgColor,
    textColor: d.textColor,
    accentColor: d.sidebarColor,
    gradientFrom: d.gradientFrom,
    gradientTo: d.gradientTo,
  };
  for (const [key, value] of Object.entries(colours)) {
    if (value == null) continue;
    if (HEX.test(value)) cv[key] = value.toLowerCase();
    else warnings.push(`design: colour "${value}" ignored, use #rrggbb.`);
  }
  if (cv.headerColor && !cv.accentColor) cv.accentColor = tint(cv.headerColor);

  const design = {};
  if (d.template != null) {
    if (TEMPLATE_IDS.includes(d.template)) design.template = d.template;
    else warnings.push(`design.template "${d.template}" ignored. Use one of: ${TEMPLATE_IDS.join(", ")}.`);
  }
  for (const key of ["headingFont", "bodyFont"]) {
    if (d[key] == null) continue;
    if (FONT_IDS.includes(d[key])) design[key] = d[key];
    else warnings.push(`design.${key} "${d[key]}" ignored. Use one of: ${FONT_IDS.join(", ")}.`);
  }
  const style = {};
  for (const [key, allowed] of Object.entries(STYLE_OPTIONS)) {
    if (d[key] == null) continue;
    if (allowed.includes(d[key])) style[key] = d[key];
    else warnings.push(`design.${key} "${d[key]}" ignored. Use one of: ${allowed.join(", ")}.`);
  }
  if (Object.keys(style).length) design.style = style;

  return { cv, design, warnings };
}

/** Light tint of a colour (mix with white), for the sidebar background. */
export function tint(hex, amount = 0.09) {
  const v = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(255 - (255 - c) * amount);
  return "#" + [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(mix).map((c) => c.toString(16).padStart(2, "0")).join("");
}

// ---- Export -----------------------------------------------------------------

/** Current store values to the public format (plain text, no ids needed). */
export function serializeCv(cv, { template, headingFont, bodyFont, style } = {}) {
  const t = htmlToText;
  return {
    version: FORMAT_VERSION,
    cv: {
      name: t(cv.name),
      title: t(cv.title),
      email: t(cv.email),
      phone: t(cv.phone),
      location: t(cv.location),
      ...(cv.profileImage ? { photo: cv.profileImage } : {}),
      summary: t(cv.summary),
      workEntries: list(cv.workEntries).map((w) => ({ title: t(w.title), date: t(w.date), description: t(w.description) })),
      education: list(cv.education).map((e) => ({
        degree: t(e.degree), field: t(e.field), institution: t(e.institution), location: t(e.location), from: t(e.from), to: t(e.to),
      })),
      languages: list(cv.languages).map((l) => ({ name: t(l.name), proficiency: t(l.proficiency) })),
      tools: list(cv.tools).map((s) => ({ name: t(s.name), level: s.level })),
      projects: list(cv.projects).map((p) => ({ name: t(p.name), link: t(p.link), date: t(p.date), description: t(p.description) })),
      certifications: list(cv.certifications).map((c) => ({ name: t(c.name), issuer: t(c.issuer), date: t(c.date) })),
      customSections: list(cv.customSections).map((c) => ({ id: c.id, title: t(c.title), body: t(c.body) })),
      sectionOrder: cv.sectionOrder,
      hiddenSections: cv.hiddenSections,
    },
    design: {
      template,
      accentColor: cv.headerColor,
      sidebarColor: cv.accentColor,
      bgColor: cv.bgColor,
      textColor: cv.textColor,
      gradientFrom: cv.gradientFrom,
      gradientTo: cv.gradientTo,
      headingFont,
      bodyFont,
      ...style,
    },
  };
}

// ---- Links ------------------------------------------------------------------

/** UTF-8 safe base64url, in the browser and in Node. */
export function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(value) {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** A link that opens the editor with this data loaded. */
export function shareLink(data, origin = SITE) {
  return `${origin}/#cv=${toBase64Url(JSON.stringify(data))}`;
}

/**
 * Read the import instruction from a location hash, if any:
 * `#cv=<base64url JSON>`, `#cv=<URI-encoded JSON>` or `#cv-url=<https URL>`.
 */
export function readHash(hash) {
  const h = String(hash || "").replace(/^#/, "");
  if (h.startsWith("cv-url=")) return { url: decodeURIComponent(h.slice(7)) };
  if (!h.startsWith("cv=")) return null;
  const raw = h.slice(3);
  const decoded = /^(%7B|\{)/i.test(raw) ? decodeURIComponent(raw) : fromBase64Url(raw);
  return { json: decoded };
}
