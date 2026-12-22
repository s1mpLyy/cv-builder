import { describe, expect, it } from 'vitest';
import { parseCvData, serializeCv, toBase64Url, fromBase64Url, textToHtml, htmlToText, readHash, shareLink } from './cvFormat.js';
import { defaultCv } from '#lib/stores/cvStore.js';

const XSS = '<img src=x onerror=alert(1)>';

describe('parseCvData escaping', () => {
  const { cv } = parseCvData({
    cv: {
      name: XSS,
      title: '<script>alert(1)</script>',
      email: '"><svg onload=alert(1)>',
      summary: "Tom & Jerry's <b>bold</b>",
      workEntries: [{ title: XSS, date: '2020 - now', description: [XSS, 'Shipped <i>things</i>'] }],
      education: [{ degree: XSS, institution: XSS }],
      skills: [XSS],
      languages: [XSS],
      projects: [{ name: XSS, link: 'javascript:alert(1)', description: XSS }],
      certifications: [{ name: XSS, issuer: XSS }],
      customSections: [{ title: XSS, body: XSS }],
    },
  });

  // Every string that will reach bind:innerHTML, wherever it sits in the CV.
  const strings = [];
  (function walk(v) {
    if (typeof v === 'string') strings.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  })(cv);

  it('leaves no raw HTML tags in any text field', () => {
    for (const s of strings) {
      // The only markup the importer may emit is its own line break.
      expect(s.replace(/<br>/g, '')).not.toMatch(/[<>"]/);
    }
  });

  it('turns the payload into literal text', () => {
    expect(cv.name).toBe('&lt;img src=x onerror=alert(1)&gt;');
    expect(htmlToText(cv.name)).toBe(XSS);
    expect(cv.summary).toBe('Tom &amp; Jerry&#39;s &lt;b&gt;bold&lt;/b&gt;');
    expect(cv.workEntries[0].description).toBe('• &lt;img src=x onerror=alert(1)&gt;<br>• Shipped &lt;i&gt;things&lt;/i&gt;');
  });

  it('decodes back to exactly the original text', () => {
    expect(htmlToText(textToHtml(XSS))).toBe(XSS);
    expect(textToHtml('a\nb')).toBe('a<br>b');
  });

  it('drops photos that are not https or image data URLs', () => {
    for (const photo of ['javascript:alert(1)', 'http://example.com/a.png', 'data:text/html,<script>', 'https://x.test/a.png" onerror="x']) {
      const r = parseCvData({ cv: { name: 'A', photo } });
      expect(r.cv.profileImage).toBe('');
      expect(r.warnings.join(' ')).toMatch(/photo ignored/);
    }
    expect(parseCvData({ cv: { name: 'A', photo: 'https://example.com/me.jpg' } }).cv.profileImage).toBe('https://example.com/me.jpg');
  });

  it('rejects design values outside the allowed lists', () => {
    const r = parseCvData({ cv: { name: 'A' }, design: { accentColor: 'red;}<style>', template: '<x>' } });
    expect(r.cv.headerColor).toBeUndefined();
    expect(r.design.template).toBeUndefined();
    expect(r.warnings.length).toBe(2);
  });

  it('throws readable errors for unusable input', () => {
    expect(() => parseCvData('{not json')).toThrow(/valid JSON/);
    expect(() => parseCvData([])).toThrow(/JSON object/);
    expect(() => parseCvData({ cv: {} })).toThrow(/No resume content/);
  });
});

describe('serializeCv -> parseCvData round trip', () => {
  const design = { template: 'classic', headingFont: undefined, bodyFont: undefined };

  it('keeps every field of the example CV', () => {
    const first = serializeCv(defaultCv, design);
    const parsed = parseCvData(JSON.parse(JSON.stringify(first)));
    const second = serializeCv(parsed.cv, design);
    expect(second.cv).toEqual(first.cv);
    expect(parsed.warnings).toEqual([]);
  });

  it('keeps the colours', () => {
    const { cv } = parseCvData(serializeCv(defaultCv, design));
    for (const key of ['headerColor', 'accentColor', 'bgColor', 'textColor', 'gradientFrom', 'gradientTo']) {
      expect(cv[key]).toBe(defaultCv[key]);
    }
  });

  it('keeps the stored HTML of every text field', () => {
    const { cv } = parseCvData(serializeCv(defaultCv, design));
    expect(cv.name).toBe(defaultCv.name);
    expect(cv.summary).toBe(defaultCv.summary);
    expect(cv.workEntries.map((w) => w.description)).toEqual(defaultCv.workEntries.map((w) => w.description));
  });
});

describe('base64url links', () => {
  const samples = ['Zoë Müller', 'محمد عبد الله', 'Résumé 🚀👩‍💻', '日本語の履歴書', '', '???>>>'];

  it.each(samples)('round-trips %j', (text) => {
    const encoded = toBase64Url(text);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]*$/);
    expect(fromBase64Url(encoded)).toBe(text);
  });

  it('opens a share link with the same data', () => {
    const data = { cv: { name: 'Zoë Müller 🚀', summary: XSS } };
    const link = shareLink(data, 'https://example.com');
    const { json } = readHash(new URL(link).hash);
    expect(JSON.parse(json)).toEqual(data);
  });
});

describe('parseCvData ids', () => {
  it('keeps every entry when the given ids repeat', () => {
    const { cv } = parseCvData({ name: 'A', workEntries: [{ id: 1, title: 'A' }, { id: 1, title: 'B' }], languages: ['English', 'French'] });
    expect(cv.workEntries.map((w) => w.title)).toEqual(['A', 'B']);
    expect(new Set(cv.workEntries.map((w) => w.id)).size).toBe(2);
    expect(new Set(cv.languages.map((l) => l.id)).size).toBe(2);
  });
});
