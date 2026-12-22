import { describe, it, expect, vi } from 'vitest';
import { get } from 'svelte/store';
import { cvStore, defaultCv, updateEntry } from './cvStore.js';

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
