<script>
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';
  import ContentPanel from '#lib/components/ContentPanel.svelte';
  import DesignPanel from '#lib/components/DesignPanel.svelte';
  import CheckList from '#lib/components/CheckList.svelte';
  import FitMeter from '#lib/components/FitMeter.svelte';
  import StartScreen from '#lib/components/StartScreen.svelte';
  import FinishSheet from '#lib/components/FinishSheet.svelte';
  import ClassicSidebar from '#lib/templates/ClassicSidebar.svelte';
  import ModernHeader from '#lib/templates/ModernHeader.svelte';
  import Minimal from '#lib/templates/Minimal.svelte';
  import Clean from '#lib/templates/Clean.svelte';
  import Harvard from '#lib/templates/Harvard.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import Logo from '#lib/components/Logo.svelte';
  import ImportDialog from '#lib/components/ImportDialog.svelte';
  import { importNotice, undoImport, importFromHash, installAgentApi } from '#lib/agent/cvBridge.js';
  import { loadSaved } from '#lib/stores/persisted.js';
  import { cvStore, resetCv, clearCv, cvHistory } from '#lib/stores/cvStore.js';
  import { selectedFont, headingFont } from '#lib/stores/fontStore.js';
  import { selectedTemplate } from '#lib/stores/templateStore.js';
  import { cvStyle, resetStyle, styleVars } from '#lib/stores/styleStore.js';
  import { darkMode } from '#lib/stores/themeStore.js';
  import { started, startOpen, finishOpen, mobilePanel, pageFit, toast } from '#lib/stores/uiStore.js';
  import { fontFamily } from '#lib/config/fonts.js';
  import { loadFont } from '#lib/utils/fontLoader.js';
  import { backgroundVars } from '#lib/utils/background.js';
  import { measureFit, fitToOnePage } from '#lib/utils/fit.js';
  import { checkCv } from '#lib/utils/cvCheck.js';

  const templates = {
    clean: { component: Clean, props: {} },
    classic: { component: ClassicSidebar, props: {} },
    classicRight: { component: ClassicSidebar, props: { reverse: true } },
    header: { component: ModernHeader, props: {} },
    minimal: { component: Minimal, props: {} },
    harvard: { component: Harvard, props: {} },
  };

  // Undo/redo shortcuts. Inside a text field the browser's own undo keeps
  // working letter by letter; elsewhere they step through cvHistory.
  let mod = $state('Ctrl');
  onMount(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) mod = '⌘';
  });

  function onShortcut(e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t?.isContentEditable || t?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    if ($startOpen) return;
    const key = e.key.toLowerCase();
    if (key === 'z' && !e.shiftKey) cvHistory.undo();
    else if ((key === 'z' && e.shiftKey) || (key === 'y' && e.ctrlKey && !e.shiftKey)) cvHistory.redo();
    else return;
    e.preventDefault();
  }

  let current = $derived(templates[$selectedTemplate] || templates.clean);
  let cvVars = $derived(`${styleVars($cvStyle)}; --cv-head-font: ${fontFamily($headingFont)}; ${backgroundVars($cvStore, $cvStyle)}`);
  let pageSize = $derived($cvStyle.paper === 'letter' ? 'letter' : 'A4');
  // Built by concatenation so the Svelte parser doesn't read it as a <style> block.
  let pageCss = $derived('<' + `style>@media print { @page { size: ${pageSize}; margin: 0; } }</` + 'style>');

  // ---- Zoom: the paper is a fixed size and is scaled to fit the desk -------
  let deskWidth = $state(0);
  let zoom = $state(null); // null = fit the width (never above 100%)
  let paperWidth = $derived($cvStyle.paper === 'letter' ? 816 : 793.7);
  let fitScale = $derived(deskWidth ? Math.min(1, deskWidth / paperWidth) : 1);
  let scale = $derived(zoom ?? fitScale);
  const stepZoom = (d) => (zoom = Math.min(2, Math.max(0.3, Math.round((scale + d) * 10) / 10)));

  // ---- Page fit: re-measure whenever anything that lays out the CV changes --
  let mounted = false;
  let frame;
  function scheduleMeasure() {
    if (!mounted) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measureFit);
  }
  $effect(() => {
    // Read each store so the effect depends on it.
    void [$cvStore, $cvStyle, $selectedTemplate, $selectedFont, $headingFont];
    scheduleMeasure();
  });
  let openChecks = $derived(checkCv($cvStore, $pageFit).filter((c) => !c.ok).length);

  let importDialog = $state();
  let menu = $state();

  // Load the saved fonts (only Inter ships with the page).
  onMount(() => {
    loadSaved();
    mounted = true;
    loadFont($selectedFont).catch(() => {});
    loadFont($headingFont).catch(() => {});
    // AI agents: `#cv=` links and window.cvGenerator (documented in /llms.txt).
    installAgentApi(exportToPDF);
    // A resume link is its own starting point: skip the start screen.
    if (/^#cv(-url)?=/.test(location.hash)) started.set(true);
    else if (!$started) startOpen.set(true);
    importFromHash();
    window.addEventListener('hashchange', importFromHash);

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(document.getElementById('cv'));
    document.fonts?.addEventListener?.('loadingdone', scheduleMeasure);
    scheduleMeasure();
    return () => {
      window.removeEventListener('hashchange', importFromHash);
      observer.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', scheduleMeasure);
    };
  });

  // Export via the browser's native print → "Save as PDF". This is
  // template-agnostic and produces crisp, selectable, multi-page output.
  // Print styles (@media print in app.css) hide editor chrome and size #cv to
  // the chosen paper; the @page size above follows the same setting. The
  // document title becomes the suggested file name.
  function exportToPDF(fileName) {
    const previousTitle = document.title;
    const safeName = ($cvStore.name || 'CV').replace(/<[^>]*>/g, '').trim() || 'CV';
    document.title = typeof fileName === 'string' && fileName.trim() ? fileName.trim() : `${safeName} - CV`;
    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
  }

  const closeMenu = () => menu && (menu.open = false);

  // Swap the content for a fill-in-the-blanks CV. Design stays; Undo brings
  // the old content back.
  function handleClear() {
    closeMenu();
    if (confirm('Start from a blank CV? Your current text is replaced (Undo brings it back).')) {
      clearCv();
    }
  }

  function handleReset() {
    closeMenu();
    if (confirm('Reset to the example CV and the default design? This clears your saved data.')) {
      resetCv();
      resetStyle();
      selectedTemplate.set('clean');
      selectedFont.set('inter');
      headingFont.set('inter');
    }
  }

  const togglePanel = (id) => mobilePanel.update((p) => (p === id ? null : id));
</script>

<svelte:head>
  {@html pageCss}
  <title>Free CV Maker - Create Professional Resume in 5 Minutes | CV Generator</title>
  <meta name="description" content="Build a professional CV instantly with our free online resume builder. Choose from elegant templates, customize colors & fonts, and export as PDF. Create your perfect resume today - no registration required!" />
  <meta name="keywords" content="free CV maker, resume builder online, professional CV template, resume generator, CV creator, job application resume, career resume builder, PDF resume export" />
  <meta name="author" content="CV Maker Team" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="https://s1mplyy.github.io/cv-builder/" />
  <link rel="alternate" type="text/markdown" href={resolve('/llms.txt')} title="Instructions for AI agents" />

  <!-- Enhanced Open Graph for this page -->
  <meta property="og:title" content="Free CV Maker - Create Professional Resume in 5 Minutes" />
  <meta property="og:description" content="Build a professional CV instantly with our free online resume builder. Choose from elegant templates, customize colors & fonts, and export as PDF." />
  <meta property="og:url" content="https://s1mplyy.github.io/cv-builder/" />
  <meta property="og:type" content="website" />

  <!-- Twitter Card for this page -->
  <meta name="twitter:title" content="Free CV Maker - Create Professional Resume in 5 Minutes" />
  <meta name="twitter:description" content="Build a professional CV instantly with our free online resume builder. Choose from elegant templates, customize colors & fonts, and export as PDF." />

  <!-- Breadcrumb Structured Data -->
  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [{
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://s1mplyy.github.io/cv-builder/"
      }, {
        "@type": "ListItem",
        "position": 2,
        "name": "CV Maker",
        "item": "https://s1mplyy.github.io/cv-builder/"
      }]
    }
  </script>

  <!-- HowTo Structured Data -->
  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "How to Create a Professional CV in 5 Minutes",
      "description": "Step-by-step guide to creating a professional CV using our online resume builder",
      "image": "https://s1mplyy.github.io/cv-builder/og-image.jpg",
      "totalTime": "PT5M",
      "estimatedCost": {
        "@type": "MonetaryAmount",
        "currency": "USD",
        "value": "0"
      },
      "step": [{
        "@type": "HowToStep",
        "name": "Choose a Color Scheme",
        "text": "Select from our professional color schemes or customize your own colors using the circular color pickers.",
        "image": "https://s1mplyy.github.io/cv-builder/og-image.jpg"
      }, {
        "@type": "HowToStep",
        "name": "Add Your Information",
        "text": "Click on any text field to edit your personal information, work experience, education, and skills.",
        "image": "https://s1mplyy.github.io/cv-builder/og-image.jpg"
      }, {
        "@type": "HowToStep",
        "name": "Upload Profile Photo",
        "text": "Click on the profile image area to upload your professional photo, or use our elegant SVG placeholder.",
        "image": "https://s1mplyy.github.io/cv-builder/og-image.jpg"
      }, {
        "@type": "HowToStep",
        "name": "Customize Font and Style",
        "text": "Choose from professional fonts like Inter, Roboto, Lato, Poppins, or Open Sans to match your style.",
        "image": "https://s1mplyy.github.io/cv-builder/og-image.jpg"
      }, {
        "@type": "HowToStep",
        "name": "Export as PDF",
        "text": "Click the 'Export as PDF' button to download your professional CV in high-quality PDF format.",
        "image": "https://s1mplyy.github.io/cv-builder/og-image.jpg"
      }]
    }
  </script>
