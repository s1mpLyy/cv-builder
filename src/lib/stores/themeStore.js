import { persisted, onSavedLoaded } from "./persisted.js";

/** Editor chrome dark mode (does NOT affect the CV preview). */
export const darkMode = persisted(
  "cv-generator:dark",
  false,
  (v) => typeof v === "boolean"
);

// Reflect the flag onto <html> so Tailwind's `dark:` (class strategy) applies.
onSavedLoaded(() => {
  darkMode.subscribe((on) => {
    document.documentElement.classList.toggle("dark", on);
  });
});
