import { asArray, asString, isObject } from './model.helpers.js';

export const CALLOUT_KINDS = ['note', 'caution', 'important'];

// The anchor of the questions block at the end of the manual.
export const FAQ_BLOCK_ID = 'faq';

const DEFAULT_WORDS = {
  general: 'General',
  audience: 'Audience',
  prerequisites: 'Before you start',
  procedure: 'Procedure',
  owner: 'Responsible',
  expected: 'Expected result',
  faq: 'Frequently asked questions',
  kinds: { note: 'Note', caution: 'Caution', important: 'Important' },
};

// The words the compiled markdown uses, in the language of `labels` (the cognitiveResource namespace) or English.
const wordsOf = (labels) => {
  const copy = labels?.manualEditor || {};
  return {
    general: copy.generalChapter || DEFAULT_WORDS.general,
    audience: copy.audienceLabel || DEFAULT_WORDS.audience,
    prerequisites: copy.prerequisites || DEFAULT_WORDS.prerequisites,
    procedure: copy.procedure || DEFAULT_WORDS.procedure,
    owner: copy.ownerColumn || DEFAULT_WORDS.owner,
    expected: copy.expectedColumn || DEFAULT_WORDS.expected,
    faq: copy.faqTitle || DEFAULT_WORDS.faq,
    kinds: { ...DEFAULT_WORDS.kinds, ...copy.calloutKinds },
  };
};

