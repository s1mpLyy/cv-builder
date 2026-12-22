<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { cvStyle } from '#lib/stores/styleStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';

  let c = $derived($cvStore.headerColor);
  let mode = $derived($cvStyle.skillStyle);
  const levels = [1, 2, 3, 4, 5];

  function setName(index, value) {
    $cvStore.tools[index] = { ...$cvStore.tools[index], name: value };
  }
  function setLevel(index, level) {
    $cvStore.tools[index] = { ...$cvStore.tools[index], level };
  }
  function remove(index) {
    $cvStore.tools = $cvStore.tools.filter((_, i) => i !== index);
  }
  function add() {
    $cvStore.tools = [...$cvStore.tools, { name: 'New skill', level: 3 }];
  }
</script>

<!-- Non-tag styles flow into as many columns as fit: one in a sidebar,
     several across a full-width main column. -->
<div class={mode === 'tags' ? 'flex flex-wrap gap-1.5 mb-3' : 'skill-grid mb-3'}>
  {#each $cvStore.tools as tool, index}
    {#if mode === 'tags'}
      <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm"
        style="background-color: {c}14; color: {c};">
        <span class="editable" contenteditable="true" {@attach plaintextPaste}
          bind:innerHTML={tool.name} onblur={(e) => setName(index, e.target.innerHTML)}></span>
        <button class="remove-btn w-4 h-4 text-xs no-print" onclick={() => remove(index)} aria-label="Remove skill">×</button>
      </span>
    {:else}
      <div class="text-sm flex {mode === 'bars' ? 'flex-col gap-1' : 'items-center justify-between gap-2'}">
        <span class="flex items-center gap-1.5 min-w-0">
          {#if mode === 'list'}<span aria-hidden="true" style="color: {c};">•</span>{/if}
          <span class="editable" contenteditable="true" {@attach plaintextPaste}
            bind:innerHTML={tool.name} onblur={(e) => setName(index, e.target.innerHTML)}></span>
          <button class="remove-btn w-4 h-4 text-xs no-print ml-auto" onclick={() => remove(index)} aria-label="Remove skill">×</button>
        </span>
        {#if mode !== 'list'}
          <span class="flex {mode === 'bars' ? 'gap-0.5' : 'gap-1'}" role="group" aria-label="Skill level">
            {#each levels as n}
              <button
                class="skill-level {mode === 'bars' ? 'h-1.5 flex-1 first:rounded-l-full last:rounded-r-full' : 'w-2 h-2 rounded-full'}"
                style="background-color: {n <= tool.level ? c : c + '2e'};"
                onclick={() => setLevel(index, n)}
                aria-label="Set level {n} of 5"
                aria-pressed={n <= tool.level}
              ></button>
            {/each}
          </span>
        {/if}
      </div>
    {/if}
  {/each}
</div>

<button class="add-btn-3d btn text-sm py-1.5 w-full no-print" onclick={add}>
  + Add Skill
</button>

<style>
  .skill-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.5rem 1.5rem; }
  .skill-level { padding: 0; border: 0; cursor: pointer; }
  .skill-level:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
</style>
