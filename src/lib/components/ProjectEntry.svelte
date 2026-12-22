<script>
  import { cvStore, updateEntry } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  import EntryTools from './EntryTools.svelte';
  let { entry } = $props();
  const set = (field) => (value) => updateEntry('projects', entry.id, field, value);
</script>

<div class="cv-entry relative">
  <EntryTools list="projects" id={entry.id} label="project" />
  <div class="flex justify-between items-start gap-2">
    <h4 class="editable font-semibold flex-1" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.name, set('name')}></h4>
  </div>
  <p class="text-sm italic opacity-70 mb-1.5">
    <span class="editable" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.date, set('date')}></span>
    <span aria-hidden="true">·</span>
    <span class="editable not-italic" style="color: {$cvStore.headerColor};" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.link, set('link')}></span>
  </p>
  <p class="editable text-sm leading-relaxed" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={() => entry.description, set('description')}></p>
</div>