// Ids that are unique in one manual. Entries without an id get one from their position, so the same content always
// reads with the same ids: the editor and the navigation outline agree even before the content is first saved.
const idRegistry = () => {
  const seen = new Set([FAQ_BLOCK_ID]);
  return (raw, fallback) => {
    const base = asString(raw).trim() || fallback;
    let candidate = base;
    let suffix = 2;
    while (seen.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    seen.add(candidate);
    return candidate;
  };
};

const allValid = (entries) => entries.every((entry) => entry !== null);

const stepOf = (raw, path, idOf) => {
  if (typeof raw === 'string') {
    return { id: idOf(null, `step_${path}`), text: raw, owner: '', expected: '' };
  }
  if (!isObject(raw)) {
    return null;
  }
  return {
    id: idOf(raw.id, `step_${path}`),
    text: asString(raw.text),
    owner: asString(raw.owner),
    ...(raw.owner_identity ? { owner_identity: asString(raw.owner_identity) } : {}),
    expected: asString(raw.expected),
  };
};

const procedureOf = (raw, path, idOf) => {
  if (!isObject(raw)) {
    return null;
  }
  const steps = asArray(raw.steps).map((step, index) => stepOf(step, `${path}_${index + 1}`, idOf));
  if (!allValid(steps)) {
    return null;
  }
  return { id: idOf(raw.id, `proc_${path}`), title: asString(raw.title), steps };
};

const calloutOf = (raw, path, idOf) => {
  if (typeof raw === 'string') {
    return { id: idOf(null, `callout_${path}`), kind: 'note', text: raw };
  }
  if (!isObject(raw)) {
    return null;
  }
  return {
    id: idOf(raw.id, `callout_${path}`),
    kind: CALLOUT_KINDS.includes(raw.kind) ? raw.kind : 'note',
    text: asString(raw.text),
  };
};

const sectionOf = (raw, path, idOf) => {
  if (!isObject(raw)) {
    return null;
  }
  const procedures = asArray(raw.procedures).map((procedure, index) => procedureOf(procedure, `${path}_${index + 1}`, idOf));
  const callouts = asArray(raw.callouts).map((callout, index) => calloutOf(callout, `${path}_${index + 1}`, idOf));
  if (!allValid(procedures) || !allValid(callouts)) {
    return null;
  }
  return {
    id: idOf(raw.id, `sec_${path}`),
    title: asString(raw.title),
    body: asString(raw.body),
    prerequisites: asArray(raw.prerequisites).map(asString),
    procedures,
    callouts,
  };
};

const chapterOf = (raw, path, idOf) => {
  if (!isObject(raw)) {
    return null;
  }
  const sections = asArray(raw.sections).map((section, index) => sectionOf(section, `${path}_${index + 1}`, idOf));
  if (!allValid(sections)) {
    return null;
  }
  return { id: idOf(raw.id, `ch_${path}`), title: asString(raw.title), sections };
};

const faqEntryOf = (raw, path, idOf) => {
  if (!isObject(raw)) {
    return null;
  }
  return { id: idOf(raw.id, `faq_${path}`), question: asString(raw.question), answer: asString(raw.answer) };
};

const structuredOf = (raw) => {
  if (raw.chapters !== undefined && !Array.isArray(raw.chapters)) {
    return null;
  }
  if (raw.faq !== undefined && !Array.isArray(raw.faq)) {
    return null;
  }

  const idOf = idRegistry();
  const chapters = asArray(raw.chapters).map((chapter, index) => chapterOf(chapter, `${index + 1}`, idOf));
  const faq = asArray(raw.faq).map((entry, index) => faqEntryOf(entry, `${index + 1}`, idOf));
  if (!allValid(chapters) || !allValid(faq)) {
    return null;
  }

  return { audience: asArray(raw.audience).map(asString), chapters, faq };
};

// A manual written before it had structure: the whole text becomes the body of one section, so nothing is lost.
const legacyOf = (text, labels) => {
  if (!text.trim()) {
    return { audience: [], chapters: [], faq: [] };
  }
  const general = wordsOf(labels).general;
  return {
    audience: [],
    chapters: [
      {
        id: 'ch_general',
        title: general,
        sections: [{ id: 'sec_general', title: general, body: text, prerequisites: [], procedures: [], callouts: [] }],
      },
    ],
    faq: [],
  };
};

const filled = (value) => asString(value).trim();

const stepLineOf = (step, index, words) => {
  const details = [
    filled(step.owner) && `${words.owner}: ${filled(step.owner)}`,
    filled(step.expected) && `${words.expected}: ${filled(step.expected)}`,
  ].filter(Boolean);
  return [`${index + 1}. ${filled(step.text)}`.trimEnd(), ...details].join(' — ');
};

const sectionBlocksOf = (section, number, words) => {
  const blocks = [`## ${number} ${filled(section.title)}`.trimEnd()];

  const prerequisites = section.prerequisites.map(filled).filter(Boolean);
  if (prerequisites.length) {
    blocks.push(`**${words.prerequisites}**\n\n${prerequisites.map((item) => `- ${item}`).join('\n')}`);
  }

  if (filled(section.body)) {
    blocks.push(filled(section.body));
  }

  section.procedures.forEach((procedure) => {
    blocks.push(filled(procedure.title) ? `### ${words.procedure}: ${filled(procedure.title)}` : `### ${words.procedure}`);
    const steps = procedure.steps.filter((step) => filled(step.text) || filled(step.owner) || filled(step.expected));
    if (steps.length) {
      blocks.push(steps.map((step, index) => stepLineOf(step, index, words)).join('\n'));
    }
  });

  section.callouts
    .filter((callout) => filled(callout.text))
    .forEach((callout) => blocks.push(`> **${words.kinds[callout.kind]}:** ${filled(callout.text).replace(/\n/g, '\n> ')}`));

  return blocks;
};

/**
 * The whole manual as one markdown text: the audience, each chapter and section numbered in order, the sections'
 * prerequisites, body, procedures and callouts, then the questions. AI workers read this text, so it is rebuilt on
 * every change.
 */
export const compileManual = (structured, labels) => {
  const words = wordsOf(labels);
  const blocks = [];

  const audience = structured.audience.map(filled).filter(Boolean);
  if (audience.length) {
    blocks.push(`**${words.audience}:** ${audience.join(', ')}`);
  }

  structured.chapters.forEach((chapter, chapterIndex) => {
    blocks.push(`# ${chapterIndex + 1}. ${filled(chapter.title)}`.trimEnd());
    chapter.sections.forEach((section, sectionIndex) => {
      blocks.push(...sectionBlocksOf(section, `${chapterIndex + 1}.${sectionIndex + 1}`, words));
    });
  });

  const questions = structured.faq.filter((entry) => filled(entry.question) || filled(entry.answer));
  if (questions.length) {
    blocks.push(`# ${words.faq}`);
    questions.forEach((entry) =>
      blocks.push([`### ${filled(entry.question)}`.trimEnd(), filled(entry.answer)].filter(Boolean).join('\n\n')),
    );
  }

  return blocks.join('\n\n');
};

// Stored content of a manual from its structure: the structure plus its compiled markdown.
export const manualContentOf = (structured, labels) => ({
  format: 'json',
  structured_data: structured,
  text: compileManual(structured, labels),
});

// A section with nothing to read yet: no body, no procedures and no callouts.
export const isEmptySection = (section) => !filled(section.body) && !section.procedures.length && !section.callouts.length;

// The structure of any accepted manual content, or `null` when the shape does not fit.
export const manualStructureOf = (raw, labels) => {
  if (typeof raw === 'string') {
    return legacyOf(raw, labels);
  }
  if (!isObject(raw)) {
    return null;
  }
  if (isObject(raw.structured_data)) {
    return structuredOf(raw.structured_data);
  }
  if (Array.isArray(raw.chapters)) {
    return structuredOf(raw);
  }
  if (typeof raw.text === 'string') {
    return legacyOf(raw.text, labels);
  }
  return null;
};

/**
 * Manual: the audience it is written for, chapters of sections (each with a markdown body, prerequisites, procedures of
 * steps and callouts) and frequently asked questions. `text` holds the compiled markdown of all of it. Older manuals
 * stored as `{ format: 'markdown', text }` read as one «General» chapter holding that text.
 */
const manualModel = {
  empty: () => manualContentOf({ audience: [], chapters: [], faq: [] }),
  normalize: (raw, labels) => {
    const structured = manualStructureOf(raw, labels);
    return structured ? manualContentOf(structured, labels) : null;
  },
  outlineOf: (content, labels) => {
    const structured = manualStructureOf(content, labels);
    if (!structured || (!structured.chapters.length && !structured.faq.length)) {
      return [];
    }

    const copy = labels?.manualEditor || {};
    const chapters = structured.chapters.map((chapter, chapterIndex) => ({
      id: chapter.id,
      label: `${chapterIndex + 1}. ${filled(chapter.title) || copy.untitledChapter || ''}`.trimEnd(),
      count: chapter.sections.length,
      children: chapter.sections.map((section, sectionIndex) => ({
        id: section.id,
        label: `${chapterIndex + 1}.${sectionIndex + 1} ${filled(section.title) || copy.untitledSection || ''}`.trimEnd(),
        ...(isEmptySection(section) ? { tone: 'warning', count: copy.emptySection || 'empty' } : {}),
      })),
    }));

    return [...chapters, { id: FAQ_BLOCK_ID, label: copy.faqTitle || DEFAULT_WORDS.faq, count: structured.faq.length }];
  },
};

export default manualModel;
