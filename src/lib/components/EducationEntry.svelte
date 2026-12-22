<script>
  import { updateEntry } from '#lib/stores/cvStore.js';
  import EntryTools from './EntryTools.svelte';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  let { entry } = $props();
  const set = (field) => (value) => updateEntry('education', entry.id, field, value);
</script>

<div class="cv-entry relative">
  <EntryTools list="education" id={entry.id} label="education entry" />
  <div class="cv-entry-head flex justify-between items-start gap-2">
    <h4 class="editable font-semibold flex-1" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.degree, set('degree')}></h4>
  </div>
  <p class="editable italic text-sm mb-0.5" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.field, set('field')}></p>
  <p class="editable text-sm font-medium mb-0.5" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.institution, set('institution')}></p>
  <p class="editable text-sm opacity-80 mb-0.5" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.location, set('location')}></p>
  <p class="cv-date text-sm italic opacity-70">
    <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.from, set('from')}></span> –
    <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.to, set('to')}></span>
  </p>
</div>
