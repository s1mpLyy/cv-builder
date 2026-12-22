// Rule-based checks on the CV's content. Everything runs in the browser:
// no text leaves the device. Each check returns
// `{ id, ok, title, detail, section }`; `section` is where "Show me" scrolls.
import { blankCv } from '#lib/stores/cvStore.js';

const text = (s) =>
  String(s ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();

const words = (s) => (text(s).match(/\S+/g) || []).length;

const lines = (s) =>
  text(s)
    .split('\n')
    .map((l) => l.replace(/^[\s•\-–*·]+/, '').trim())
    .filter(Boolean);

const WEAK = /^(responsible for|worked on|helped( to| with)?|duties included|tasked with|assisted( with| in)?|participated in)\b/i;

export function checkCv(cv, fit = { ratio: 0, pages: 1 }) {
  const shown = (id) => !cv.hiddenSections.includes(id);
  const out = [];
  const add = (id, ok, title, detail, section) => out.push({ id, ok, title, detail, section });

  // Contact
  const email = text(cv.email);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email !== blankCv.email;
  const phoneOk = text(cv.phone).replace(/\D/g, '').length >= 7 && text(cv.phone) !== blankCv.phone;
  add(
    'contact',
    emailOk && phoneOk,
    emailOk && phoneOk ? 'Contact details complete' : 'Contact details need a look',
    !emailOk ? 'Add a working email address so employers can reply.' : 'Add a phone number employers can reach you on.',
    null
  );

  // Placeholder text left in
  const placeholders = [];
  if (text(cv.name) === blankCv.name) placeholders.push('your name');
  if (text(cv.title) === blankCv.title) placeholders.push('your title');
  if (shown('summary') && text(cv.summary).startsWith('Click here')) placeholders.push('the summary');
  if (shown('experience') && cv.workEntries.some((w) => /^Job Title - Company Name$/.test(text(w.title)) || text(w.description).startsWith('Click here')))
    placeholders.push('a role');
  if (shown('education') && cv.education.some((e) => text(e.degree) === 'Degree' || text(e.institution) === 'University Name'))
    placeholders.push('education');
  add(
    'placeholders',
    placeholders.length === 0,
    placeholders.length ? 'Example text is still on the page' : 'No example text left',
    `Replace the sample wording for ${placeholders.join(', ')}.`,
    placeholders.includes('a role') ? 'experience' : placeholders.includes('education') ? 'education' : null
  );

  // Length
  const lastPage = fit.ratio - (fit.pages - 1);
  const spill = fit.pages === 2 && lastPage < 0.3;
  const lengthOk = fit.pages <= 1 || (fit.pages === 2 && !spill);
  add(
    'length',
    lengthOk,
    fit.pages <= 1 ? 'Fits one page' : lengthOk ? 'Fills two pages' : spill ? 'A few lines spill onto page 2' : `Runs to ${fit.pages} pages`,
    spill ? 'Use "Fit to one page", or trim a little text, so the second page is not almost empty.' : 'Most employers expect one or two pages. Cut older or less relevant detail.',
    null
  );

  // Summary
  if (shown('summary')) {
    const n = words(cv.summary);
    const ok = n >= 12 && n <= 60;
    add(
      'summary',
      ok,
      ok ? 'Summary is a good length' : n < 12 ? 'Summary is very short' : 'Summary is long',
      n < 12 ? 'Two or three lines on who you are and what you do best.' : `It is ${n} words. Recruiters skim, so two or three lines is plenty.`,
      'summary'
    );
  }

  if (shown('experience')) {
    const roles = cv.workEntries;
    const bullets = roles.flatMap((w) => lines(w.description));

    // Dates
    const undated = roles.filter((w) => !/\b(19|20)\d{2}\b|present|now|current/i.test(text(w.date)));
    add(
      'dates',
      roles.length > 0 && undated.length === 0,
      roles.length === 0 ? 'No roles yet' : undated.length ? 'Some roles have no dates' : 'Every role has dates',
      roles.length === 0 ? 'Add at least one role, placement or project you worked on.' : 'Give each role a start and end, for example "Mar 2021 - Present".',
      'experience'
    );

    // Results
    if (bullets.length) {
      const plain = bullets.filter((b) => !/\d/.test(b));
      const ok = plain.length * 2 <= bullets.length;
      add(
        'results',
        ok,
        ok ? 'Roles show results with numbers' : `${plain.length} of ${bullets.length} lines have no number or result`,
        `Say what changed because of your work. For example: "${plain[0]?.slice(0, 70) ?? ''}" could end with how much, how many or how fast.`,
        'experience'
      );

      const weak = bullets.filter((b) => WEAK.test(b));
      add(
        'verbs',
        weak.length === 0,
        weak.length ? 'Some lines start weakly' : 'Lines start with what you did',
        `Start with a strong verb such as led, built or cut, not "${weak[0]?.split(/\s+/).slice(0, 2).join(' ') ?? ''}".`,
        'experience'
      );
    }
  }

  // Skills
  if (shown('skills')) {
    const n = cv.tools.filter((t) => text(t.name) && text(t.name) !== 'Skill' && text(t.name) !== 'New skill').length;
    const ok = n >= 4 && n <= 15;
    add(
      'skills',
      ok,
      ok ? 'A focused list of skills' : n < 4 ? 'Few skills listed' : 'A long list of skills',
      n < 4 ? 'List four or more skills the job advert asks for.' : 'Keep the fifteen most relevant so the important ones stand out.',
      'skills'
    );
  }

  // Education
  if (shown('education')) {
    const ok = cv.education.length > 0;
    add('education', ok, ok ? 'Education is filled in' : 'Education is empty', 'Add your highest qualification, or hide the section.', 'education');
  }

  return out;
}
