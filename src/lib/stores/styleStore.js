import { persisted } from "./persisted.js";

/**
 * Page and typography options for the CV (not CV content). Every option is
 * applied through CSS variables / props, so templates stay pure consumers and
 * print export stays template-agnostic.
 */
export const STYLE_OPTIONS = {
  margin: ["narrow", "normal", "wide"],
  spacing: ["compact", "normal", "airy"],
  paper: ["a4", "letter"],
  headingStyle: ["rule", "caps", "band", "plain"],
  photo: ["circle", "rounded", "square", "none"],
  skillStyle: ["tags", "bars", "dots", "list"],
  size: ["s", "m", "l", "xl"],
  leading: ["tight", "normal", "relaxed"],
  // Gradient backgrounds. Colours (gradientFrom/gradientTo) live in cvStore
  // with the other theme colours; see utils/background.js.
  gradient: ["none", "vertical", "diagonal", "horizontal", "radial"],
  gradientArea: ["page", "accent", "both"],
  gradientStrength: ["subtle", "medium", "bold"],
};

export const defaultStyle = {
  margin: "normal",
  spacing: "normal",
  paper: "a4",
  headingStyle: "rule",
  photo: "circle",
  skillStyle: "tags",
  size: "m",
  leading: "normal",
  gradient: "none",
  gradientArea: "both",
  gradientStrength: "medium",
};

function isValidStyle(v) {
  return v && typeof v === "object" && !Array.isArray(v);
}

// Drop unknown values from older/malformed saves back to the defaults.
function cleanStyle(s) {
  const clean = { ...defaultStyle };
  for (const [key, allowed] of Object.entries(STYLE_OPTIONS)) {
    if (allowed.includes(s[key])) clean[key] = s[key];
  }
  return clean;
}

export const cvStyle = persisted("cv-generator:style", defaultStyle, isValidStyle, cleanStyle);

export function resetStyle() {
  cvStyle.set({ ...defaultStyle });
}

/** CSS custom properties for #cv derived from the style options. */
export function styleVars(s) {
  const pad = { narrow: ["28px", "28px"], normal: ["40px", "40px"], wide: ["52px", "56px"] }[s.margin];
  const gap = { compact: ["14px", "10px"], normal: ["22px", "16px"], airy: ["32px", "22px"] }[s.spacing];
  const fs = { s: "15px", m: "16px", l: "17px", xl: "18px" }[s.size];
  const lh = { tight: "1.35", normal: "1.5", relaxed: "1.7" }[s.leading];
  const paper = s.paper === "letter" ? ["8.5in", "11in"] : ["210mm", "297mm"];
  return [
    `--cv-pad-y: ${pad[0]}`,
    `--cv-pad-x: ${pad[1]}`,
    `--cv-gap: ${gap[0]}`,
    `--cv-entry-gap: ${gap[1]}`,
    `--cv-fs: ${fs}`,
    `--cv-lh: ${lh}`,
    `--cv-w: ${paper[0]}`,
    `--cv-h: ${paper[1]}`,
  ].join("; ");
}
