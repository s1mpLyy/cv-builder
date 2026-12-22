<script>
  // One CV section, by id (a BUILTIN_SECTIONS key or "custom-<id>").
  import { cvStore, BUILTIN_SECTIONS } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  import CVSection from './CVSection.svelte';
  import WorkExperience from './WorkExperience.svelte';
  import EducationList from './EducationList.svelte';
  import ProjectList from './ProjectList.svelte';
  import CertificationList from './CertificationList.svelte';
  import ToolsSection from './ToolsSection.svelte';
  import LanguageList from './LanguageList.svelte';
  import CustomSection from './CustomSection.svelte';

  let { id } = $props();

  let empty =
    $derived((id === 'projects' && !$cvStore.projects?.length) ||
    (id === 'certifications' && !$cvStore.certifications?.length) ||
    (id === 'skills' && !$cvStore.tools?.length) ||
    (id === 'languages' && !$cvStore.languages?.length));
</script>

<!-- Empty optional sections stay editable on screen but drop out of the PDF.
     data-cv-section lets the outline and the CV check scroll to a section. -->
<div data-cv-section={id} class={{ 'no-print': empty }}>
  {#if id.startsWith('custom-')}
    <CustomSection id={$cvStore.customSections.find((c) => `custom-${c.id}` === id)?.id} />
  {:else if id === 'summary'}
    <CVSection title={BUILTIN_SECTIONS.summary}>
      <p class="editable leading-relaxed text-sm" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.summary}></p>
    </CVSection>
  {:else if id === 'experience'}
    <CVSection title={BUILTIN_SECTIONS.experience}><WorkExperience /></CVSection>
  {:else if id === 'projects'}
    <CVSection title={BUILTIN_SECTIONS.projects}><ProjectList /></CVSection>
  {:else if id === 'education'}
    <CVSection title={BUILTIN_SECTIONS.education}><EducationList /></CVSection>
  {:else if id === 'certifications'}
    <CVSection title={BUILTIN_SECTIONS.certifications}><CertificationList /></CVSection>
  {:else if id === 'skills'}
    <CVSection title={BUILTIN_SECTIONS.skills}><ToolsSection /></CVSection>
  {:else if id === 'languages'}
    <CVSection title={BUILTIN_SECTIONS.languages}><LanguageList /></CVSection>
  {/if}
</div>
