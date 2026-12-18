// Read a résumé from a Word (.docx) file, in the browser, into the public CV
// format that parseCvData() accepts. Nothing leaves the browser.
//
// A .docx file is a zip of XML parts. We unzip it with the built-in
// DecompressionStream (no library), pull the paragraphs out of
// word/document.xml (plus the page header, where many templates keep the name
// and contact line), then sort the lines into sections by their headings.
// Word layouts vary a lot, so this is a best guess the user then edits; every
// value still goes through parseCvData, which HTML-escapes it.

// ---- Zip --------------------------------------------------------------------

const u16 = (b, i) => b[i] | (b[i + 1] << 8);
const u32 = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;

async function inflate(data) {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** The files in a zip archive, as `{ name: () => Promise<string> }`. */
export function readZip(buffer) {
  const b = new Uint8Array(buffer);
  let end = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) {
    if (u32(b, i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("not a zip");
  const count = u16(b, end + 10);
  let p = u32(b, end + 16);
  const files = {};
  for (let n = 0; n < count && u32(b, p) === 0x02014b50; n++) {
    const method = u16(b, p + 10);
    const size = u32(b, p + 20);
    const nameLen = u16(b, p + 28);
    const local = u32(b, p + 42);
    const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + u16(b, p + 30) + u16(b, p + 32);
    files[name] = async () => {
      const start = local + 30 + u16(b, local + 26) + u16(b, local + 28);
      const raw = b.subarray(start, start + size);
      const bytes = method === 0 ? raw : method === 8 ? await inflate(raw) : null;
      if (!bytes) throw new Error("unsupported zip compression");
      return new TextDecoder().decode(bytes);
    };
  }
  return files;
}

// ---- WordprocessingML -> lines ----------------------------------------------

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(parseInt(e[1] === "x" || e[1] === "X" ? e.slice(2) : e.slice(1), e[1] === "x" || e[1] === "X" ? 16 : 10)) : ENTITIES[e] ?? m
  );

const attr = (attrs, name) => (attrs.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1];
const isOff = (attrs) => /\bw:val="(0|false|none)"/.test(attrs);

/**
 * The paragraphs of a WordprocessingML part, in reading order:
 * `{ text, style, list, bold }`. Text boxes are read once (their legacy
 * fallback copy is skipped); table cells become their own paragraphs.
 */
export function paragraphsFromXml(xml) {
  const out = [];
  const stack = [];
  let inText = false;
  let fallback = 0;
  let runBold = false;
  let inRunProps = false;
  const tag = /<(\/?)([\w:]+)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = tag.exec(xml))) {
    const [, close, name, attrs, selfClose, text] = m;
    const p = stack[stack.length - 1];
    if (text != null) {
      if (inText && p && !fallback) {
        const t = decode(text);
        p.text += t;
        const letters = t.replace(/\s/g, "").length;
        if (runBold) p.boldChars += letters;
        else p.plainChars += letters;
      }
      continue;
    }
    if (name === "mc:Fallback") {
      if (!selfClose) fallback += close ? -1 : 1;
      continue;
    }
    if (fallback) continue;
    if (name === "w:p") {
      if (close) {
        const done = stack.pop();
        if (done) {
          out.push({
            text: done.text,
            style: done.style,
            list: done.list || /^list(bullet|number|paragraph)/i.test(done.style),
            bold: done.boldChars > 0 && done.plainChars === 0,
          });
        }
      } else if (!selfClose) {
        stack.push({ text: "", style: "", list: false, boldChars: 0, plainChars: 0 });
      }
      continue;
    }
    if (!p) continue;
    switch (name) {
      case "w:t":
        inText = !close && !selfClose;
        break;
      case "w:r":
        if (!close) runBold = false;
        break;
      case "w:rPr":
        inRunProps = !close && !selfClose;
        break;
      case "w:pStyle":
        p.style = attr(attrs, "w:val") || "";
        break;
      case "w:numPr":
        p.list = true;
        break;
      case "w:b":
        if (inRunProps) runBold = !isOff(attrs);
        break;
      case "w:tab":
        if (!close && !inRunProps && !/w:pos=/.test(attrs)) p.text += "\t";
        break;
      case "w:br":
      case "w:cr":
        if (!close) p.text += "\n";
        break;
    }
  }
  return out;
}

