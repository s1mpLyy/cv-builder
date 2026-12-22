<script>
  import { cvStore } from '#lib/stores/cvStore.js';
  import { cvStyle } from '#lib/stores/styleStore.js';

  // class: optional extra classes (e.g. spacing tweaks from a template).
  let { class: className = '', children } = $props();

  let c = $derived($cvStore.headerColor);
  let style = $derived({
    rule: `color: ${c}; border-bottom: 2px solid ${c}; padding-bottom: 0.2em;`,
    caps: `color: ${c}; font-size: 0.8em; letter-spacing: 0.14em; text-transform: uppercase;`,
    band: `color: #fff; background: var(--cv-band-bg, ${c}); padding: 0.15em 0.55em; border-radius: 3px; display: inline-block;`,
    plain: `color: inherit; font-size: 1.1em;`,
  }[$cvStyle.headingStyle]);
</script>

<h3 class="cv-heading font-bold text-base mb-2.5 {className}" {style}>
  {@render children?.()}
</h3>
