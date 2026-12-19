import { expect, it, vi } from 'vitest';
import { showOnPage } from './sections';

vi.mock('$lib/stores/cvStore', () => ({ BUILTIN_SECTIONS: [] }));

it('checks the current motion preference on each section jump', () => {
  const el = { scrollIntoView: vi.fn(), classList: { add: vi.fn(), remove: vi.fn() } };
  let reduce = false;
  vi.useFakeTimers();
  vi.stubGlobal('document', { querySelector: () => el });
  vi.stubGlobal('window', {
    matchMedia: query => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' })
  });
  try {
    showOnPage('education');
    reduce = true;
    showOnPage('education');
    expect(el.scrollIntoView.mock.calls).toEqual([
      [{ behavior: 'smooth', block: 'center' }],
      [{ behavior: 'auto', block: 'center' }]
    ]);
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
