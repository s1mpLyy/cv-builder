<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import CertificationEntry from './CertificationEntry.svelte';

  let certifications = $derived(Array.isArray($cvStore.certifications) ? $cvStore.certifications : []);

  function addCertification() {
    $cvStore.certifications = [
      ...certifications,
      {
        id: Date.now(),
        name: 'Certification Name',
        issuer: 'Issuing Organization',
        date: 'Year',
      },
    ];
  }
</script>

{#if certifications.length > 0}
  {#each certifications as entry (entry.id)}
    <CertificationEntry {entry} />
  {/each}
{:else}
  <p class="italic opacity-50 text-center my-5 no-print">No certifications yet. Add one below. Empty sections are left out of the PDF.</p>
{/if}

<button class="add-btn-3d btn w-full mt-3 no-print" onclick={addCertification}>
  + Add Certification
</button>
