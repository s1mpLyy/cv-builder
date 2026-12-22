import { persisted } from "./persisted.js";
import { FONT_IDS } from "#lib/config/fonts.js";

const valid = (v) => typeof v === "string" && FONT_IDS.includes(v);

/** Body text font for the CV. */
export const selectedFont = persisted("cv-generator:font", "inter", valid);

/** Font for the name and section headings. */
export const headingFont = persisted("cv-generator:heading-font", "inter", valid);
