<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  import ProfilePhoto from '#lib/components/ProfilePhoto.svelte';
  import ContactList from '#lib/components/ContactList.svelte';
  import MainSections from '#lib/components/MainSections.svelte';
</script>

<div class="min-h-full">
  <!-- Header band -->
  <header class="text-white flex flex-row items-center gap-6"
    style="background: var(--cv-band-bg, {$cvStore.headerColor}); padding: calc(var(--cv-pad-y) * 0.8) var(--cv-pad-x);">
    <ProfilePhoto size={112} />
    <div class="flex-1 text-left">
      <h1 class="editable text-3xl font-bold m-0" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.name}></h1>
      <h2 class="editable text-lg font-light opacity-90 m-0 mt-1" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.title}></h2>
      <div class="mt-3">
        <ContactList direction="row" />
      </div>
    </div>
  </header>

  <div class="cv-col" style="padding: var(--cv-pad-y) var(--cv-pad-x);">
    <MainSections gridTail />
  </div>
</div>
