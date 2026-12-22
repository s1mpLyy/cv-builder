<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  import Icon from './Icon.svelte';

  // direction: 'col' for sidebar templates, 'row' for header templates.
  // icons = false: a plain text line split by dots, for templates without icons
  // (they read more cleanly in applicant tracking systems).
  let { direction = 'col', icons = true } = $props();
</script>

{#if icons}
  <div class={direction === 'row'
    ? 'flex flex-wrap items-center gap-x-5 gap-y-2'
    : 'flex flex-col gap-2.5'}>
    <span class="flex items-center gap-2 text-sm">
      <Icon name="mail" />
      <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.email}></span>
    </span>
    <span class="flex items-center gap-2 text-sm">
      <Icon name="phone" />
      <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.phone}></span>
    </span>
    <span class="flex items-center gap-2 text-sm">
      <Icon name="pin" />
      <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.location}></span>
    </span>
  </div>
{:else}
  <p class="flex flex-wrap justify-center items-baseline gap-x-2 text-sm m-0">
    <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.location}></span>
    <span aria-hidden="true">•</span>
    <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.email}></span>
    <span aria-hidden="true">•</span>
    <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.phone}></span>
  </p>
{/if}
