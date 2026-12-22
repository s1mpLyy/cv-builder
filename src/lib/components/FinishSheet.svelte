<script>
  // "Check and download": the last look before the PDF. A side sheet, so
  // the real page stays visible beside it.
  import { cvStore } from '#lib/stores/cvStore.js';
  import { cvStyle } from '#lib/stores/styleStore.js';
  import { finishOpen, pageFit, showToast } from '#lib/stores/uiStore.js';
  import { exportCv, currentShareLink } from '#lib/agent/cvBridge.js';
  import CheckList from './CheckList.svelte';
  import Icon from './Icon.svelte';
  import Segmented from './Segmented.svelte';

  let { ondownload } = $props();

  const clean = (s) => String(s ?? '').replace(/<[^>]*>/g, '').replace(/[\\/:*?"<>|]/g, '').trim();
  // Follows the name on the CV until the visitor types their own.
  let typedName = $state(null);
  let fileName = $derived(typedName ?? `${clean($cvStore.name) || 'My'} CV`.replace(/\s+/g, '-'));

  const close = () => finishOpen.set(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(currentShareLink());
      showToast('Link copied. Anyone who opens it gets a copy of this CV.');
    } catch {
      showToast("Couldn't copy to the clipboard. Your browser may have blocked it.");
    }
  }

  function backup() {
    const blob = new Blob([JSON.stringify(exportCv(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${clean(fileName) || 'CV'}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast('Backup saved. Use Import to open it again later.');
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && close()} />

<aside class="no-print fixed inset-y-0 right-0 z-40 w-full sm:w-[440px] bg-paper border-l border-line shadow-[0_0_48px_rgba(21,23,26,.18)] overflow-y-auto text-ink" aria-label="Check and download">
  <div class="p-5 sm:p-6 flex flex-col gap-6">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="font-display text-[28px] leading-tight font-extrabold tracking-[-0.02em]">Almost ready to send.</h2>
        <p class="text-sm text-muted mt-1">{$pageFit.pages} page{$pageFit.pages > 1 ? 's' : ''}, {$cvStyle.paper === 'letter' ? 'US Letter' : 'A4'}. Fix what is worth a minute, or download as it is.</p>
      </div>
      <button class="icon-btn w-11 h-11" onclick={close} aria-label="Back to editing"><Icon name="close" size={18} /></button>
    </div>

    <div class="rounded-[14px] border border-line p-4">
      <CheckList detailed />
    </div>

    <div class="flex flex-col gap-3">
      <label class="panel-row">
        <span class="panel-label">File name</span>
        <span class="flex items-center gap-2">
          <input class="field h-12" type="text" bind:value={() => fileName, (v) => (typedName = v)} />
          <span class="text-sm text-muted">.pdf</span>
        </span>
      </label>
      <Segmented label="Paper" bind:value={$cvStyle.paper}
        options={[{ value: 'a4', label: 'A4' }, { value: 'letter', label: 'US Letter' }]} />
      <button class="btn btn-primary h-14 rounded-xl text-base" onclick={() => ondownload(clean(fileName))}>
        <Icon name="download" size={18} /> Download PDF
      </button>
      <p class="text-[13px] text-muted leading-snug">Your browser's print window opens. Choose <strong class="text-ink font-semibold">Save as PDF</strong> as the destination.</p>
      <div class="grid grid-cols-2 gap-2">
        <button class="btn btn-quiet h-12" onclick={copyLink}><Icon name="link" size={16} /> Copy link</button>
        <button class="btn btn-quiet h-12" onclick={backup}><Icon name="file" size={16} /> Save backup</button>
      </div>
    </div>
  </div>
</aside>
