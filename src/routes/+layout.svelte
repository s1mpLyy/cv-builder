<script>
  import '../app.css';
  import { onMount } from 'svelte';

  let { children } = $props();

  // Performance optimization: preload critical resources
  onMount(() => {
    // Preload fonts for better performance
    const fontPreload = document.createElement('link');
    fontPreload.rel = 'preload';
    fontPreload.href = 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2';
    fontPreload.as = 'font';
    fontPreload.type = 'font/woff2';
    fontPreload.crossOrigin = 'anonymous';
    document.head.appendChild(fontPreload);
    
    // Add structured data for website navigation
    const navigationStructuredData = {
      "@context": "https://schema.org",
      "@type": "SiteNavigationElement",
      "name": "CV Maker Navigation",
      "url": "https://s1mplyy.github.io/cv-builder/"
    };
    
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(navigationStructuredData);
    document.head.appendChild(script);
  });
</script>

<main>
  {@render children?.()}
</main>

<style>
  :global(html) {
    /* Improve font rendering */
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }
  
  :global(body) {
    /* Better scrolling on mobile */
    -webkit-overflow-scrolling: touch;
  }
  
  /* Accessibility improvements */
  :global(*:focus-visible) {
    outline: 2px solid #4338CA;
    outline-offset: 2px;
  }
  
  /* Performance: Contain layout shifts */
  :global(img) {
    height: auto;
    max-width: 100%;
  }
</style> 