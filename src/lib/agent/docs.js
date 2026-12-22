// Agent-facing documentation, built from the same constants the app uses so
// it can't drift: served as /llms.txt, /cv-schema.json and /example-cv.json,
// shown on /ai, and copied by the editor's "Copy AI prompt" button.

import { BUILTIN_SECTIONS } from "#lib/stores/cvStore.js";
import { STYLE_OPTIONS } from "#lib/stores/styleStore.js";
import { TEMPLATES } from "#lib/stores/templateStore.js";
import { FONTS } from "#lib/config/fonts.js";
import { FORMAT_VERSION, SITE, shareLink } from "./cvFormat.js";

export const exampleCv = {
  version: FORMAT_VERSION,
  cv: {
    name: "Amira Haddad",
    title: "Senior Product Designer",
    email: "amira.haddad@example.com",
    phone: "+44 20 7946 0958",
    location: "London, UK",
    summary:
      "Product designer with 8 years of experience shipping consumer and B2B products. I turn research into simple interfaces and work closely with engineering to get them built.",
    workEntries: [
      {
        role: "Senior Product Designer",
        company: "Northwind Health",
        start: "Mar 2021",
        end: "Present",
        description: [
          "Led the redesign of the patient booking flow, raising completed bookings by 23%.",
          "Built and maintain the design system used by 6 product teams.",
        ],
      },
      {
        title: "Product Designer - Fabrikam",
        date: "Jun 2017 - Feb 2021",
        description: "Designed onboarding and billing for a 40k-customer SaaS product.",
      },
    ],
    education: [
      {
        degree: "BA (Hons)",
        field: "Interaction Design",
        institution: "University of the Arts London",
        location: "London, UK",
        from: "2013",
        to: "2016",
      },
    ],
    tools: [
      { name: "Figma", level: 5 },
      { name: "User research", level: 4 },
      "Prototyping",
      "HTML/CSS",
    ],
    languages: [
      { name: "English", proficiency: "Native" },
      { name: "Arabic", proficiency: "Fluent" },
    ],
    projects: [
      {
        name: "Open Booking Kit",
        link: "github.com/amira/booking-kit",
        date: "2023",
        description: "Open-source accessible booking components, 1.2k GitHub stars.",
      },
    ],
    certifications: [{ name: "Certified Usability Analyst", issuer: "HFI", date: "2019" }],
    customSections: [{ id: "awards", title: "Awards", body: "UX Design Awards, shortlist (2022)" }],
    sectionOrder: ["summary", "experience", "projects", "education", "certifications", "custom-awards", "skills", "languages"],
  },
  design: {
    template: "classic",
    accentColor: "#0f766e",
    headingFont: "spacegrotesk",
    bodyFont: "inter",
    headingStyle: "rule",
    skillStyle: "tags",
    photo: "none",
  },
};

const text = { type: "string" };
const textBlock = {
  oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
  description: "Plain text. Use \\n for line breaks, or an array of strings to get one bullet per item.",
};
const hex = { type: "string", pattern: "^#[0-9a-fA-F]{6}$" };
const id = { type: ["string", "number"], description: "Optional. Only needed to refer to a custom section in sectionOrder." };

