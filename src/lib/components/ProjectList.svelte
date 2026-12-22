<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import ProjectEntry from './ProjectEntry.svelte';

  let projects = $derived(Array.isArray($cvStore.projects) ? $cvStore.projects : []);

  function addProject() {
    $cvStore.projects = [
      ...projects,
      {
        id: Date.now(),
        name: 'Project Name',
        link: 'Link (optional)',
        date: 'Year',
        description: 'Click here to describe what you built, the tech you used, and the result.',
      },
    ];
  }
</script>

{#if projects.length > 0}
  {#each projects as entry (entry.id)}
    <ProjectEntry {entry} />
  {/each}
{:else}
  <p class="italic opacity-50 text-center my-5 no-print">No projects yet. Add one below. Empty sections are left out of the PDF.</p>
{/if}

<button class="add-btn-3d btn w-full mt-3 no-print" onclick={addProject}>
  + Add Project
</button>
