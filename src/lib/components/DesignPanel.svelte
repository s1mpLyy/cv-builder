<script>
  // Everything about how the CV looks: template, colour, type and page.
  import { cvStore } from '#lib/stores/cvStore.js';
  import { selectedFont, headingFont } from '#lib/stores/fontStore.js';
  import { selectedTemplate, TEMPLATES } from '#lib/stores/templateStore.js';
  import { cvStyle } from '#lib/stores/styleStore.js';
  import { startOpen } from '#lib/stores/uiStore.js';
  import { FONTS, FONT_PAIRINGS, fontFamily } from '#lib/config/fonts.js';
  import { loadFont } from '#lib/utils/fontLoader.js';
  import { GRADIENT_PRESETS } from '#lib/utils/background.js';
  import { ACCENTS, applyAccent } from '#lib/utils/colour.js';
  import Icon from './Icon.svelte';
  import Segmented from './Segmented.svelte';
  import TemplateThumb from './TemplateThumb.svelte';

  const tones = [
    { value: '#ffffff', label: 'White' },
    { value: '#fcfaf5', label: 'Warm' },
    { value: '#f8fafc', label: 'Cool' },
  ];

  // ---- Gradient -----------------------------------------------------------
  let gradientOn = $derived($cvStyle.gradient !== 'none');

  function applyGradient(p) {
    $cvStore.gradientFrom = p.from;
    $cvStore.gradientTo = p.to;
    if (!gradientOn) $cvStyle.gradient = 'diagonal';
  }

  const swatchBg = (from, to) => `background: linear-gradient(135deg, ${from}, ${to});`;

  // ---- Fonts --------------------------------------------------------------
  let fontError = $state(null);

  async function setFont(store, id) {
    fontError = null;
    try {
      await loadFont(id);
      store.set(id);
    } catch (e) {
      fontError = `Couldn't load that font. Check your connection and try again.`;
    }
  }

  function applyPairing(p) {
    setFont(headingFont, p.heading);
    setFont(selectedFont, p.body);
  }

  const preload = (p) => { loadFont(p.heading).catch(() => {}); loadFont(p.body).catch(() => {}); };
</script>

