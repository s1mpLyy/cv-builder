import { persisted } from "./persisted.js";

export const TEMPLATES = [
  { id: "clean", label: "Clean" },
  { id: "header", label: "Band" },
  { id: "minimal", label: "Centred" },
  { id: "harvard", label: "Harvard" },
  { id: "classic", label: "Sidebar" },
  { id: "classicRight", label: "Sidebar right" },
];

const ids = TEMPLATES.map((t) => t.id);

export const selectedTemplate = persisted(
  "cv-generator:template",
  "clean",
  (v) => typeof v === "string" && ids.includes(v)
);

/**
 * Starting points on the start screen: a template plus an accent colour and
 * a few style options (and optionally fonts). Picking one never touches the
 * CV's content.
 */
export const PRESETS = [
  { id: "clean", name: "Clean", note: "One column, quiet rules. Works for any role.", template: "clean", accent: "#0b6b48", style: {} },
  { id: "band", name: "Band", note: "A colour header that carries your name.", template: "header", accent: "#2447c9", style: {} },
  { id: "centred", name: "Centred", note: "Formal and balanced. Good for law and finance.", template: "minimal", accent: "#1f2328", style: { headingStyle: "caps" } },
  { id: "harvard", name: "Harvard", note: "Classic serif, no icons or photo. Plain enough for any hiring software.", template: "harvard", accent: "#111111", fonts: { heading: "garamond", body: "garamond" }, style: { headingStyle: "rule", skillStyle: "list", photo: "none", size: "l", spacing: "compact" } },
  { id: "sidebar", name: "Sidebar", note: "Photo, contact and skills in a side column.", template: "classic", accent: "#0f6e7a", style: {} },
  { id: "sidebarRight", name: "Sidebar right", note: "The side column on the right, content first.", template: "classicRight", accent: "#7a2e8e", style: { skillStyle: "bars" } },
  { id: "compact", name: "Compact", note: "Fits a long career onto a single page.", template: "clean", accent: "#b5431a", style: { spacing: "compact", size: "s", margin: "narrow", leading: "tight", headingStyle: "caps", photo: "none" } },
];
