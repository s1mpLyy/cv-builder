<script>
  // The CV Generator mark: a sheet of paper on a dark tile, two indigo lines
  // of text. Pure SVG so it stays crisp; fixed colours so it reads the same
  // in light and dark mode.
  let { size = 32 } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" class="shrink-0">
  <rect width="32" height="32" rx="8" fill="#15171A" />
  <path d="M10 9h8l4 4v10H10z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
  <path d="M13 16h6M13 19.5h4" stroke="#A5B4FC" stroke-width="2" stroke-linecap="round" />
</svg>
