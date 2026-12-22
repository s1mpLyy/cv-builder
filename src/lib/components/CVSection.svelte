<script>
  import SectionHeading from './SectionHeading.svelte';

  // `heading` (a snippet) replaces the plain-text title, e.g. to make it editable.
  let { title = '', heading, children } = $props();
</script>

<section class="cv-section">
  <SectionHeading>
    {#if heading}{@render heading()}{:else}{title}{/if}
  </SectionHeading>
  {@render children?.()}
</section>
