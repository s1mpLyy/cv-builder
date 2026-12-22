<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';

  // align: 'center' | 'left'
  let { align = 'center', nameClass = 'text-2xl font-bold', titleClass = 'text-lg opacity-70 font-normal' } = $props();
</script>

<div class={align === 'center' ? 'text-center' : ''}>
  <h1 class="editable {nameClass} m-0" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.name}></h1>
  <h2 class="editable {titleClass} m-0" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.title}
    style="color: {$cvStore.headerColor};"></h2>
</div>
