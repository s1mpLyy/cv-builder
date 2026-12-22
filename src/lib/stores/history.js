import { writable, get } from "svelte/store";
import { onSavedLoaded } from "./persisted.js";

/**
 * Undo/redo for a store, by snapshot. Changes are grouped: a snapshot is
 * recorded once the store has been quiet for `settleMs`, so typing a word is
 * one step, not one per keystroke.
 */
export function withHistory(store, { limit = 100, settleMs = 600 } = {}) {
  const past = [];
  const future = [];
  let current = JSON.stringify(get(store));
  let applying = false;
  let timer;
  const state = writable({ canUndo: false, canRedo: false });
  const sync = () => state.set({ canUndo: past.length > 0, canRedo: future.length > 0 });

  onSavedLoaded(() => {
    current = JSON.stringify(get(store));
    store.subscribe((value) => {
      if (applying) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const next = JSON.stringify(value);
        if (next === current) return;
        past.push(current);
        if (past.length > limit) past.shift();
        future.length = 0;
        current = next;
        sync();
      }, settleMs);
    });
  });

  function apply(snapshot) {
    applying = true;
    current = snapshot;
    store.set(JSON.parse(snapshot));
    applying = false;
    sync();
  }

  return {
    subscribe: state.subscribe,
    undo() {
      clearTimeout(timer);
      // Flush an edit still settling so it can be undone too.
      const live = JSON.stringify(get(store));
      if (live !== current) { past.push(current); current = live; }
      if (!past.length) return;
      future.push(current);
      apply(past.pop());
    },
    redo() {
      clearTimeout(timer);
      if (!future.length) return;
      past.push(current);
      apply(future.pop());
    },
  };
}
