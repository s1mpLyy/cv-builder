import { describe, it, expect, vi } from 'vitest';
import { get } from 'svelte/store';
import { cvStore, defaultCv, normalizeCv, resetCv, updateEntry } from './cvStore.js';
import { cvStyle, defaultStyle, resetStyle } from './styleStore.js';

describe('updateEntry', () => {
  it('changes one field of one entry and notifies the store', () => {
    const [first, second] = get(cvStore).workEntries;
    const seen = vi.fn();
    const stop = cvStore.subscribe(seen);
    seen.mockClear();

    updateEntry('workEntries', first.id, 'title', 'New Job');

    expect(seen).toHaveBeenCalledOnce();
    expect(get(cvStore).workEntries[0]).toEqual({ ...first, title: 'New Job' });
    expect(get(cvStore).workEntries[1]).toBe(second);
    expect(defaultCv.workEntries[0].title).toBe(first.title);
    stop();
  });
});

describe('normalizeCv', () => {
  it('gives repeated and missing entry ids a new one and keeps the rest', () => {
    const cv = normalizeCv({
      ...defaultCv,
      workEntries: [{ id: 1, title: 'A' }, { id: 1, title: 'B' }, { title: 'C' }, { id: '1', title: 'D' }],
      customSections: [{ id: 7, title: 'X' }, { id: 7, title: 'Y' }],
    });
    expect(cv.workEntries.map((e) => e.title)).toEqual(['A', 'B', 'C', 'D']);
    expect(cv.workEntries[0].id).toBe(1);
    expect(new Set(cv.workEntries.map((e) => String(e.id))).size).toBe(4);
    for (const c of cv.customSections) expect(cv.sectionOrder).toContain(`custom-${c.id}`);
    expect(new Set(cv.sectionOrder).size).toBe(cv.sectionOrder.length);
  });
});

describe('reset', () => {
  it('restores the example after in-place edits like the ones components make', () => {
    const { name } = defaultCv;
    cvStore.update((cv) => ((cv.name = 'Jane Doe'), cv));
    cvStyle.update((s) => ((s.margin = 'wide'), s));
    expect(defaultCv.name).toBe(name);
    expect(defaultStyle.margin).toBe('normal');

    resetCv();
    resetStyle();
    expect(get(cvStore).name).toBe(name);
    expect(get(cvStyle).margin).toBe('normal');
  });
});
