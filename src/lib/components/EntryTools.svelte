<script>
  // Floating tools for one CV entry: move, duplicate, delete. Shown when the
  // entry is hovered or being edited (on touch screens: while editing it).
  import { cvStore } from '#lib/stores/cvStore.js';
  import Icon from './Icon.svelte';

  // list: key of the array in cvStore, e.g. 'workEntries'
  let { list, id, label = 'entry' } = $props();

  let items = $derived($cvStore[list] || []);
  let index = $derived(items.findIndex((item) => item.id === id));

  function move(delta) {
    const j = index + delta;
    if (index < 0 || j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    $cvStore[list] = next;
  }

  function duplicate() {
    if (index < 0) return;
    const next = [...items];
    next.splice(index + 1, 0, { ...structuredClone(items[index]), id: Date.now() });
    $cvStore[list] = next;
  }

  function remove() {
    if (confirm(`Remove this ${label}?`)) $cvStore[list] = items.filter((item) => item.id !== id);
  }
</script>

<div class="entry-tools no-print" role="group" aria-label="{label} tools">
  <button onclick={() => move(-1)} disabled={index <= 0} aria-label="Move {label} up" title="Move up"><Icon name="up" size={14} /></button>
  <button onclick={() => move(1)} disabled={index === items.length - 1} aria-label="Move {label} down" title="Move down"><Icon name="down" size={14} /></button>
  <button onclick={duplicate} aria-label="Duplicate {label}" title="Duplicate"><Icon name="copy" size={14} /></button>
  <button class="danger" onclick={remove} aria-label="Remove {label}" title="Remove"><Icon name="trash" size={14} /></button>
</div>

<style>
  .entry-tools {
    position: absolute;
    right: 0;
    bottom: 100%;
    z-index: 5;
    display: flex;
    gap: 1px;
    padding: 3px;
    border-radius: 9px;
    background: #15171a;
    font-size: 16px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 120ms;
  }
  :global(.cv-entry:hover) > .entry-tools,
  :global(.cv-entry:focus-within) > .entry-tools {
    opacity: 1;
    pointer-events: auto;
  }
  button {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    color: #fff;
  }
  button:hover { background: #3b3f46; }
  button:disabled { opacity: 0.35; pointer-events: none; }
  button.danger { color: #fdba9a; }
  @media (hover: none) {
    button { width: 36px; height: 36px; }
  }
</style>