</svelte:head>

<svelte:window onclick={(e) => menu?.open && !menu.contains(e.target) && closeMenu()} onkeydown={onShortcut} />

<div class="min-h-screen flex flex-col bg-desk text-ink">
  <header class="no-print sticky top-0 z-30 bg-paper border-b border-line flex items-center gap-1.5 sm:gap-3 px-3 sm:px-5 h-[60px]">
    <a href={resolve('/')} class="flex items-center gap-2.5 no-underline text-inherit mr-1" aria-label="CV Generator home">
      <Logo />
      <span class="hidden sm:inline font-display text-base font-extrabold whitespace-nowrap">CV Generator</span>
    </a>

    <button class="btn btn-ghost w-11 px-0" onclick={cvHistory.undo} disabled={!$cvHistory.canUndo} aria-label="Undo" title="Undo ({mod}+Z)" aria-keyshortcuts="Control+Z Meta+Z">
      <Icon name="undo" size={18} />
    </button>
    <button class="btn btn-ghost w-11 px-0" onclick={cvHistory.redo} disabled={!$cvHistory.canRedo} aria-label="Redo" title="Redo ({mod === 'Ctrl' ? 'Ctrl+Y' : '⌘+Shift+Z'})" aria-keyshortcuts="Control+Y Control+Shift+Z Meta+Shift+Z">
      <Icon name="redo" size={18} />
    </button>
    <span class="hidden md:inline text-[13px] text-muted whitespace-nowrap" title="Your CV is saved in this browser. Nothing is uploaded.">Saved on this device</span>

    <span class="flex-1"></span>

    <div class="hidden xl:flex items-center h-11 px-3 rounded-[10px] border border-line"><FitMeter /></div>

    <button class="btn btn-ghost w-11 px-0" onclick={() => darkMode.update((v) => !v)} aria-label="Toggle dark mode" title="Toggle dark mode">
      <Icon name={$darkMode ? 'sun' : 'moon'} size={18} />
    </button>
    <button class="btn btn-quiet hidden md:inline-flex" onclick={() => startOpen.set(true)}>Templates</button>
    <button class="btn btn-quiet hidden md:inline-flex" onclick={() => importDialog.open()} title="Import a resume from Word (.docx) or JSON from an AI assistant">Import</button>

    <details class="relative" bind:this={menu}>
      <summary class="btn btn-ghost w-11 px-0 list-none cursor-pointer" aria-label="More"><Icon name="menu" size={18} /></summary>
      <div class="absolute right-0 top-[calc(100%+6px)] w-60 p-1.5 rounded-xl bg-paper border border-line shadow-[0_12px_32px_rgba(21,23,26,.16)] flex flex-col z-40">
        <button class="menu-item md:hidden" onclick={() => { closeMenu(); startOpen.set(true); }}>Templates</button>
        <button class="menu-item md:hidden" onclick={() => { closeMenu(); importDialog.open(); }}>Import</button>
        <a class="menu-item" href={resolve('/ai')}>Fill in with an AI assistant</a>
        <button class="menu-item" aria-label="Start blank" onclick={handleClear}>Start blank</button>
        <button class="menu-item" aria-label="Reset" onclick={handleReset}>Reset to the example</button>
      </div>
    </details>

    <button class="btn btn-primary px-4 sm:px-[18px] whitespace-nowrap" onclick={() => finishOpen.set(true)}>
      <span class="hidden sm:inline">Check and download</span><span class="sm:hidden">Download</span>
      <Icon name="arrow" size={16} />
    </button>
  </header>

  <ImportDialog bind:this={importDialog} />

  <div class="flex flex-1 min-h-0 items-start">
    <nav class="no-print hidden lg:flex flex-col gap-5 w-[288px] shrink-0 sticky top-[60px] max-h-[calc(100vh-60px)] overflow-y-auto px-4 py-5" aria-label="Content">
      <ContentPanel />
      <section class="rounded-[14px] bg-paper border border-line p-4">
        <CheckList />
      </section>
    </nav>

    <section class="flex-1 min-w-0 px-3 sm:px-5 pt-4 pb-28 lg:pb-12 flex flex-col items-center gap-4" aria-label="CV preview">
      <div class="no-print flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-paper border border-line">
        <button class="btn btn-ghost w-10 h-10 px-0 text-lg" onclick={() => stepZoom(-0.1)} aria-label="Zoom out">−</button>
        <button class="btn btn-ghost h-10 px-2 text-[13px] tabular-nums min-w-[52px]" onclick={() => (zoom = null)} title="Fit the page to the screen">{Math.round(scale * 100)}%</button>
        <button class="btn btn-ghost w-10 h-10 px-0 text-lg" onclick={() => stepZoom(0.1)} aria-label="Zoom in">+</button>
        <span class="w-px h-5 bg-line mx-1" aria-hidden="true"></span>
        <button class="btn h-10 px-3 text-[13px] font-semibold bg-brand-tint text-brand-dark" onclick={fitToOnePage} title="Tighten spacing and text size until the CV fits one page">Fit to one page</button>
        <span class="xl:hidden px-2"><FitMeter /></span>
        <span class="hidden xl:inline text-[13px] text-muted px-2">Click any text to edit it</span>
      </div>

      <div class="w-full" bind:clientWidth={deskWidth}>
        <div class="cv-scroll w-full">
          <div class="cv-zoom" style="zoom: {scale}; width: {paperWidth}px; {cvVars}">
            <div
              id="cv"
              class="cv-paper overflow-hidden"
              style="background: var(--cv-page-bg, {$cvStore.bgColor}); color: {$cvStore.textColor}; font-family: {fontFamily($selectedFont)}; {cvVars}"
            >
              <current.component {...current.props} />
            </div>
          </div>
        </div>
      </div>
    </section>

    <aside class="no-print hidden lg:block w-[328px] shrink-0 sticky top-[60px] max-h-[calc(100vh-60px)] overflow-y-auto px-4 py-5" aria-label="Design">
      <DesignPanel />
    </aside>
  </div>

  <!-- Phone and tablet: the panels open as a sheet above a bottom bar. -->
  {#if $mobilePanel}
    <div class="no-print lg:hidden fixed inset-x-0 bottom-[64px] z-30 max-h-[62vh] overflow-y-auto bg-desk rounded-t-[18px] border-t border-line shadow-[0_-8px_28px_rgba(21,23,26,.14)] px-4 pt-3 pb-5">
      <button class="block mx-auto mb-3 w-10 h-1.5 rounded-full bg-line-strong" onclick={() => mobilePanel.set(null)} aria-label="Close panel"></button>
      {#if $mobilePanel === 'content'}<ContentPanel />{:else if $mobilePanel === 'design'}<DesignPanel />{:else}<CheckList detailed />{/if}
    </div>
  {/if}
  <nav class="no-print lg:hidden fixed inset-x-0 bottom-0 z-30 h-[64px] bg-paper border-t border-line grid grid-cols-3 gap-1 p-2" aria-label="Editor panels">
    {#each [['content', 'Content', 'list'], ['design', 'Design', 'palette'], ['check', openChecks ? `Check · ${openChecks}` : 'Check', 'check']] as [id, label, icon]}
      <button class="h-12 rounded-[10px] flex items-center justify-center gap-2 text-sm font-medium {$mobilePanel === id ? 'bg-ink text-paper' : 'hover:bg-sand'}"
        aria-pressed={$mobilePanel === id} onclick={() => togglePanel(id)}>
        <Icon name={icon} size={16} /> {label}
      </button>
    {/each}
  </nav>

  {#if $startOpen}
    <StartScreen onimport={() => importDialog.open()} />
  {/if}
  {#if $finishOpen}
    <FinishSheet ondownload={exportToPDF} />
  {/if}

  {#if $importNotice || $toast}
    <div class="no-print fixed left-1/2 -translate-x-1/2 bottom-[76px] lg:bottom-6 z-50 w-[min(560px,calc(100vw-24px))] flex flex-col gap-2" role="status">
      {#if $importNotice}
        <div class="notice">
          <span class="flex-1 min-w-0">{$importNotice.message}
            {#if $importNotice.warnings.length}
              <span class="block text-[13px] opacity-75">{$importNotice.warnings.length} value{$importNotice.warnings.length > 1 ? 's' : ''} skipped: {$importNotice.warnings.join(' ')}</span>
            {/if}
          </span>
          {#if $importNotice.canUndo}
            <button class="notice-btn" onclick={undoImport}>Undo</button>
          {/if}
          <button class="notice-btn px-0 w-9" onclick={() => importNotice.set(null)} aria-label="Dismiss">×</button>
        </div>
      {/if}
      {#if $toast}
        <div class="notice">
          <span class="flex-1 min-w-0">{$toast.message}</span>
          {#if $toast.action}
            <button class="notice-btn" onclick={() => { $toast.action.run(); toast.set(null); }}>{$toast.action.label}</button>
          {/if}
          <button class="notice-btn px-0 w-9" onclick={() => toast.set(null)} aria-label="Dismiss">×</button>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .cv-paper {
    width: var(--cv-w, 210mm);
    min-height: var(--cv-h, 297mm);
    box-shadow: 0 1px 2px rgba(21, 23, 26, 0.08), 0 12px 32px rgba(21, 23, 26, 0.1);
    /* Stretch whichever template is rendered to the full page height, so
       full-height backgrounds (e.g. a coloured sidebar) reach the bottom of
       the sheet on screen and in the exported PDF. */
    display: flex;
    flex-direction: column;
  }

  .cv-paper > :global(*) {
    flex: 1 0 auto;
  }

  .cv-scroll {
    overflow-x: auto;
    /* Room for the paper's shadow, which overflow would otherwise clip. */
    padding: 4px 0 40px;
  }

  .cv-zoom {
    margin: 0 auto;
  }


  .menu-item {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    text-align: left;
    color: inherit;
    text-decoration: none;
  }

  .menu-item:hover {
    background: var(--soft);
  }

  .notice {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 10px 10px 16px;
    border-radius: 12px;
    background: #15171a;
    color: #fff;
    font-size: 14px;
    box-shadow: 0 12px 32px rgba(21, 23, 26, 0.3);
  }

  .notice-btn {
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    font-weight: 600;
    color: #c7d2fe;
    flex: none;
  }

  .notice-btn:hover {
    background: #3b3f46;
  }

  details > summary::-webkit-details-marker {
    display: none;
  }
</style>
