<script>
  import { updateEntry } from '#lib/stores/cvStore.js';
  import EntryTools from './EntryTools.svelte';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  let { entry } = $props();
  const set = (field) => (value) => updateEntry('certifications', entry.id, field, value);
</script>

<div class="cv-entry relative">
  <EntryTools list="certifications" id={entry.id} label="certification" />
  <div class="flex justify-between items-start gap-2">
    <h4 class="editable font-semibold text-sm flex-1" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.name, set('name')}></h4>
  </div>
  <p class="text-sm opacity-80">
    <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.issuer, set('issuer')}></span>
    <span aria-hidden="true">·</span>
    <span class="editable italic opacity-80" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.date, set('date')}></span>
  </p>
</div>
