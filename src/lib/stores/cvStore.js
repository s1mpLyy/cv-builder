import { persisted, clearPersisted } from "./persisted.js";
import { withHistory } from "./history.js";

const STORAGE_KEY = "cv-generator:data";

// Stable IDs for the default seed entries. We use fixed offsets from a base
// timestamp captured at module load so the default set is internally unique
// without relying on Date.now() at multiple call sites.
const base = Date.now();

// Bullet lines as the editor stores them (escaped text, <br> between lines).
const bullets = (...lines) => lines.map((l) => "• " + l).join("<br>");

// Theme colours shared by the example and the blank CV.
const colours = {
  bgColor: "#ffffff",
  textColor: "#23262b",
  headerColor: "#0b6b48",
  accentColor: "#e9f2ee", // Background color for aside section
  // Gradient stops, used when the Style tab's gradient option is on.
  gradientFrom: "#2563eb",
  gradientTo: "#06b6d4",
};

const sectionOrder = [
  "summary",
  "experience",
  "projects",
  "education",
  "certifications",
  "skills",
  "languages",
];

/**
 * The example CV new visitors see: a realistic, fictional person, so the
 * templates and options show what a finished CV looks like. All names,
 * companies and contact details are made up.
 */
export const defaultCv = {
  // Personal Info
  name: "Alex Morgan",
  title: "Senior Software Engineer",
  email: "alex.morgan@example.com",
  phone: "+1 (555) 014-2286",
  location: "Austin, TX",
  profileImage: "",

  ...colours,

  summary:
    "Full-stack engineer with 8 years of experience building fast, accessible web products used by millions. I lead small teams and turn messy problems into simple, well-tested systems.",

  education: [
    {
      id: base + 100,
      degree: "B.Sc. Computer Science",
      field: "Minor in Human-Computer Interaction",
      institution: "University of Texas at Austin",
      location: "Austin, TX",
      from: "2012",
      to: "2016",
    },
  ],

  languages: [
    { id: base + 200, name: "English", proficiency: "Native" },
    { id: base + 201, name: "Spanish", proficiency: "Professional" },
  ],

  // `level` (1-5) drives the bars/dots skill styles.
  tools: [
    { name: "TypeScript", level: 5 },
    { name: "React", level: 5 },
    { name: "Node.js", level: 4 },
    { name: "PostgreSQL", level: 4 },
    { name: "AWS", level: 4 },
    { name: "GraphQL", level: 4 },
  ],

  customSections: [],
  sectionOrder: [...sectionOrder],
  hiddenSections: [],

  projects: [
    {
      id: base + 300,
      name: "Trailmap",
      link: "github.com/alexmorgan/trailmap",
      date: "2023",
      description:
        "Open-source offline maps app for hikers (React Native, SQLite) with 15k monthly users.",
    },
  ],

  certifications: [
    {
      id: base + 400,
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      date: "2023",
    },
  ],

  workEntries: [
    {
      id: base,
      title: "Senior Software Engineer - Brightpath Labs",
      date: "Mar 2021 - Present",
      description: bullets(
        "Lead a team of 5 engineers building the customer dashboard used by 1.2M monthly users.",
        "Rebuilt checkout in React and TypeScript: conversion up 18%, page load 40% faster."
      ),
    },
    {
      id: base + 1,
      title: "Software Engineer - Northwind Analytics",
      date: "Jun 2018 - Feb 2021",
      description: bullets(
        "Designed REST and GraphQL APIs in Node.js serving 30M requests a day.",
        "Moved services from VMs to Docker on AWS ECS, lowering hosting costs by 25%."
      ),
    },
  ],
};

