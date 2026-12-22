<script>
  // The outline of the CV: reorder, show, hide and add sections.
  import { cvStore } from '#lib/stores/cvStore.js';
  import { selectedTemplate } from '#lib/stores/templateStore.js';
  import { mobilePanel } from '#lib/stores/uiStore.js';
  import { sectionLabel, sectionMeta, showOnPage } from '#lib/utils/sections.js';
  import Icon from './Icon.svelte';

  let dragging = $state(null);
  let over = $state(null);

  function reorder(from, to) {
    if (from === to || from == null || to == null) return;
    const order = [...$cvStore.sectionOrder];
    const [item] = order.splice(from, 1);
    order.splice(to, 0, item);
    $cvStore.sectionOrder = order;
  }

  function move(index, delta) {
    const j = index + delta;
    if (j >= 0 && j < $cvStore.sectionOrder.length) reorder(index, j);
  }

  function toggle(id) {
    const hidden = $cvStore.hiddenSections;
    $cvStore.hiddenSections = hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id];
  }

  function addCustomSection(title = 'Custom section') {
    const id = Date.now();
    $cvStore.customSections = [
      ...$cvStore.customSections,
      { id, title, body: 'Click to write here.' },
    ];
    $cvStore.sectionOrder = [...$cvStore.sectionOrder, `custom-${id}`];
    setTimeout(() => go(`custom-${id}`), 60);
  }

  function go(id) {
    mobilePanel.set(null);
    showOnPage(id);
  }

  const ideas = ['Awards', 'Volunteering', 'Publications', 'Interests'];
  let sidebar = $derived($selectedTemplate === 'classic' || $selectedTemplate === 'classicRight');
</script>

<div class="flex flex-col gap-3">
  <div class="flex items-baseline justify-between gap-2">
    <h2 class="panel-title">Content</h2>
    <span class="text-xs text-muted hidden lg:inline">Drag to reorder</span>
  </div>

  <ul class="flex flex-col gap-1">
    {#each $cvStore.sectionOrder as id, i (id)}
      {const visible = $derived(!$cvStore.hiddenSections.includes(id))}
      {const label = $derived(sectionLabel($cvStore, id))}
      <li
        class="group flex items-center gap-1 h-11 pl-1.5 pr-1 rounded-[10px] border transition-colors
          {over === i && dragging !== null && dragging !== i ? 'border-brand bg-brand-tint' : 'border-transparent hover:bg-paper'}
          {dragging === i ? 'opacity-40' : ''}"
        draggable="true"
        ondragstart={(e) => { dragging = i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); }}
        ondragover={(e) => { e.preventDefault(); over = i; }}
        ondragleave={() => over === i && (over = null)}
        ondrop={(e) => { e.preventDefault(); reorder(dragging, i); dragging = over = null; }}
        ondragend={() => (dragging = over = null)}
      >
        <span class="text-line-strong cursor-grab hidden lg:block" aria-hidden="true"><Icon name="grip" size={16} /></span>
        <button class="flex-1 min-w-0 h-full flex items-center gap-2 text-left text-sm font-medium {visible ? '' : 'text-muted'}" onclick={() => go(id)} title="Show on the page">
          <span class="truncate">{label}</span>
          <span class="text-xs font-normal text-muted shrink-0">{visible ? sectionMeta($cvStore, id) : 'Hidden'}</span>
        </button>
        <button class="icon-btn w-8 h-8 lg:hidden lg:group-hover:flex lg:group-focus-within:flex" onclick={() => move(i, -1)} disabled={i === 0} aria-label="Move {label} up"><Icon name="up" size={14} /></button>
        <button class="icon-btn w-8 h-8 lg:hidden lg:group-hover:flex lg:group-focus-within:flex" onclick={() => move(i, 1)} disabled={i === $cvStore.sectionOrder.length - 1} aria-label="Move {label} down"><Icon name="down" size={14} /></button>
        <button class="icon-btn {visible ? '' : 'text-line-strong'}" role="switch" aria-checked={visible} aria-label="Show {label}" title={visible ? 'Hide section' : 'Show section'} onclick={() => toggle(id)}>
          <Icon name={visible ? 'eye' : 'eyeOff'} size={16} />
        </button>
      </li>
    {/each}
  </ul>

  <button class="h-11 rounded-[10px] border border-dashed border-line-strong text-sm font-medium hover:bg-paper" onclick={() => addCustomSection()}>+ Add a section</button>
  <div class="flex flex-wrap gap-1.5">
    {#each ideas as idea}
      <button class="h-8 px-2.5 rounded-full border border-line text-xs font-medium text-muted hover:text-ink hover:bg-paper" onclick={() => addCustomSection(idea)}>+ {idea}</button>
    {/each}
  </div>
  <p class="text-xs text-muted leading-snug">
    Hidden sections keep their content.
    {#if sidebar}Skills and Languages sit in the side column.{/if}
  </p>
</div>
