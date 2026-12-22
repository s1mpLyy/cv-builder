<script>
  import { onMount } from 'svelte';
  import { resolve } from '$app/paths';
  import { aiPrompt, exampleCv } from '#lib/agent/docs.js';
  import { shareLink, SITE } from '#lib/agent/cvFormat.js';
  import '#lib/stores/themeStore.js';
  import { loadSaved } from '#lib/stores/persisted.js';

  const exampleLink = shareLink(exampleCv, '');
  let copied = $state(false);

  onMount(loadSaved);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(aiPrompt);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      /* the prompt is shown below to copy by hand */
    }
  }
</script>

<svelte:head>
  <title>Build Your CV with ChatGPT, Claude or Any AI | CV Generator</title>
  <meta name="description" content="Let ChatGPT, Claude, Gemini or any AI agent write your resume and load it into our free CV builder in one step. Copy the prompt, paste the answer, download a PDF." />
  <link rel="canonical" href="{SITE}/ai" />
  <link rel="alternate" type="text/markdown" href={resolve('/llms.txt')} title="Instructions for AI agents" />
  <meta property="og:title" content="Build Your CV with ChatGPT, Claude or Any AI" />
  <meta property="og:url" content="{SITE}/ai" />
</svelte:head>

<div class="min-h-screen text-ink">
  <div class="max-w-[760px] mx-auto px-5 py-10 flex flex-col gap-8">
    <a href={resolve('/')} class="text-sm text-brand-dark">← Back to the CV editor</a>

    <header class="flex flex-col gap-3">
      <h1 class="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.02em] leading-[1.05]">Build your CV with an AI assistant</h1>
      <p class="text-[15px] leading-relaxed text-muted">
        ChatGPT, Claude, Gemini and other AI agents can write your resume and load it straight into this free builder.
        You review it, adjust the design and download the PDF. Your data stays in your browser.
      </p>
    </header>

    <section class="flex flex-col gap-3">
      <h2 class="font-display text-2xl font-bold border-t border-line pt-4">With a chat assistant</h2>
      <ol class="list-decimal pl-5 flex flex-col gap-2 text-[15px] leading-relaxed">
        <li>Copy the prompt below and paste it into your AI assistant.</li>
        <li>Under it, add your details: jobs, dates, education, skills, or simply paste your old resume or LinkedIn profile.</li>
        <li>The assistant answers with a block of JSON. Copy it.</li>
        <li>Open the <a href={resolve('/')} class="text-brand-dark underline underline-offset-2">editor</a>, click <strong>Import</strong>, paste the JSON and click <strong>Load resume</strong>.</li>
        <li>Check the wording, pick a template and colours, then click <strong>Download PDF</strong>.</li>
      </ol>
      <div class="flex flex-wrap items-center gap-3 pt-1">
        <button class="btn btn-primary h-10 text-sm font-semibold" onclick={copyPrompt}>{copied ? 'Copied' : 'Copy the AI prompt'}</button>
        <a class="btn btn-quiet h-10 text-sm" href={exampleLink} rel="external">Open an example resume</a>
      </div>
      <details class="rounded-xl border border-line bg-paper px-3">
        <summary class="min-h-[44px] flex items-center text-sm font-medium cursor-pointer">Show the prompt</summary>
        <pre class="whitespace-pre-wrap text-xs font-mono pb-3 max-h-[420px] overflow-auto">{aiPrompt}</pre>
      </details>
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="font-display text-2xl font-bold border-t border-line pt-4">For AI agents and developers</h2>
      <p class="text-[15px] leading-relaxed">
        Agents that can open links or control a browser can skip the copy and paste. The full instructions are in
        <a href={resolve('/llms.txt')} class="text-brand-dark underline underline-offset-2">/llms.txt</a>. In short:
      </p>
      <ul class="list-disc pl-5 flex flex-col gap-2 text-[15px] leading-relaxed">
        <li><strong>Link:</strong> open <code class="text-[13px]">{SITE}/#cv=</code> followed by the resume JSON, base64url or URI-encoded. The editor opens with the resume filled in. The data stays in the URL fragment and is never sent to a server.</li>
        <li><strong>Hosted JSON:</strong> <code class="text-[13px]">{SITE}/#cv-url=</code> followed by an https URL that serves the JSON with CORS.</li>
        <li><strong>Script:</strong> on the editor page, <code class="text-[13px]">window.cvGenerator.importCv(data)</code> loads a resume and <code class="text-[13px]">window.cvGenerator.exportCv()</code> reads it back.</li>
        <li><strong>Format:</strong> <a href={resolve('/cv-schema.json')} class="text-brand-dark underline underline-offset-2">JSON Schema</a> and an <a href={resolve('/example-cv.json')} class="text-brand-dark underline underline-offset-2">example</a>.</li>
      </ul>
    </section>
  </div>
</div>
