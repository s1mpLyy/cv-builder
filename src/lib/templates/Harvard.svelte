<script>
  // The classic university-careers-office resume: one column, centred name,
  // a plain contact line, small-caps headings over a thin rule, and dates on
  // the right. No photo, no icons, no columns, so applicant tracking systems
  // read it in order.
  import { cvStore } from '#lib/stores/cvStore.js';
  import { plaintextPaste } from '#lib/actions/plaintextPaste.js';
  import ContactList from '#lib/components/ContactList.svelte';
  import MainSections from '#lib/components/MainSections.svelte';
</script>

<div class="harvard cv-col min-h-full w-full" style="padding: var(--cv-pad-y) var(--cv-pad-x);">
  <header class="text-center">
    <h1 class="editable text-[2rem] font-bold tracking-wide m-0 leading-tight" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.name}></h1>
    <h2 class="editable text-base italic m-0 mt-0.5" contenteditable="true" {@attach plaintextPaste} bind:innerHTML={$cvStore.title}></h2>
    <div class="mt-1.5">
      <ContactList direction="row" icons={false} />
    </div>
  </header>

  <MainSections />
</div>

<style>
  /* Headings: uppercase over a hairline that runs the full width. The
     heading style option still picks the colour and the band, if chosen. */
  .harvard :global(.cv-heading) {
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-size: 0.95em;
    border-bottom-width: 1px !important;
    margin-bottom: 0.5rem;
  }
  /* Entries: title (.cv-entry-head) on the left and the date (.cv-date)
     flush right on the same line. Entries without them stay stacked. */
  .harvard :global(.cv-entry) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 1rem;
    align-items: baseline;
  }
  .harvard :global(.cv-entry > *) { grid-column: 1 / -1; }
  .harvard :global(.cv-entry > .cv-entry-head) { grid-column: 1; }
  .harvard :global(.cv-entry > .cv-date) {
    grid-column: 2;
    grid-row: 1;
    text-align: right;
    margin-bottom: 0;
  }
</style>