/** JSON Schema (draft 2020-12) for the import format. */
export const cvSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: `${SITE}/cv-schema.json`,
  title: "CV Generator resume data",
  description: `Resume data for ${SITE}. Every text value is plain text (HTML is shown literally). All fields are optional except cv.name.`,
  type: "object",
  required: ["cv"],
  properties: {
    version: { const: FORMAT_VERSION },
    cv: {
      type: "object",
      required: ["name"],
      properties: {
        name: text,
        title: { ...text, description: "Headline under the name, e.g. the target job title." },
        email: text,
        phone: text,
        location: text,
        photo: { ...text, description: "Optional https:// image URL or data:image/(png|jpeg|webp|gif);base64,... URL." },
        summary: textBlock,
        workEntries: {
          type: "array",
          description: "Work experience, most recent first. Give title, or role + company. Give date, or start + end.",
          items: {
            type: "object",
            properties: { title: text, role: text, company: text, date: text, start: text, end: text, description: textBlock },
          },
        },
        education: {
          type: "array",
          items: {
            type: "object",
            properties: { degree: text, field: text, institution: text, location: text, from: text, to: text },
          },
        },
        tools: {
          type: "array",
          description: "Skills. A string, or { name, level } where level 1-5 drives the bars/dots skill styles.",
          items: {
            oneOf: [
              text,
              { type: "object", required: ["name"], properties: { name: text, level: { type: "integer", minimum: 1, maximum: 5 } } },
            ],
          },
        },
        languages: {
          type: "array",
          items: { oneOf: [text, { type: "object", required: ["name"], properties: { name: text, proficiency: text } }] },
        },
        projects: {
          type: "array",
          items: { type: "object", properties: { name: text, link: text, date: text, description: textBlock } },
        },
        certifications: {
          type: "array",
          items: { type: "object", properties: { name: text, issuer: text, date: text } },
        },
        customSections: {
          type: "array",
          description: "Free-text sections such as Awards, Publications, Volunteering, Interests.",
          items: { type: "object", properties: { id, title: text, body: textBlock } },
        },
        sectionOrder: {
          type: "array",
          description: `Order of sections. Built-in ids: ${Object.keys(BUILTIN_SECTIONS).join(", ")}; custom sections are "custom-<id>". Missing ones are appended.`,
          items: text,
        },
        hiddenSections: {
          type: "array",
          description: "Section ids to hide. If omitted, every empty section is hidden automatically.",
          items: text,
        },
      },
    },
    design: {
      type: "object",
      description: "Optional look and layout. Anything omitted keeps its current value.",
      properties: {
        template: { enum: TEMPLATES.map((t) => t.id) },
        accentColor: { ...hex, description: "Headings, name, links." },
        sidebarColor: { ...hex, description: "Sidebar background. Defaults to a light tint of accentColor." },
        bgColor: { ...hex, description: "Page colour." },
        textColor: hex,
        gradientFrom: { ...hex, description: "First gradient colour. Only used when gradient is not \"none\"." },
        gradientTo: { ...hex, description: "Second gradient colour." },
        headingFont: { enum: FONTS.map((f) => f.id) },
        bodyFont: { enum: FONTS.map((f) => f.id) },
        ...Object.fromEntries(Object.entries(STYLE_OPTIONS).map(([k, v]) => [k, { enum: v }])),
      },
    },
  },
};

const enumList = (values) => values.map((v) => `\`${v}\``).join(", ");

/** The prompt people paste into ChatGPT/Claude/Gemini along with their details. */
export const aiPrompt = `You are helping me build my resume on ${SITE}, a free resume builder.

Using the details I give you (and my old resume, if I paste one), write a strong, concise resume and return it as ONE JSON code block in this exact format. Use plain text only (no Markdown or HTML). Put work experience most recent first, start bullet points with action verbs, and quantify results where the facts support it. Never invent jobs, degrees, dates or numbers: ask me if something is missing.

Format (all fields optional except cv.name; leave out sections I don't have):
\`\`\`json
${JSON.stringify(exampleCv, null, 2)}
\`\`\`

Allowed design values: template ${enumList(TEMPLATES.map((t) => t.id))}; fonts ${enumList(FONTS.map((f) => f.id))}; skillStyle ${enumList(STYLE_OPTIONS.skillStyle)}; headingStyle ${enumList(STYLE_OPTIONS.headingStyle)}; paper ${enumList(STYLE_OPTIONS.paper)}; gradient ${enumList(STYLE_OPTIONS.gradient)} (with gradientFrom, gradientTo, gradientArea ${enumList(STYLE_OPTIONS.gradientArea)}, gradientStrength ${enumList(STYLE_OPTIONS.gradientStrength)}). Colours are #rrggbb.

After the JSON, tell me: "Open ${SITE}, click Import, paste this JSON and click Load resume."

My details:
`;

