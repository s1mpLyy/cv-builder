<script>
  // Renders the CV's sections in the user's chosen order, skipping hidden
  // ones and any the template draws elsewhere (e.g. a sidebar).
  import { cvStore } from '#lib/stores/cvStore.js';
  import SectionBlock from './SectionBlock.svelte';

  // gridTail: set the short sections that end the CV side by side in columns,
  // as full-width templates did before sections became reorderable.
  let { exclude = [], gridTail = false } = $props();

  const SHORT = ['skills', 'languages', 'certifications'];


  function trailingShort(list) {
    let i = list.length;
    while (i > 0 && SHORT.includes(list[i - 1])) i--;
    // A single trailing section gains nothing from columns.
    return list.length - i >= 2 ? i : list.length;
  }
  let ids = $derived($cvStore.sectionOrder.filter(
    (id) => !exclude.includes(id) && !$cvStore.hiddenSections.includes(id)
  ));
  let tailStart = $derived(gridTail ? trailingShort(ids) : ids.length);
  let head = $derived(ids.slice(0, tailStart));
  let tail = $derived(ids.slice(tailStart));
</script>

{#each head as id (id)}
  <SectionBlock {id} />
{/each}
{#if tail.length}
  <div class="grid gap-x-8 gap-y-4" style="grid-template-columns: repeat({tail.length}, minmax(0, 1fr));">
    {#each tail as id (id)}
      <SectionBlock {id} />
    {/each}
  </div>
{/if}
