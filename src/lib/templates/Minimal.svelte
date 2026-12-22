<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  import ContactList from '#lib/components/ContactList.svelte';
  import MainSections from '#lib/components/MainSections.svelte';
</script>

<div class="cv-col min-h-full max-w-3xl mx-auto w-full" style="padding: calc(var(--cv-pad-y) * 1.2) calc(var(--cv-pad-x) * 1.3);">
  <!-- Masthead -->
  <header class="text-center pb-5 border-b" style="border-color: {$cvStore.headerColor}33;">
    <h1 class="editable text-4xl font-light tracking-wide m-0" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.name}></h1>
    <h2 class="editable text-base uppercase tracking-[0.2em] opacity-70 m-0 mt-2" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.title} style="color: {$cvStore.headerColor};"></h2>
    <div class="mt-4 flex justify-center">
      <ContactList direction="row" />
    </div>
  </header>

  <MainSections gridTail />
</div>
