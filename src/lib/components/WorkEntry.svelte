<script>
  import { updateEntry } from '#lib/stores/cvStore.js';
  import EntryTools from './EntryTools.svelte';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  let { entry } = $props();
  const set = (field) => (value) => updateEntry('workEntries', entry.id, field, value);
</script>

<div class="cv-entry relative">
  <EntryTools list="workEntries" id={entry.id} label="role" />
  <div class="cv-entry-head flex justify-between items-start gap-2">
    <h4 class="editable font-semibold flex-1" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.title, set('title')}></h4>
  </div>
  <p class="cv-date editable italic text-sm opacity-70 mb-1.5" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.date, set('date')}></p>
  <p class="editable text-sm leading-relaxed" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.description, set('description')}></p>
</div>