/** A fill-in-the-blanks CV for people who want to start from scratch. */
export const blankCv = {
  name: "Your Name",
  title: "Professional Title",
  email: "your.email@example.com",
  phone: "+1 (123) 456-7890",
  location: "City, Country",
  profileImage: "",

  ...colours,

  summary:
    "Click here to add your professional summary. Describe your skills, experience, and career goals in a few sentences.",
  education: [
    {
      id: base + 100,
      degree: "Degree",
      field: "Field of Study",
      institution: "University Name",
      location: "City, Country",
      from: "Year",
      to: "Year",
    },
  ],
  languages: [{ id: base + 200, name: "Language", proficiency: "Level" }],
  tools: [{ name: "Skill", level: 4 }],
  customSections: [],
  sectionOrder: [...sectionOrder],
  hiddenSections: [],
  projects: [],
  certifications: [],
  workEntries: [
    {
      id: base,
      title: "Job Title - Company Name",
      date: "Start - End",
      description:
        "Click here to describe your responsibilities and achievements in this role.",
    },
  ],
};

function isValidCv(value) {
  return (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value.name === "string" &&
    Array.isArray(value.workEntries) &&
    Array.isArray(value.education)
  );
}

export const BUILTIN_SECTIONS = {
  summary: "Summary",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  certifications: "Certifications",
  skills: "Skills",
  languages: "Languages",
};

/**
 * Give entries with a missing or repeated `id` a new one. Lists on the page are
 * keyed by id, and Svelte stops rendering when two entries share a key.
 */
export function withUniqueIds(entries) {
  const taken = new Set(entries.map((e) => String(e.id)));
  const seen = new Set();
  let next = Date.now();
  return entries.map((entry) => {
    const { id } = entry;
    if (id != null && id !== "" && !seen.has(String(id))) {
      seen.add(String(id));
      return entry;
    }
    while (taken.has(String(next))) next++;
    taken.add(String(next));
    return { ...entry, id: next };
  });
}

/**
 * Bring data saved by older versions up to the current shape: tools were
 * plain strings, and section order/visibility/custom sections didn't exist.
 */
export function normalizeCv(cv) {
  const tools = (Array.isArray(cv.tools) ? cv.tools : [])
    .map((t) =>
      typeof t === "string"
        ? { name: t, level: 4 }
        : t && typeof t === "object"
          ? { name: String(t.name ?? ""), level: Math.min(5, Math.max(1, Number(t.level) || 4)) }
          : null
    )
    .filter(Boolean);

  const customSections = withUniqueIds(
    (Array.isArray(cv.customSections) ? cv.customSections : []).filter(
      (c) => c && typeof c === "object" && c.id != null
    )
  );

  const entries = {};
  for (const key of ["workEntries", "education", "projects", "certifications", "languages"]) {
    if (Array.isArray(cv[key])) {
      entries[key] = withUniqueIds(cv[key].filter((e) => e && typeof e === "object"));
    }
  }

  const known = [
    ...Object.keys(BUILTIN_SECTIONS),
    ...customSections.map((c) => `custom-${c.id}`),
  ];
  const saved = Array.isArray(cv.sectionOrder) ? cv.sectionOrder : [];
  const order = saved.filter((id, i) => known.includes(id) && saved.indexOf(id) === i);
  for (const id of known) if (!order.includes(id)) order.push(id);

  const hidden = (Array.isArray(cv.hiddenSections) ? cv.hiddenSections : []).filter((id) =>
    known.includes(id)
  );

  return { ...cv, ...entries, tools, customSections, sectionOrder: order, hiddenSections: hidden };
}

export const cvStore = persisted(STORAGE_KEY, defaultCv, isValidCv, normalizeCv);

/** Restore the example CV and clear saved data. */
export function resetCv() {
  clearPersisted(STORAGE_KEY);
  cvStore.set(structuredClone(defaultCv));
}

/**
 * Replace the content with the fill-in-the-blanks CV. Keeps the current
 * colours (design is a separate choice from content); undo brings it back.
 */
export function clearCv() {
  cvStore.update((cv) => {
    const keep = {};
    for (const key of Object.keys(colours)) keep[key] = cv[key] ?? colours[key];
    return { ...structuredClone(blankCv), ...keep };
  });
}

/** Change one field of one entry, e.g. `updateEntry("workEntries", id, "title", html)`. */
export function updateEntry(list, id, field, value) {
  cvStore.update((cv) => ({
    ...cv,
    [list]: cv[list].map((entry) => (entry.id === id ? { ...entry, [field]: value } : entry)),
  }));
}

/** Undo/redo for CV content. */
export const cvHistory = withHistory(cvStore);
