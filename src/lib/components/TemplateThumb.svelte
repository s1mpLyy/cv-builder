<script>
  // A schematic miniature of a template, drawn with the given accent.
  let { template = 'clean', accent = '#0b6b48', dense = false } = $props();

  let side = $derived(template === 'classic' || template === 'classicRight');
  let band = $derived(template === 'header');
  let centred = $derived(template === 'minimal' || template === 'harvard');
  const bars = [100, 92, 60, 0, 96, 84, 90, 48, 0, 88, 70, 94, 0, 80, 96, 56, 0, 90, 64];
</script>

<span class={['thumb', { row: side, reverse: template === 'classicRight' }]} aria-hidden="true">
  <span class={['head', { centred }]} style="{side ? `width: 34%; background: ${accent}1f;` : band ? `background: ${accent};` : ''}">
    {#if side}<span class="photo" style="background: {accent};"></span>{/if}
    <span class="name" style="background: {band ? '#fff' : '#15171a'};"></span>
    <span class="sub" style="background: {band ? '#ffffffb0' : accent};"></span>
  </span>
  <span class={['body', { dense }]}>
    <span class="h" style="background: {accent};"></span>
    {#each bars as w}
      {#if w}<span class="l" style="width: {w}%;"></span>{:else}<span class="h gap" style="background: {accent};"></span>{/if}
    {/each}
  </span>
</span>

<style>
  .thumb { display: flex; flex-direction: column; width: 100%; aspect-ratio: 210 / 297; background: #fff; overflow: hidden; border-radius: 4px; }
  .thumb.row { flex-direction: row; }
  .thumb.row.reverse { flex-direction: row-reverse; }
  .head { display: flex; flex-direction: column; gap: 6%; padding: 9% 8% 6%; flex: none; box-sizing: border-box; }
  .thumb.row .head { gap: 5px; padding: 12% 5%; align-items: center; }
  .head.centred { align-items: center; }
  .photo { width: 46%; aspect-ratio: 1; border-radius: 50%; opacity: 0.85; }
  .name { width: 62%; height: 6px; border-radius: 2px; }
  .sub { width: 40%; height: 3px; border-radius: 2px; }
  .thumb.row .name { width: 80%; height: 4px; }
  .thumb.row .sub { width: 56%; }
  .body { display: flex; flex-direction: column; justify-content: space-between; flex: 1 1 0; padding: 5% 8% 9%; min-width: 0; min-height: 0; }
  .body.dense { padding-bottom: 30%; }
  .h { width: 30%; height: 3px; border-radius: 2px; }
  .h.gap { width: 36%; }
  .l { height: 2px; background: #d9dcd6; }
</style>
