<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  import ProfilePhoto from '#lib/components/ProfilePhoto.svelte';
  import ContactList from '#lib/components/ContactList.svelte';
  import MainSections from '#lib/components/MainSections.svelte';
</script>

<div class="cv-col min-h-full w-full" style="padding: var(--cv-pad-y) var(--cv-pad-x);">
  <!-- Left-aligned masthead over a quiet rule; the photo is optional and
       leaves the PDF when none is uploaded. -->
  <header class="flex items-center gap-6 pb-4 border-b" style="border-color: {$cvStore.headerColor}40;">
    <div class="flex-1 min-w-0">
      <h1 class="editable text-4xl font-bold tracking-tight m-0" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.name}></h1>
      <h2 class="editable text-lg font-semibold m-0 mt-1" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.title} style="color: {$cvStore.headerColor};"></h2>
      <div class="mt-3">
        <ContactList direction="row" />
      </div>
    </div>
    <div class={{ 'no-print': !$cvStore.profileImage }}>
      <ProfilePhoto size={96} />
    </div>
  </header>

  <MainSections gridTail />
</div>
