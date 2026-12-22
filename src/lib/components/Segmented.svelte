<script>
  // A labelled segmented control (radio group drawn as a pill track).
  // options: [{ value, label }]
  let { label, options = [], value = $bindable() } = $props();

  const id = $props.id();
</script>

<div class="panel-row">
  <span class="panel-label" id={id}>{label}</span>
  <div class="flex gap-1 p-1 rounded-[10px] bg-line" role="radiogroup" aria-labelledby={id}>
    {#each options as o}
      <button
        type="button"
        role="radio"
        aria-checked={value === o.value}
        class="flex-1 min-w-0 min-h-[36px] px-1 rounded-[7px] text-[13px] font-medium text-ink transition-colors
          {value === o.value ? 'bg-paper shadow-sm' : 'hover:bg-paper/50'}"
        onclick={() => (value = o.value)}
      >{o.label}</button>
    {/each}
  </div>
</div>
