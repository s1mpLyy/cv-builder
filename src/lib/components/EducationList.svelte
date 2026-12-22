<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import EducationEntry from './EducationEntry.svelte';

  function addEducationEntry() {
    $cvStore.education = [
      ...$cvStore.education,
      {
        id: Date.now(),
        degree: 'Degree Title',
        field: 'Field of Study',
        institution: 'Institution Name',
        location: 'City, Country',
        from: 'Year',
        to: 'Year',
      },
    ];
  }
</script>

{#if $cvStore.education.length > 0}
  {#each $cvStore.education as entry (entry.id)}
    <EducationEntry {entry} />
  {/each}
{:else}
  <p class="italic opacity-50 text-center my-5 no-print">No education yet. Add one below.</p>
{/if}

<button class="add-btn-3d btn w-full mt-3 no-print" onclick={addEducationEntry}>
  + Add Education
</button>
