import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { docxToCvData, linesToCvData, paragraphsFromXml } from './docxImport.js';
import { parseCvData } from './cvFormat.js';

const fixture = (name) => {
  const b = readFileSync(new URL(`./fixtures/${name}`, import.meta.url));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
};
const lines = (...texts) => texts.map((t) => (typeof t === 'string' ? { text: t, style: '', list: false, bold: false } : t));
const bullet = (text) => ({ text, style: 'ListBullet', list: true, bold: false });

describe('paragraphsFromXml', () => {
  it('reads text, tabs, list items, bold runs and entities', () => {
    const xml =
      '<w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Skills &amp; tools</w:t></w:r></w:p>' +
      '<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/></w:numPr><w:tabs><w:tab w:val="right" w:pos="9000"/></w:tabs></w:pPr>' +
      '<w:r><w:rPr><w:b/></w:rPr><w:t>Acme</w:t></w:r><w:r><w:tab/><w:t xml:space="preserve">2020</w:t></w:r></w:p>' +
      '<w:p><mc:AlternateContent><mc:Choice><w:r><w:t>Box</w:t></w:r></mc:Choice><mc:Fallback><w:r><w:t>Box</w:t></w:r></mc:Fallback></mc:AlternateContent></w:p></w:body>';
    const p = paragraphsFromXml(xml);
    expect(p.map((x) => x.text)).toEqual(['Skills & tools', 'Acme\t2020', 'Box']);
    expect(p[0].style).toBe('Heading1');
    expect(p[1].list).toBe(true);
    expect(p[1].bold).toBe(false);
  });
});

describe('linesToCvData', () => {
  it('reads the header, sections and entries of a typical resume', () => {
    const { cv } = linesToCvData(
      lines(
        'Priya Shah',
        'Product Designer',
        'priya@example.com | +44 7700 900123 | London, UK',
        'PROFILE',
        'Designer who likes calm software.',
        'WORK EXPERIENCE',
        'Lead Product Designer | Monzo | Mar 2021 - Present',
        bullet('Redesigned onboarding'),
        bullet('Built the design system'),
        'Product Designer | Deliveroo | 2017 - 2021',
        bullet('Shipped the rider app'),
        'EDUCATION',
        'BA Graphic Design, University of the Arts London, 2013 - 2016',
        'SKILLS',
        'Figma, Prototyping; User research',
        'LANGUAGES',
        'English (Native), Gujarati - Fluent',
        'VOLUNTEERING',
        'Mentor at ADPList'
      )
    );
    expect(cv).toMatchObject({ name: 'Priya Shah', title: 'Product Designer', email: 'priya@example.com', phone: '+44 7700 900123', location: 'London, UK' });
    expect(cv.summary).toBe('Designer who likes calm software.');
    expect(cv.workEntries).toEqual([
      { title: 'Lead Product Designer - Monzo', date: 'Mar 2021 - Present', description: '• Redesigned onboarding\n• Built the design system' },
      { title: 'Product Designer - Deliveroo', date: '2017 - 2021', description: '• Shipped the rider app' },
    ]);
    expect(cv.education[0]).toMatchObject({ degree: 'BA Graphic Design', institution: 'University of the Arts London', from: '2013', to: '2016' });
    expect(cv.skills).toEqual(['Figma', 'Prototyping', 'User research']);
    expect(cv.languages).toEqual([{ name: 'English', proficiency: 'Native' }, { name: 'Gujarati', proficiency: 'Fluent' }]);
    expect(cv.customSections.map((c) => [c.title, c.body])).toEqual([['Volunteering', 'Mentor at ADPList']]);
    expect(cv.sectionOrder.slice(0, 5)).toEqual(['summary', 'experience', 'education', 'skills', 'languages']);
  });

  it('keeps a job title in capitals under the name out of the sections', () => {
    const { cv } = linesToCvData(lines('SAM LEE', 'SOFTWARE ENGINEER', 'sam@example.dev', 'EXPERIENCE', 'Engineer — Stripe    2020 – Present'));
    expect(cv).toMatchObject({ name: 'Sam Lee', title: 'Software Engineer' });
    expect(cv.workEntries[0]).toMatchObject({ title: 'Engineer - Stripe', date: '2020 – Present' });
  });

  it('turns everything into escaped text once it goes through parseCvData', () => {
    const { cv } = parseCvData(linesToCvData(lines('<img src=x onerror=alert(1)>', 'x@y.co', 'SKILLS', '<b>Go</b>')));
    expect(cv.name).toBe('&lt;img src=x onerror=alert(1)&gt;');
    expect(cv.tools[0].name).toBe('&lt;b&gt;Go&lt;/b&gt;');
  });
});

describe('docxToCvData', () => {
  it('reads a Harvard-style Word resume', async () => {
    const { cv } = await docxToCvData(fixture('harvard-style.docx'));
    expect(cv).toMatchObject({ name: 'Jordan A. Rivera', email: 'jordan.rivera@example.com', phone: '(617) 555-0142' });
    expect(cv.education[0]).toMatchObject({ degree: 'A.B.', institution: 'Harvard University', location: 'Cambridge, MA', to: 'May 2020' });
    expect(cv.workEntries.map((w) => [w.title, w.date])).toEqual([
      ['Associate Consultant - Bain & Company, Boston, MA', 'Jul 2020 – Present'],
      ['Summer Analyst - Goldman Sachs, New York, NY', 'Jun 2019 – Aug 2019'],
    ]);
    expect(cv.skills).toEqual(['Excel', 'SQL', 'Python', 'Tableau']);
    expect(cv.languages).toEqual([{ name: 'Spanish', proficiency: 'fluent' }, { name: 'French', proficiency: 'basic' }]);
    expect(cv.customSections.map((c) => c.title)).toEqual(['Leadership & Activities', 'Interests']);
    expect(() => parseCvData({ cv })).not.toThrow();
  });

  it('explains files it cannot read', async () => {
    await expect(docxToCvData(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 0]).buffer)).rejects.toThrow(/older \.doc/);
    await expect(docxToCvData(new TextEncoder().encode('%PDF-1.7').buffer)).rejects.toThrow(/PDF/);
    await expect(docxToCvData(new TextEncoder().encode('hello').buffer)).rejects.toThrow(/\.docx/);
  });
});
