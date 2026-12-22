<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import WorkEntry from './WorkEntry.svelte';

  function addWorkEntry() {
    $cvStore.workEntries = [
      ...$cvStore.workEntries,
      {
        id: Date.now(),
        title: 'Job Title - Company Name',
        date: 'Duration',
        description: 'Click here to describe your responsibilities and achievements in this role.',
      },
    ];
  }
</script>

{#if $cvStore.workEntries.length > 0}
  {#each $cvStore.workEntries as entry (entry.id)}
    <WorkEntry {entry} />
  {/each}
{:else}
  <p class="italic opacity-50 text-center my-5 no-print">No work experience yet. Add one below.</p>
{/if}

<button class="add-btn-3d btn w-full mt-3 no-print" onclick={addWorkEntry}>
  + Add Work Experience
</button>
