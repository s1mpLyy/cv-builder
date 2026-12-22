<script>
  // How full the page is, and how many pages the CV runs to.
  import { pageFit } from '#lib/stores/uiStore.js';

  let pages = $derived($pageFit.pages);
  let pct = $derived(Math.round($pageFit.ratio * 100));
  let over = $derived(pages > 1);
  let onLast = $derived(Math.round(($pageFit.ratio - (pages - 1)) * 100));
</script>

<div class="flex items-center gap-2.5 whitespace-nowrap text-[13px]" role="status" aria-label="Page length">
  <span class="font-semibold">{pages} page{pages > 1 ? 's' : ''}</span>
  <span class="w-16 h-1.5 rounded-full bg-line overflow-hidden" aria-hidden="true">
    <span class="block h-full rounded-full {over ? 'bg-warn' : 'bg-ink'}" style="width: {over ? 100 : Math.min(100, pct)}%;"></span>
  </span>
  <span class="text-muted">{over ? `${onLast}% onto page ${pages}` : `${pct}% full`}</span>
</div>
