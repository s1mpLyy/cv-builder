<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';

  function addLanguage() {
    $cvStore.languages = [
      ...$cvStore.languages,
      { id: Date.now(), name: 'Language Name', proficiency: 'Proficiency Level' },
    ];
  }
  function removeLanguage(index) {
    $cvStore.languages = $cvStore.languages.filter((_, i) => i !== index);
  }
</script>

<ul class="list-none p-0 m-0 flex flex-col gap-1.5">
  {#each $cvStore.languages as language, index (language.id)}
    <li class="flex items-center justify-between text-sm">
      <span class="flex items-center flex-1 min-w-0">
        <span class="editable" contenteditable="true" {@attach plaintextPaste}
          bind:innerHTML={language.name}
          onblur={(e) => { $cvStore.languages[index].name = e.target.innerHTML; }}></span>
        <span class="mx-2 opacity-40">—</span>
        <span class="editable italic opacity-80" contenteditable="true" {@attach plaintextPaste}
          bind:innerHTML={language.proficiency}
          onblur={(e) => { $cvStore.languages[index].proficiency = e.target.innerHTML; }}></span>
      </span>
      <button class="remove-btn w-5 h-5 text-xs ml-2 no-print" onclick={() => removeLanguage(index)} aria-label="Remove language">×</button>
    </li>
  {/each}
</ul>
<button class="add-btn-3d btn text-sm py-1.5 mt-2 no-print w-full" onclick={addLanguage}>
  + Add Language
</button>
