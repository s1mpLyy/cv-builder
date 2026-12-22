import { describe, expect, it } from 'vitest';
import { checkCv } from './cvCheck.js';
import { defaultCv, blankCv } from '#lib/stores/cvStore.js';

const ONE_PAGE = { ratio: 0.9, pages: 1 };
const byId = (results) => Object.fromEntries(results.map((r) => [r.id, r]));
const clone = (cv) => structuredClone(cv);

describe('checkCv', () => {
  it('passes every rule for the complete example CV', () => {
    const failed = checkCv(defaultCv, ONE_PAGE).filter((r) => !r.ok);
    expect(failed).toEqual([]);
  });

  it('returns the documented shape for each check', () => {
    for (const r of checkCv(defaultCv, ONE_PAGE)) {
      expect(r).toEqual({
        id: expect.any(String),
        ok: expect.any(Boolean),
        title: expect.any(String),
        detail: expect.any(String),
        section: r.section === null ? null : expect.any(String),
      });
    }
  });

  it('flags missing contact details', () => {
    const cv = clone(defaultCv);
    cv.email = '';
    expect(byId(checkCv(cv, ONE_PAGE)).contact).toMatchObject({ ok: false, title: 'Contact details need a look' });

    cv.email = 'alex@example.com';
    cv.phone = '123';
    expect(byId(checkCv(cv, ONE_PAGE)).contact.detail).toMatch(/phone/);
  });

  it('flags the blank CV placeholders', () => {
    const results = byId(checkCv(blankCv, ONE_PAGE));
    expect(results.contact.ok).toBe(false);
    expect(results.placeholders.ok).toBe(false);
    expect(results.placeholders.detail).toMatch(/your name/);
  });

  describe('length', () => {
    const length = (fit) => byId(checkCv(defaultCv, fit)).length;

    it('passes one page', () => {
      expect(length({ ratio: 0.95, pages: 1 })).toMatchObject({ ok: true, title: 'Fits one page' });
    });

    it('fails when a few lines spill onto page 2', () => {
      expect(length({ ratio: 1.1, pages: 2 })).toMatchObject({ ok: false, title: 'A few lines spill onto page 2' });
    });

    it('passes two well-filled pages', () => {
      expect(length({ ratio: 1.8, pages: 2 })).toMatchObject({ ok: true, title: 'Fills two pages' });
    });

    it('fails three or more pages', () => {
      expect(length({ ratio: 2.5, pages: 3 })).toMatchObject({ ok: false, title: 'Runs to 3 pages' });
    });
  });

  it('flags a summary that is too short or too long', () => {
    const cv = clone(defaultCv);
    cv.summary = 'Engineer.';
    expect(byId(checkCv(cv, ONE_PAGE)).summary.title).toBe('Summary is very short');

    cv.summary = 'word '.repeat(80);
    expect(byId(checkCv(cv, ONE_PAGE)).summary.title).toBe('Summary is long');
  });

  it('flags roles without dates and weak opening verbs', () => {
    const cv = clone(defaultCv);
    cv.workEntries = [
      { id: 1, title: 'Engineer - Acme', date: 'A while ago', description: '• Responsible for the website<br>• Worked on billing' },
    ];
    const results = byId(checkCv(cv, ONE_PAGE));
    expect(results.dates.ok).toBe(false);
    expect(results.verbs.ok).toBe(false);
    expect(results.results.ok).toBe(false);
  });

  it('skips rules for hidden sections', () => {
    const cv = clone(defaultCv);
    cv.hiddenSections = ['summary', 'experience', 'skills', 'education'];
    const ids = checkCv(cv, ONE_PAGE).map((r) => r.id);
    expect(ids).toEqual(['contact', 'placeholders', 'length']);
  });
});
