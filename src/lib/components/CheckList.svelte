<script>
  // The CV check: what to fix first, then what already passes.
  import { cvStore } from '#lib/stores/cvStore.js';
  import { pageFit, finishOpen, mobilePanel } from '#lib/stores/uiStore.js';
  import { checkCv } from '#lib/utils/cvCheck.js';
  import { showOnPage } from '#lib/utils/sections.js';
  import { fitToOnePage } from '#lib/utils/fit.js';
  import Icon from './Icon.svelte';

  // detailed: show the detail line under each item (the roomy version on the sheet).
  let { detailed = false } = $props();

  let checks = $derived(checkCv($cvStore, $pageFit));
  let todo = $derived(checks.filter((c) => !c.ok));
  let passed = $derived(checks.filter((c) => c.ok));

  function show(check) {
    // Get the phone panels out of the way so the page is visible.
    mobilePanel.set(null);
    if (window.matchMedia('(max-width: 1023px)').matches) finishOpen.set(false);
    showOnPage(check.section);
  }
</script>

<div class="flex flex-col gap-3">
  <div class="flex items-baseline justify-between gap-2">
    <h2 class="panel-title">CV check</h2>
    <span class="text-[13px] font-semibold">{passed.length} of {checks.length} pass</span>
  </div>
  <div class="h-1.5 rounded-full bg-line" aria-hidden="true">
    <div class="h-full rounded-full bg-brand" style="width: {checks.length ? (passed.length / checks.length) * 100 : 0}%;"></div>
  </div>

  {#each todo as c (c.id)}
    <div class="flex items-start gap-2.5">
      <span class="mt-[7px] w-2 h-2 rounded-full bg-warn shrink-0" aria-hidden="true"></span>
      <div class="min-w-0 text-[13px] leading-snug">
        <p class="font-semibold">{c.title}</p>
        <p class="text-muted mt-0.5">{c.detail}</p>
        {#if c.id === 'length'}
          <button class="link" onclick={fitToOnePage}>Fit to one page</button>
        {:else}
          <button class="link" onclick={() => show(c)}>Show me</button>
        {/if}
      </div>
    </div>
  {/each}

  {#if todo.length === 0}
    <p class="text-[13px] font-semibold flex items-center gap-2"><span class="text-good"><Icon name="check" size={16} /></span> Everything passes. Ready to send.</p>
  {/if}

  {#if passed.length}
    {#if detailed}
      <ul class="flex flex-col gap-1.5 text-[13px] text-muted">
        {#each passed as c (c.id)}
          <li class="flex items-center gap-2"><span class="text-good shrink-0"><Icon name="check" size={15} /></span>{c.title}</li>
        {/each}
      </ul>
    {:else}
      <p class="text-[13px] text-muted leading-snug">Passing: {passed.map((c) => c.title.toLowerCase()).join(', ')}.</p>
    {/if}
  {/if}
</div>

<style>
  .link { margin-top: 2px; min-height: 28px; font-weight: 600; color: var(--brand-text); text-decoration: underline; text-underline-offset: 2px; }
</style>