// ---- Lines -> CV ------------------------------------------------------------

const BULLET = /^\s*[•●○◦▪▫■□◆◇►▸‣⁃∙·*–—-]\s+/;
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;
const PHONE = /(?:\+\s?)?\(?\d[\d ()./-]{6,}\d\b/;
const URL = /\b(?:https?:\/\/|www\.)\S+|\b(?:linkedin\.com|github\.com|behance\.net|dribbble\.com)\/\S+/i;

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const DATE = `(?:(?:${MONTH}|spring|summer|autumn|fall|winter)\\s+|\\d{1,2}[/.])?(?:19|20)\\d{2}`;
const END = `(?:${DATE}|present|current|now|today|ongoing)`;
const RANGE = new RegExp(`(${DATE})(?:\\s*(?:-|–|—|to|until|till)\\s*(${END}))?`, "i");

/** Normalised heading text, for matching. */
const key = (s) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();

const HEADINGS = {
  summary: [
    "summary", "professional summary", "career summary", "executive summary", "profile", "professional profile",
    "personal profile", "career profile", "about", "about me", "objective", "career objective", "personal statement", "overview",
  ],
  experience: [
    "experience", "work experience", "professional experience", "relevant experience", "employment", "employment history",
    "work history", "career history", "professional background", "experience and employment", "career",
  ],
  education: [
    "education", "academic background", "academic qualifications", "education and training", "education and qualifications",
    "educational background", "academics", "academic history",
  ],
  skills: [
    "skills", "technical skills", "key skills", "core skills", "skills and tools", "skills and abilities", "skills and expertise",
    "core competencies", "competencies", "key competencies", "expertise", "areas of expertise", "technical expertise",
    "technologies", "tools", "tools and technologies", "technical proficiencies", "it skills", "computer skills", "skills and interests",
  ],
  languages: ["languages", "language skills", "language", "spoken languages"],
  projects: ["projects", "personal projects", "selected projects", "key projects", "academic projects", "side projects", "portfolio"],
  certifications: [
    "certifications", "certification", "certificates", "licenses", "licences", "licenses and certifications",
    "licences and certifications", "certifications and licenses", "certifications and licences", "courses and certifications",
    "certifications and training", "professional certifications", "courses",
  ],
};
const HEADING_OF = new Map(Object.entries(HEADINGS).flatMap(([id, words]) => words.map((w) => [w, id])));

const isHeadingStyle = (style) => /^(heading|title|subtitle|berschrift|titre|titulo|kop)/i.test(style) || /^[1-9]$/.test(style);
const words = (s) => s.split(/\s+/).filter(Boolean).length;

const isCaps = (text) => /[A-Z]/.test(text) && text === text.toUpperCase() && text.length >= 3;
const looks = (line) => `${line.style}|${isCaps(line.text)}|${line.bold}`;

/** A known section heading (`{ id }`), or null. */
function knownHeading(line) {
  const text = line.text.replace(/[:：]\s*$/, "").trim();
  if (!text || words(text) > 6 || EMAIL.test(text) || /\d/.test(text)) return null;
  const id = HEADING_OF.get(key(text));
  return id ? { id } : null;
}

/**
 * Any other heading (`{ title }`), such as "Volunteering" or "Awards": a short
 * line styled like the known headings in the same document, or a Word heading.
 */
function otherHeading(line, signatures) {
  const text = line.text.replace(/[:：]\s*$/, "").trim();
  if (!text || words(text) > 4 || /\d/.test(text) || EMAIL.test(text) || BULLET.test(text) || line.list) return null;
  const styled = isHeadingStyle(line.style) && !/^title$/i.test(line.style);
  const known = (isCaps(text) || line.bold || styled) && signatures.has(looks(line));
  return styled || known ? { title: unshout(text) } : null;
}

const SMALL = new Set(["a", "an", "and", "as", "at", "for", "in", "of", "on", "or", "the", "to", "&"]);
/** "LEADERSHIP & ACTIVITIES" -> "Leadership & Activities"; other text unchanged. */
const unshout = (s) =>
  isCaps(s) && /[A-Z]{2}/.test(s)
    ? s.toLowerCase().replace(/[^\s/-]+/g, (w, i) => (i && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1)))
          .replace(/(?<=[’'])[a-z]/g, (c) => c.toUpperCase())
    : s;

const strip = (s) => s.replace(BULLET, "").trim();
const tidy = (s) =>
  s.replace(/\s*[|·•,–—-]\s*$/, "").replace(/^\s*[|·•,–—-]\s*/, "").replace(/\(\s*\)/g, "").replace(/\s{2,}/g, " ").trim();
const splitItems = (s) => s.split(/\s*(?:[,;|•·▪●]|\t|\s{3,})\s*/).map((x) => x.trim()).filter(Boolean);

/**
 * Group a section's lines into entries: each run of plain lines (job title,
 * company, dates) starts an entry, and the bullets under it are its
 * description. Returns `[{ parts: [], date: '', lines: [] }]`.
 */
function entries(lines) {
  const list = [];
  let cur = null;
  for (const line of lines) {
    const text = line.text.trim();
    if (!text) continue;
    if (line.list || BULLET.test(text)) {
      if (!cur) list.push((cur = { parts: [], date: "", lines: [] }));
      cur.lines.push(strip(text));
      continue;
    }
    const m = text.match(RANGE);
    const date = m ? m[0].trim() : "";
    const rest = tidy(m ? text.replace(m[0], " ") : text);
    const prose = words(text) > 12 || (/[.!?]$/.test(text) && words(text) > 6);
    if (prose && cur && cur.parts.length) {
      cur.lines.push(text);
      continue;
    }
    // A new entry starts once the previous one has its description, or when a
    // second date turns up.
    if (!cur || cur.lines.length || (date && cur.date) || cur.parts.length >= 3) {
      list.push((cur = { parts: [], date: "", lines: [] }));
    }
    if (date && !cur.date) cur.date = date;
    for (const part of rest.split(/\t+|\s+[|·•–—-]\s+|\s{3,}/)) if (tidy(part)) cur.parts.push(tidy(part));
  }
  return list;
}

const bullets = (lines) => lines.map((l) => `• ${l}`).join("\n");

function splitRange(date) {
  const m = date.match(RANGE);
  return m ? { from: m[2] ? m[1] : "", to: m[2] || m[1] } : { from: "", to: "" };
}

const DEGREE_WORD = /\b(bachelor|master|doctor|diploma|degree|associate of|certificate|high school|baccalaureate|foundation)/i;
const DEGREE_ABBR = /(^|[\s(])(B\.?\s?Sc|M\.?\s?Sc|B\.?A|M\.?A|A\.?B|S\.?B|B\.?S|M\.?S|B\.?Eng|M\.?Eng|B\.?Tech|M\.?Tech|B\.?Com|MBA|Ph\.?\s?D|LLB|LLM|HND|BTEC|GCSEs?|A[- ]Levels?)\b/;
const isDegree = (s) => DEGREE_WORD.test(s) || DEGREE_ABBR.test(s);
// "Cambridge, MA", "London, UK", "San Francisco, CA"
const isPlace = (s) =>
  /^[A-Z][^\d,]*,\s*[A-Z][^\d,]*$/.test(s) && words(s) <= 4 && s.split(",")[1].trim().split(/\s+/).length <= 2 && !ROLE.test(s) && !SCHOOL.test(s);
const SPOKEN =
  /\b(english|spanish|french|german|arabic|urdu|hindi|mandarin|chinese|cantonese|japanese|korean|portuguese|italian|russian|dutch|turkish|polish|bengali|punjabi|swahili|persian|farsi|hebrew|greek|swedish|norwegian|danish|finnish|vietnamese|thai|indonesian|malay|tagalog|ukrainian|romanian|czech|hungarian|gujarati|tamil|telugu|native|fluent|bilingual|conversational)\b/i;
const ROLE =
  /\b(engineer|developer|programmer|manager|analyst|consultant|designer|intern|assistant|director|lead|officer|associate|specialist|coordinator|administrator|scientist|architect|executive|head|president|founder|editor|teacher|lecturer|professor|researcher|technician|representative|accountant|nurse|writer|advis[eo]r|agent|chef|clerk|supervisor|vp|cto|ceo|cfo|owner|volunteer|tutor|trainee|apprentice|fellow|partner|marketer|recruiter|cashier|driver|operator)s?\b/i;
const SCHOOL = /\b(university|college|school|institute|academy|polytechnic|universit|hochschule|école|ecole)/i;

function education(lines) {
  return entries(lines).map((e) => {
    const out = { degree: "", field: "", institution: "", location: "", ...splitRange(e.date) };
    const rest = [];
    // "BA Design, University of the Arts London" holds two parts.
    const parts = e.parts.flatMap((p) => (SCHOOL.test(p) && isDegree(p) ? p.split(/,\s+/) : [p]));
    for (const part of parts) {
      if (!out.location && isPlace(part) && !SCHOOL.test(part)) out.location = part;
      else if (!out.degree && isDegree(part) && !SCHOOL.test(part)) {
        const [deg, field] = part.split(/\s+in\s+|,\s+|\s+[-–—]\s+/);
        out.degree = deg;
        if (field && !out.field) out.field = part.slice(part.indexOf(field));
      } else if (!out.institution && SCHOOL.test(part)) out.institution = part;
      else rest.push(part);
    }
    for (const part of rest) {
      if (!out.degree) out.degree = part;
      else if (!out.institution) out.institution = part;
      else out.field = out.field ? `${out.field}, ${part}` : part;
    }
    if (e.lines.length) out.field = [out.field, ...e.lines].filter(Boolean).join("; ");
    return out;
  });
}

function experience(lines) {
  return entries(lines).map((e) => {
    // "Role - Company": put a part that names a role first, places last.
    const places = e.parts.filter(isPlace);
    const parts = e.parts.filter((p) => !isPlace(p));
    const r = parts.findIndex((p) => ROLE.test(p));
    if (r > 0 && !ROLE.test(parts[0])) parts.unshift(...parts.splice(r, 1));
    const [role = "", company = "", ...more] = parts;
    return {
      title: [[role, company].filter(Boolean).join(" - "), ...more, ...places].filter(Boolean).join(", "),
      date: e.date,
      description: bullets(e.lines),
    };
  });
}

function projects(lines) {
  return entries(lines).map((e) => {
    const all = [...e.parts, ...e.lines].join(" ");
    const link = (all.match(URL) || [""])[0];
    const parts = e.parts.map((p) => tidy(p.replace(link, ""))).filter(Boolean);
    return {
      name: parts[0] || "",
      link,
      date: e.date,
      description: [...parts.slice(1), ...(e.lines.length ? [bullets(e.lines.map((l) => l.replace(link, "").trim()))] : [])].join("\n"),
    };
  });
}

function certifications(lines) {
  return lines
    .map((l) => strip(l.text))
    .filter(Boolean)
    .map((text) => {
      const m = text.match(RANGE);
      const rest = tidy(m ? text.replace(m[0], " ").replace(/\(\s*\)/g, "") : text);
      const [name, ...issuer] = rest.split(/\s+[-–—|·]\s+|,\s+(?=[A-Z])/);
      return { name: tidy(name), issuer: tidy(issuer.join(", ")), date: m ? m[0] : "" };
    });
}

function skills(lines, { categories = true } = {}) {
  const seen = new Set();
  const out = [];
  for (const l of lines) {
    let text = strip(l.text);
    if (categories && /^[^:]{2,40}:\s*\S/.test(text)) text = text.slice(text.indexOf(":") + 1);
    for (const item of splitItems(text)) {
      const name = item.replace(/[.]$/, "");
      if (name.length > 60 || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      out.push(name);
    }
  }
  return out;
}

function languages(lines) {
  return skills(lines, { categories: false }).map((item) => {
    const m = item.match(/^(.+?)\s*(?:\((.+)\)|[:–—-]\s*(.+))$/);
    return m ? { name: m[1].trim(), proficiency: (m[2] || m[3]).trim() } : { name: item, proficiency: "" };
  });
}

const prose = (lines) =>
  lines
    .filter((l) => l.text.trim())
    .map((l) => (l.list || BULLET.test(l.text) ? `• ${strip(l.text)}` : l.text.trim()))
    .join("\n");

/** The top of the CV, before the first heading: name, title, contacts. */
function header(lines) {
  const out = { name: "", title: "", email: "", phone: "", location: "", links: [], extra: [] };
  const named = lines.find((l) => /^title$/i.test(l.style) && l.text.trim());
  if (named) out.name = named.text.trim();
  for (const line of lines) {
    if (line === named) continue;
    const text = line.text.trim();
    if (!text) continue;
    const contact = EMAIL.test(text) || PHONE.test(text) || URL.test(text);
    if (contact) {
      for (const piece of text.split(/\s*(?:[|•·▪●]|\t|\s{3,}|\s[–—-]\s)\s*/)) {
        const p = piece.replace(/^(e-?mail|phone|tel|mobile|cell|address|location|linkedin|github|web(site)?)\s*:\s*/i, "").trim();
        if (!p) continue;
        if (!out.email && EMAIL.test(p)) out.email = p.match(EMAIL)[0];
        else if (URL.test(p)) out.links.push(p.match(URL)[0]);
        else if (!out.phone && PHONE.test(p) && p.replace(/\D/g, "").length >= 7) out.phone = p.match(PHONE)[0].trim();
        else if (!/[a-z]/i.test(p) || words(p) > 6) continue;
        else if (!out.location && (isPlace(p) || /,/.test(p))) out.location = p;
        else if (!out.title && !out.extra.length && ROLE.test(p)) out.title = p;
        else if (!out.location) out.location = p;
      }
      continue;
    }
    if (/^(curriculum vitae|cv|r[eé]sum[eé]|resume)$/i.test(text)) continue;
    if (!out.name && words(text) <= 6) out.name = text;
    else if (!out.title && words(text) <= 10) out.title = text;
    else if (!out.location && /^[^\d]+,\s*[^\d]+$/.test(text) && words(text) <= 5) out.location = text;
    else out.extra.push(text);
  }
  return out;
}

/**
 * Sort a document's paragraphs into the public CV format (the input of
 * parseCvData). Pure, so it is unit tested without a .docx file.
 */
export function linesToCvData(paragraphs) {
  const lines = [];
  for (const p of paragraphs) {
    for (const part of String(p.text || "").split("\n")) {
      const text = part.replace(/[\u00a0\u2000-\u200b]/g, " ").trim();
      if (text) lines.push({ ...p, text });
    }
  }

  // Lines styled like the known headings ("EXPERIENCE", "Education") mark
  // the document's other headings too.
  const signatures = new Set(lines.filter((l, i) => i && knownHeading(l)).map(looks));
  const top = [];
  const sections = [];
  let cur = null;
  lines.forEach((line, i) => {
    // The first line is the name, however it is styled; before the first
    // known heading only known headings count, so a job title in capitals
    // under the name stays in the header.
    const h = i ? knownHeading(line) || (cur ? otherHeading(line, signatures) : null) : null;
    if (h) sections.push((cur = { ...h, lines: [] }));
    else (cur ? cur.lines : top).push(line);
  });

  const head = header(top);
  const cv = {
    name: unshout(head.name),
    title: unshout(head.title),
    email: head.email,
    phone: head.phone,
    location: head.location,
    summary: "",
    workEntries: [],
    education: [],
    skills: [],
    languages: [],
    projects: [],
    certifications: [],
    customSections: [],
  };
  const order = [];
  const custom = (title, body) => {
    const id = Date.now() + cv.customSections.length;
    cv.customSections.push({ id, title, body });
    order.push(`custom-${id}`);
  };

  for (const s of sections) {
    if (!s.lines.length) continue;
    const id = s.id;
    if (id && !order.includes(id)) order.push(id);
    if (id === "summary") cv.summary = [cv.summary, prose(s.lines)].filter(Boolean).join("\n");
    else if (id === "experience") cv.workEntries.push(...experience(s.lines));
    else if (id === "education") cv.education.push(...education(s.lines));
    else if (id === "skills") {
      // "Languages: ..." and "Interests: ..." lines often sit under Skills.
      // (Not "Languages: Go, Ruby", which are programming languages.)
      const lang = s.lines.filter((l) => /^languages?\s*:/i.test(strip(l.text)) && SPOKEN.test(l.text));
      const hobby = s.lines.filter((l) => /^(interests|hobbies)\s*:/i.test(strip(l.text)));
      cv.skills.push(...skills(s.lines.filter((l) => !lang.includes(l) && !hobby.includes(l))));
      if (lang.length) {
        cv.languages.push(...languages(lang.map((l) => ({ ...l, text: strip(l.text).replace(/^[^:]*:\s*/, "") }))));
        if (!order.includes("languages")) order.push("languages");
      }
      if (hobby.length) custom("Interests", hobby.map((l) => strip(l.text).replace(/^[^:]*:\s*/, "")).join("\n"));
    }
    else if (id === "languages") cv.languages.push(...languages(s.lines));
    else if (id === "projects") cv.projects.push(...projects(s.lines));
    else if (id === "certifications") cv.certifications.push(...certifications(s.lines));
    else custom(s.title, prose(s.lines));
  }

  // A paragraph under the name with no heading is usually the summary.
  if (head.extra.length) {
    if (!cv.summary) {
      cv.summary = head.extra.join("\n");
      if (!order.includes("summary")) order.unshift("summary");
    } else custom("More", head.extra.join("\n"));
  }
  if (head.links.length) custom("Links", head.links.join("\n"));
  cv.sectionOrder = order;
  return { cv };
}

// ---- File -> CV -------------------------------------------------------------

/**
 * Read a .docx file (ArrayBuffer) into the public CV format. Throws an Error
 * with a message for the user when the file can't be read.
 */
export async function docxToCvData(buffer) {
  const b = new Uint8Array(buffer);
  if (u32(b, 0) === 0xe011cfd0) {
    throw new Error("This is an older .doc file. Open it in Word, choose Save As, pick .docx, then import that file.");
  }
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) {
    throw new Error("This is a PDF. Only Word (.docx) files can be read here. For a PDF, use the AI prompt above.");
  }
  let files;
  try {
    files = readZip(buffer);
  } catch {
    throw new Error("Couldn't read this file. Pick a Word document saved as .docx.");
  }
  if (!files["word/document.xml"]) throw new Error("This doesn't look like a Word document. Pick a .docx file.");
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Your browser can't open Word files. Try a recent Chrome, Edge, Firefox or Safari.");
  }

  const body = paragraphsFromXml(await files["word/document.xml"]());
  // Many templates keep the name and contact line in the page header.
  const headers = [];
  for (const name of Object.keys(files).filter((n) => /^word\/header\d*\.xml$/.test(n)).sort()) {
    for (const p of paragraphsFromXml(await files[name]())) {
      const text = p.text.trim();
      if (!text || /^(page\s*)?\d+$/i.test(text)) continue;
      if (!headers.some((h) => h.text.trim() === text) && !body.some((q) => q.text.trim() === text)) headers.push(p);
    }
  }

  const data = linesToCvData([...headers, ...body]);
  if (!data.cv.name && !data.cv.title && !data.cv.workEntries.length) {
    throw new Error("Couldn't find any résumé text in this file.");
  }
  return data;
}
