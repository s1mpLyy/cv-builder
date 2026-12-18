<script>
  import { base } from '$app/paths';
  // The start screen: three ways in, and a gallery of starting designs.
  // Picking a design never changes what the CV says.
  import { createEventDispatcher } from 'svelte';
  import { resetCv, clearCv } from '$lib/stores/cvStore';
  import { selectedTemplate, PRESETS } from '$lib/stores/templateStore.js';
  import { cvStyle, defaultStyle } from '$lib/stores/styleStore.js';
  import { started, startOpen } from '$lib/stores/uiStore.js';
  import { applyAccent } from '$lib/utils/colour.js';
  import { selectedFont, headingFont } from '$lib/stores/fontStore.js';
  import { loadFont } from '$lib/utils/fontLoader.js';
  import Icon from './Icon.svelte';
  import Logo from './Logo.svelte';
  import TemplateThumb from './TemplateThumb.svelte';

  const dispatch = createEventDispatcher();

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'simple', label: 'Simple', ids: ['clean', 'centred', 'harvard', 'compact'] },
    { id: 'photo', label: 'With photo', ids: ['clean', 'band', 'sidebar', 'sidebarRight'] },
    { id: 'columns', label: 'Two columns', ids: ['sidebar', 'sidebarRight'] },
    { id: 'ats', label: 'Easy for hiring software to read', ids: ['harvard', 'clean', 'centred', 'compact', 'band'] },
  ];
  let filter = filters[0];
  $: shown = PRESETS.filter((p) => !filter.ids || filter.ids.includes(p.id));

  function enter() {
    started.set(true);
    startOpen.set(false);
  }

  function pick(preset) {
    selectedTemplate.set(preset.template);
    cvStyle.update((s) => ({ ...defaultStyle, paper: s.paper, ...preset.style }));
    applyAccent(preset.accent);
    if (preset.fonts) {
      headingFont.set(preset.fonts.heading);
      selectedFont.set(preset.fonts.body);
      loadFont(preset.fonts.heading).catch(() => {});
      loadFont(preset.fonts.body).catch(() => {});
    }
    enter();
  }

  function example() {
    // First visit: the example is already on the page. Later it replaces
    // the visitor's own CV, so ask first.
    if ($started && !confirm('Replace your CV with the example? This clears what you have written.')) return;
    if ($started) resetCv();
    enter();
  }

  function blank() {
    if ($started && !confirm('Start from a blank CV? Your current text is replaced (Undo brings it back).')) return;
    clearCv();
    enter();
  }
</script>

<div class="no-print fixed inset-0 z-40 overflow-y-auto bg-desk text-ink">
  <header class="px-4 sm:px-6 py-3.5 flex flex-wrap items-center gap-3">
    <Logo />
    <span class="font-display font-extrabold text-base">CV Generator</span>
    <span class="flex-1"></span>
    <span class="hidden sm:inline text-[13px] text-muted">Free. No sign-up. Your CV stays on your device.</span>
    {#if $started}
      <button class="btn btn-quiet" on:click={enter}><Icon name="back" size={16} /> Back to my CV</button>
    {/if}
  </header>

  <div class="max-w-[1180px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-14 flex flex-col gap-9">
    <div class="flex flex-wrap items-end gap-6">
      <div class="flex-[999_1_480px] min-w-0 flex flex-col gap-3.5">
        <p class="font-display text-[34px] sm:text-[52px] leading-[1.05] font-extrabold tracking-[-0.02em]">A CV that looks designed, in the time it takes to type it.</p>
        <p class="text-[17px] leading-normal text-muted max-w-[620px]">Pick a starting point. You edit straight on the page, and the PDF you download is exactly what you see.</p>
      </div>
      <div class="flex-[1_1_300px] flex flex-col gap-2">
        <button class="btn btn-primary h-14 px-[18px] justify-between text-[15px] rounded-xl" on:click={example}>
          Start from the example CV <Icon name="arrow" size={18} />
        </button>
        <div class="grid grid-cols-2 gap-2">
          <button class="btn btn-quiet h-[52px] rounded-xl" on:click={blank}>Start blank</button>
          <button class="btn btn-quiet h-[52px] rounded-xl" on:click={() => { enter(); dispatch('import'); }}>Import a CV file</button>
        </div>
        <p class="text-[13px] text-muted leading-snug">Using ChatGPT or Claude? <a href="{base}/ai" class="font-semibold text-brand-dark underline underline-offset-2">Let it fill in your CV</a> and open the result here.</p>
      </div>
    </div>

    <div class="flex flex-col gap-4">
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="font-display text-xl font-bold mr-3">Templates</h2>
        {#each filters as f}
          <button class="h-11 px-4 rounded-full text-sm font-medium border {filter === f ? 'bg-ink text-paper border-ink' : 'border-line-strong hover:bg-paper'}"
            aria-pressed={filter === f} on:click={() => (filter = f)}>{f.label}</button>
        {/each}
      </div>

      <div class="grid gap-5" style="grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));">
        {#each shown as p (p.id)}
          <button class="group flex flex-col gap-2.5 text-left" on:click={() => pick(p)}>
            <span class="block w-full rounded-md overflow-hidden shadow-[0_1px_2px_rgba(21,23,26,.08),0_8px_20px_rgba(21,23,26,.08)] ring-2 ring-transparent group-hover:ring-brand transition-shadow">
              <TemplateThumb template={p.template} accent={p.accent} dense={p.id === 'compact'} />
            </span>
            <span class="flex flex-col gap-0.5">
              <span class="font-semibold text-[15px]">{p.name}</span>
              <span class="text-[13px] text-muted leading-snug">{p.note}</span>
            </span>
          </button>
        {/each}
      </div>
      <p class="text-[13px] text-muted">Choosing a template changes the design only. Your text stays as it is, and you can switch at any time.</p>
    </div>
  </div>
</div>