/** /llms.txt: the full guide for AI agents, in Markdown. */
export function llmsTxt() {
  const tpl = TEMPLATES.map((t) => `\`${t.id}\` (${t.label})`).join(", ");
  const minimal = { cv: { name: "Jane Doe", title: "Data Analyst", email: "jane@example.com", summary: "Analyst with 4 years of SQL and Python." } };
  return `# CV Generator

> Free online resume / CV builder at ${SITE}. No sign-up, no server: everything runs in the browser and is saved in the browser's localStorage. People edit a live A4 or US Letter preview and download it as a PDF.

This file tells AI agents (chat assistants, browser agents, coding agents) how to create a finished resume on this site for a person. Resume data is plain JSON in one documented format; there is no API key and no backend.

## Ways to create a resume

1. **Open a link (best for any agent that can produce a URL).** Build the JSON, then open or give the person:
   \`${SITE}/#cv=<data>\`
   where \`<data>\` is the JSON either base64url-encoded (UTF-8) or URI-encoded with \`encodeURIComponent\`. The editor opens with the resume filled in, and the person can edit it and click **Download PDF**. The data is in the URL fragment, so it is never sent to any server.
   - Very long resumes or ones with an inline photo can exceed URL limits. Then host the JSON at a public https URL that allows CORS (for example a GitHub Gist "raw" link) and use \`${SITE}/#cv-url=<URL-encoded https URL>\`.
2. **Paste JSON (best for chat assistants without links, and for browser agents).** Tell the person, or do it yourself in the browser: open ${SITE}, click **Import** in the top bar, paste the JSON into the text box (\`#cv-import-json\`) and click **Load resume** (\`#cv-import-load\`).
3. **JavaScript (for agents that control a browser with script access, e.g. Playwright or Puppeteer).** On ${SITE}, after the page has loaded:
   - \`window.cvGenerator.importCv(data)\` loads an object or JSON string and returns \`{ ok, warnings, error }\`.
   - \`window.cvGenerator.exportCv()\` returns the current resume in the same format.
   - \`window.cvGenerator.shareLink()\` returns a \`#cv=\` link for the current resume.
   - \`window.cvGenerator.schema\` is the JSON Schema.
   - To save a PDF headlessly, call \`page.pdf({ preferCSSPageSize: true, printBackground: true })\` (Playwright) after import. Print CSS already hides the editor and sizes the page. In a normal browser, \`window.cvGenerator.downloadPdf()\` opens the print dialog ("Save as PDF").
4. **Editing by hand in the UI.** Every text on the preview is directly editable: click it, select all (Ctrl/Cmd+A selects only that field), and type. "+ Add" buttons under each section add entries; the left panel has the Layout, Style, Text and Sections tabs. Prefer methods 1 to 3: they are faster and exact.

Importing replaces the current resume content. The person can click **Undo** on the notice that appears.

## Recommended workflow

1. Collect the person's details: contact info, target role, work history with dates, education, skills, languages, and anything else they want (projects, certifications, awards). Ask for an existing resume or LinkedIn text if they have one.
2. Write the content: a 2 to 4 sentence summary aimed at the target role, 2 to 5 bullets per job starting with action verbs, quantified where the person's facts support it. Never invent employers, dates, degrees or numbers.
3. Build the JSON below. Omit sections the person doesn't have: empty sections are hidden automatically.
4. Give the person the link (method 1), or the JSON plus the paste instructions (method 2).
5. Tell them to review it, adjust the design in the left panel if they like, and click **Download PDF**.

## Data format

Top level: \`{ "version": ${FORMAT_VERSION}, "cv": { ... }, "design": { ... } }\`. Only \`cv.name\` is required. All text is plain text: HTML is shown literally, \`\\n\` makes a line break, and an array of strings makes one "• " bullet line per item.

\`cv\` fields:
- \`name\`, \`title\` (headline under the name), \`email\`, \`phone\`, \`location\`, \`summary\`
- \`photo\`: optional https image URL or \`data:image/...;base64,\` URL
- \`workEntries\`: \`[{ title | role + company, date | start + end, description }]\`, most recent first
- \`education\`: \`[{ degree, field, institution, location, from, to }]\`
- \`tools\` (skills): \`["Skill", { "name": "Skill", "level": 1-5 }]\`
- \`languages\`: \`["English", { "name": "French", "proficiency": "Fluent" }]\`
- \`projects\`: \`[{ name, link, date, description }]\`
- \`certifications\`: \`[{ name, issuer, date }]\`
- \`customSections\`: \`[{ id, title, body }]\` for Awards, Publications, Volunteering, Interests, etc.
- \`sectionOrder\`: section ids in display order. Built-in: ${enumList(Object.keys(BUILTIN_SECTIONS))}. A custom section is \`custom-<id>\`. Sidebar templates always show skills and languages in the sidebar.
- \`hiddenSections\`: ids to hide. Omit it to hide empty sections automatically.

\`design\` fields (all optional):
- \`template\`: ${tpl}
- \`accentColor\` (headings and name), \`sidebarColor\`, \`bgColor\`, \`textColor\`, \`gradientFrom\`, \`gradientTo\` (the two gradient colours, used when \`gradient\` is not \`none\`): \`#rrggbb\`
- \`headingFont\`, \`bodyFont\`: ${enumList(FONTS.map((f) => f.id))}
${Object.entries(STYLE_OPTIONS)
  .map(([k, v]) => `- \`${k}\`: ${enumList(v)}`)
  .join("\n")}

Smallest valid input:

\`\`\`json
${JSON.stringify(minimal)}
\`\`\`

Its link: ${shareLink(minimal)}

Full example:

\`\`\`json
${JSON.stringify(exampleCv, null, 2)}
\`\`\`

## Making a link in code

\`\`\`js
const json = JSON.stringify(data);
const b64url = btoa(String.fromCharCode(...new TextEncoder().encode(json)))
  .replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
const link = "${SITE}/#cv=" + b64url;
// Or, without base64: "${SITE}/#cv=" + encodeURIComponent(json)
\`\`\`

\`\`\`python
import base64, json
link = "${SITE}/#cv=" + base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")
\`\`\`

## Links

- [JSON Schema](${SITE}/cv-schema.json): machine-readable version of the format above
- [Example resume JSON](${SITE}/example-cv.json)
- [Guide for people using AI assistants](${SITE}/ai): includes a ready-to-copy prompt
- [Resume editor](${SITE}/)
`;
}
