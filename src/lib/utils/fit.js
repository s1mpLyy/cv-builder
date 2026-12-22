// Measures how much of the paper the CV fills, and tightens the style
// options until it fits on one page.
import { get } from 'svelte/store';
import { tick } from 'svelte';
import { cvStyle } from '#lib/stores/styleStore.js';
import { pageFit, showToast } from '#lib/stores/uiStore.js';

/** Natural content height of #cv relative to one page (1 = exactly full). */
export function measureFit() {
  const el = document.getElementById('cv');
  if (!el || !el.offsetWidth) return get(pageFit);
  const letter = get(cvStyle).paper === 'letter';
  const pageHeight = el.offsetWidth * (letter ? 11 / 8.5 : 297 / 210);
  // Lay the CV out as the PDF will for one synchronous read (nothing paints):
  // no full-page minimum, and none of the editor-only "+ Add" controls.
  el.classList.add('cv-measuring');
  const natural = el.offsetHeight;
  el.classList.remove('cv-measuring');
  const ratio = natural / pageHeight;
  const fit = { ratio, pages: Math.max(1, Math.ceil(ratio - 0.004)) };
  pageFit.set(fit);
  return fit;
}

// Gentlest changes first.
const LADDER = [
  ['spacing', 'airy', 'normal'],
  ['leading', 'relaxed', 'normal'],
  ['size', 'xl', 'l'],
  ['size', 'l', 'm'],
  ['margin', 'wide', 'normal'],
  ['spacing', 'normal', 'compact'],
  ['leading', 'normal', 'tight'],
  ['size', 'm', 's'],
  ['margin', 'normal', 'narrow'],
];

export async function fitToOnePage() {
  const before = { ...get(cvStyle) };
  let fit = measureFit();
  if (fit.pages <= 1) {
    showToast('Your CV already fits on one page.');
    return;
  }
  let changed = false;
  while (fit.pages > 1) {
    const s = get(cvStyle);
    const step = LADDER.find(([key, from]) => s[key] === from);
    if (!step) break;
    cvStyle.update((v) => ({ ...v, [step[0]]: step[2] }));
    changed = true;
    await tick();
    fit = measureFit();
  }
  const undo = changed ? { label: 'Undo', run: () => cvStyle.set(before) } : undefined;
  if (fit.pages <= 1) showToast('Tightened spacing and text size so it fits one page.', undo);
  else showToast('Still over one page with the tightest settings. Trim some text or hide a section.', undo);
}