<div class="flex flex-col gap-5">
  <h2 class="panel-title">Design</h2>

  <div class="panel-row">
    <div class="flex items-center justify-between">
      <span class="panel-label">Template</span>
      <button class="text-xs font-semibold text-brand-dark underline underline-offset-2 min-h-[28px]" onclick={() => startOpen.set(true)}>Browse all</button>
    </div>
    <div class="grid grid-cols-3 gap-2">
      {#each TEMPLATES as t}
        {const on = $derived($selectedTemplate === t.id)}
        <button class="flex flex-col gap-1.5 p-1.5 pb-2 rounded-[10px] bg-paper border-2 text-xs font-medium {on ? 'border-brand' : 'border-line hover:border-line-strong'}"
          onclick={() => selectedTemplate.set(t.id)} aria-pressed={on}>
          <span class="block rounded-[5px] overflow-hidden border border-black/5"><TemplateThumb template={t.id} accent={$cvStore.headerColor} /></span>
          {t.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="panel-row">
    <span class="panel-label">Accent colour</span>
    <div class="flex flex-wrap gap-1.5">
      {#each ACCENTS as a}
        {const on = $derived($cvStore.headerColor.toLowerCase() === a.color)}
        <button class="w-10 h-10 rounded-full bg-paper border-2 flex items-center justify-center {on ? 'border-brand' : 'border-line hover:border-line-strong'}"
          onclick={() => applyAccent(a.color)} aria-pressed={on} aria-label={a.name} title={a.name}>
          <span class="w-7 h-7 rounded-full" style="background: {a.color};"></span>
        </button>
      {/each}
      <label class="h-10 px-2.5 rounded-full bg-paper border-2 border-line flex items-center gap-2 text-xs font-medium cursor-pointer" title="Pick any colour">
        <input type="color" class="swatch" value={$cvStore.headerColor} oninput={(e) => applyAccent(e.currentTarget.value)} />
        Custom
      </label>
    </div>
  </div>

  <div class="panel-row">
    <span class="panel-label">Fonts</span>
    <div class="grid grid-cols-1 gap-1.5">
      {#each FONT_PAIRINGS as p}
        {const on = $derived($headingFont === p.heading && $selectedFont === p.body)}
        <button class="h-12 px-3.5 rounded-[10px] bg-paper border-2 flex items-center justify-between gap-2 {on ? 'border-brand' : 'border-line hover:border-line-strong'}"
          aria-pressed={on} onclick={() => applyPairing(p)} onmouseenter={() => preload(p)} onfocus={() => preload(p)}>
          <span class="text-[17px] font-bold truncate" style="font-family: {fontFamily(p.heading)};">{p.label}</span>
          <span class="text-xs text-muted truncate">{FONTS.find((f) => f.id === p.heading)?.label} + {FONTS.find((f) => f.id === p.body)?.label}</span>
        </button>
      {/each}
    </div>
    <div class="grid grid-cols-2 gap-2">
      <label class="flex flex-col gap-1">
        <span class="text-xs text-muted">Headings</span>
        <select class="field px-2" value={$headingFont} onchange={(e) => setFont(headingFont, e.currentTarget.value)}>
          {#each FONTS as f}<option value={f.id}>{f.label}</option>{/each}
        </select>
      </label>
      <label class="flex flex-col gap-1">
        <span class="text-xs text-muted">Body text</span>
        <select class="field px-2" value={$selectedFont} onchange={(e) => setFont(selectedFont, e.currentTarget.value)}>
          {#each FONTS as f}<option value={f.id}>{f.label}</option>{/each}
        </select>
      </label>
    </div>
    {#if fontError}<p class="text-red-600 text-xs" role="alert">{fontError}</p>{/if}
  </div>

  <Segmented label="Spacing" bind:value={$cvStyle.spacing}
    options={[{ value: 'compact', label: 'Compact' }, { value: 'normal', label: 'Balanced' }, { value: 'airy', label: 'Airy' }]} />
  <Segmented label="Text size" bind:value={$cvStyle.size}
    options={[{ value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'l', label: 'L' }, { value: 'xl', label: 'XL' }]} />
  <Segmented label="Line spacing" bind:value={$cvStyle.leading}
    options={[{ value: 'tight', label: 'Tight' }, { value: 'normal', label: 'Normal' }, { value: 'relaxed', label: 'Relaxed' }]} />
  <Segmented label="Page margins" bind:value={$cvStyle.margin}
    options={[{ value: 'narrow', label: 'Narrow' }, { value: 'normal', label: 'Normal' }, { value: 'wide', label: 'Wide' }]} />

  <details class="group rounded-[12px] bg-paper border border-line">
    <summary class="min-h-[48px] px-3.5 flex items-center justify-between cursor-pointer list-none text-sm font-medium">
      Headings, photo and skills
      <span class="transition-transform group-open:rotate-180"><Icon name="chevron" size={16} /></span>
    </summary>
    <div class="flex flex-col gap-4 px-3.5 pb-4">
      <Segmented label="Section headings" bind:value={$cvStyle.headingStyle}
        options={[{ value: 'rule', label: 'Rule' }, { value: 'caps', label: 'Caps' }, { value: 'band', label: 'Band' }, { value: 'plain', label: 'Plain' }]} />
      <Segmented label="Photo" bind:value={$cvStyle.photo}
        options={[{ value: 'circle', label: 'Circle' }, { value: 'rounded', label: 'Rounded' }, { value: 'square', label: 'Square' }, { value: 'none', label: 'None' }]} />
      <Segmented label="Skills shown as" bind:value={$cvStyle.skillStyle}
        options={[{ value: 'tags', label: 'Tags' }, { value: 'bars', label: 'Bars' }, { value: 'dots', label: 'Dots' }, { value: 'list', label: 'List' }]} />
      <Segmented label="Paper size" bind:value={$cvStyle.paper}
        options={[{ value: 'a4', label: 'A4' }, { value: 'letter', label: 'US Letter' }]} />
    </div>
  </details>

  <details class="group rounded-[12px] bg-paper border border-line">
    <summary class="min-h-[48px] px-3.5 flex items-center justify-between cursor-pointer list-none text-sm font-medium">
      Paper tone and gradients
      <span class="transition-transform group-open:rotate-180"><Icon name="chevron" size={16} /></span>
    </summary>
    <div class="flex flex-col gap-4 px-3.5 pb-4">
      <Segmented label="Paper tone" bind:value={$cvStore.bgColor} options={tones} />
      <div class="panel-row">
        <span class="panel-label">Gradient colours</span>
        <div class="flex flex-wrap gap-1.5">
          {#each GRADIENT_PRESETS as g}
            {const on = $derived(gradientOn && $cvStore.gradientFrom === g.from && $cvStore.gradientTo === g.to)}
            <button class="w-9 h-9 rounded-full border-2 {on ? 'border-brand' : 'border-transparent'}" style="{swatchBg(g.from, g.to)} box-shadow: inset 0 0 0 2px var(--panel);"
              onclick={() => applyGradient(g)} aria-pressed={on} aria-label="{g.name} gradient" title={g.name}></button>
          {/each}
        </div>
        <div class="flex flex-wrap items-center gap-3 text-xs font-medium">
          <label class="flex items-center gap-1.5"><input type="color" class="swatch" bind:value={$cvStore.gradientFrom} />From</label>
          <label class="flex items-center gap-1.5"><input type="color" class="swatch" bind:value={$cvStore.gradientTo} />To</label>
          <span class="flex-1 min-w-[48px] h-7 rounded-full" style={swatchBg($cvStore.gradientFrom, $cvStore.gradientTo)} aria-hidden="true"></span>
        </div>
      </div>
      <Segmented label="Gradient" bind:value={$cvStyle.gradient}
        options={[{ value: 'none', label: 'Off' }, { value: 'vertical', label: 'Down' }, { value: 'diagonal', label: 'Diag.' }, { value: 'horizontal', label: 'Across' }, { value: 'radial', label: 'Glow' }]} />
      {#if gradientOn}
        <Segmented label="Gradient on" bind:value={$cvStyle.gradientArea}
          options={[{ value: 'page', label: 'Page' }, { value: 'accent', label: 'Side & header' }, { value: 'both', label: 'Both' }]} />
        <Segmented label="Gradient strength" bind:value={$cvStyle.gradientStrength}
          options={[{ value: 'subtle', label: 'Subtle' }, { value: 'medium', label: 'Medium' }, { value: 'bold', label: 'Bold' }]} />
      {/if}
      <div class="panel-row">
        <span class="panel-label">Fine-tune colours</span>
        <div class="grid grid-cols-2 gap-2.5 text-[13px] font-medium">
          <label class="flex items-center gap-2"><input type="color" bind:value={$cvStore.bgColor} class="swatch" />Page</label>
          <label class="flex items-center gap-2"><input type="color" bind:value={$cvStore.textColor} class="swatch" />Text</label>
          <label class="flex items-center gap-2"><input type="color" bind:value={$cvStore.headerColor} class="swatch" />Headings</label>
          <label class="flex items-center gap-2"><input type="color" bind:value={$cvStore.accentColor} class="swatch" />Side column</label>
        </div>
      </div>
    </div>
  </details>
</div>

<style>
  .swatch {
    width: 26px; height: 26px; border-radius: 50%; padding: 0; cursor: pointer;
    border: 1px solid var(--line-strong); background: none; overflow: hidden;
    -webkit-appearance: none; appearance: none;
  }
  .swatch::-webkit-color-swatch { border: none; border-radius: 50%; }
  .swatch::-webkit-color-swatch-wrapper { border: none; padding: 0; }
  .swatch::-moz-color-swatch { border: none; border-radius: 50%; }
</style>
