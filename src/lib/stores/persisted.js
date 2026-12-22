import { writable } from "svelte/store";
import { browser } from "$app/env";

// The pages are prerendered with the default data, and Svelte needs the first
// render in the browser to match that HTML. So stores start with their
// defaults, and `loadSaved()` swaps in the saved data once the page is mounted.
let loaded = false;
const waiting = [];

/** Run `fn` once the saved data is in the stores (browser only). */
export function onSavedLoaded(fn) {
  if (!browser) return;
  if (loaded) fn();
  else waiting.push(fn);
}

/** Load the saved data. Every page calls this first in `onMount`; later calls do nothing. */
export function loadSaved() {
  loaded = true;
  for (const fn of waiting.splice(0)) fn();
}

/**
 * A writable store that persists to localStorage with debounced writes and
 * guarded hydration. Malformed or out-of-date stored data falls back to
 * `initial` rather than throwing. SSR-safe: until `loadSaved()` runs it
 * behaves as a plain writable seeded with `initial`.
 *
 * @template T
 * @param {string} key localStorage key
 * @param {T} initial default value
 * @param {(value: unknown) => boolean} [validate] optional shape guard; if it
 *   returns false for stored data, the data is discarded
 * @param {(value: T) => T} [migrate] brings valid stored data up to the current shape
 * @param {number} [debounceMs] write debounce in milliseconds
 */
export function persisted(key, initial, validate, migrate = (v) => v, debounceMs = 300) {
  // A copy: components change the value in place, and `initial` must stay clean
  // for "Reset".
  const store = writable(structuredClone(initial));

  onSavedLoaded(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (!validate || validate(parsed)) {
          // Merge onto initial so newly-added default fields aren't lost when
          // hydrating data saved by an older version of the app.
          store.set(
            migrate(
              parsed && typeof parsed === "object" && !Array.isArray(parsed)
                ? { ...structuredClone(initial), ...parsed }
                : parsed
            )
          );
        }
      }
    } catch {
      /* unreadable data: keep the defaults */
    }

    let timer;
    store.subscribe((value) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(key, JSON.stringify(value));
        } catch {
          /* quota or serialization failure — ignore, keep app running */
        }
      }, debounceMs);
    });
  });

  return store;
}

/** Remove a persisted key from localStorage (used by "Reset to defaults"). */
export function clearPersisted(key) {
  if (browser) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}
