<script>
  import EntryTools from './EntryTools.svelte';
  import { plaintextPaste } from '$lib/actions/plaintextPaste.js';
  export let entry;

</script>

<div class="cv-entry relative">
  <EntryTools list="education" id={entry.id} label="education entry" />
  <div class="cv-entry-head flex justify-between items-start gap-2">
    <h4 class="editable font-semibold flex-1" contenteditable="true" use:plaintextPaste bind:innerHTML={entry.degree}></h4>
  </div>
  <p class="editable italic text-sm mb-0.5" contenteditable="true" use:plaintextPaste bind:innerHTML={entry.field}></p>
  <p class="editable text-sm font-medium mb-0.5" contenteditable="true" use:plaintextPaste bind:innerHTML={entry.institution}></p>
  <p class="editable text-sm opacity-80 mb-0.5" contenteditable="true" use:plaintextPaste bind:innerHTML={entry.location}></p>
  <p class="cv-date text-sm italic opacity-70">
    <span class="editable" contenteditable="true" use:plaintextPaste bind:innerHTML={entry.from}></span> –
    <span class="editable" contenteditable="true" use:plaintextPaste bind:innerHTML={entry.to}></span>
  </p>
</div>
