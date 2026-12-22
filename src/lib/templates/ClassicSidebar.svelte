<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import ProfilePhoto from '#lib/components/ProfilePhoto.svelte';
  import NameTitle from '#lib/components/NameTitle.svelte';
  import ContactList from '#lib/components/ContactList.svelte';
  import CVSection from '#lib/components/CVSection.svelte';
  import MainSections from '#lib/components/MainSections.svelte';

  // reverse: put the sidebar on the right instead of the left.
  let { reverse = false } = $props();

  // Sections drawn in the sidebar rather than the main column.
  const SIDEBAR = ['skills', 'languages'];
</script>

<div class="flex {reverse ? 'flex-row-reverse' : 'flex-row'} min-h-full">
  <aside class="cv-col w-1/3 shrink-0 flex flex-col"
    style="background: var(--cv-side-bg, {$cvStore.accentColor}); padding: var(--cv-pad-y) 1.5rem;">
    <div class="flex flex-col items-center gap-3">
      <ProfilePhoto size={132} />
      <NameTitle />
    </div>

    <CVSection title="Contact">
      <ContactList direction="col" />
    </CVSection>

    <MainSections exclude={$cvStore.sectionOrder.filter((id) => !SIDEBAR.includes(id))} />
  </aside>

  <main class="cv-col w-2/3 min-w-0" style="padding: var(--cv-pad-y) var(--cv-pad-x);">
    <MainSections exclude={SIDEBAR} />
  </main>
</div>
