import { BUILTIN_SECTIONS } from '$lib/stores/cvStore';

// Stored HTML to the plain text shown in the outline (Svelte escapes it again).
const strip = (s) =>
  String(s ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

export function sectionLabel(cv, id) {
  if (id.startsWith('custom-')) {
    const c = cv.customSections.find((s) => `custom-${s.id}` === id);
    return strip(c?.title) || 'Custom section';
  }
  return BUILTIN_SECTIONS[id] || id;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** A short count shown beside a section in the outline. */
export function sectionMeta(cv, id) {
  switch (id) {
    case 'experience': return plural(cv.workEntries.length, 'role');
    case 'projects': return String(cv.projects?.length ?? 0);
    case 'education': return String(cv.education.length);
    case 'certifications': return String(cv.certifications?.length ?? 0);
    case 'skills': return String(cv.tools.length);
    case 'languages': return String(cv.languages.length);
    default: return '';
  }
}

/** Scroll the CV to a section (or the top) and flash it briefly. */
export function showOnPage(sectionId) {
  const el =
    (sectionId && document.querySelector(`#cv [data-cv-section="${sectionId}"]`)) ||
    document.querySelector('#cv h1') ||
    document.getElementById('cv');
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.add('cv-flash');
  setTimeout(() => el.classList.remove('cv-flash'), 1800);
}
