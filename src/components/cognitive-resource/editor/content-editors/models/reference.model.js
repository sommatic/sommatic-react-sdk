import { asArray, asString, isObject } from './model.helpers.js';

export const REFERENCE_SECTION_IDS = { source: 'ref-source', facts: 'ref-facts', excerpts: 'ref-excerpts' };

export const SOURCE_FIELDS = ['title', 'publisher', 'jurisdiction', 'effective_from', 'citation'];

// Names older references used for the same source fields.
const LEGACY_ALIASES = {
  in_force_since: 'effective_from',
  effective_date: 'effective_from',
  issuer: 'publisher',
  author: 'publisher',
  short_citation: 'citation',
};

const LIST_FIELDS = ['facts', 'excerpts'];

const isPrimitive = (value) => ['string', 'number', 'boolean'].includes(typeof value);

const labelFromKey = (key) => {
  const words = key.replace(/[_-]+/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key;
};

// Ids stay stable across reads (they are derived, never random), so the editor and the outline agree before a save.
const withUniqueIds = (entries) => {
  const seen = new Set();
  return entries.map((entry, index) => {
    const id = seen.has(entry.id) ? `${entry.id}-${index + 1}` : entry.id;
    seen.add(id);
    return id === entry.id ? entry : { ...entry, id };
  });
};

const factOf = (fact, index) => ({
  id: asString(fact.id) || `fact-${index + 1}`,
  label: asString(fact.label ?? fact.key ?? fact.name),
  value: asString(fact.value),
});

const excerptOf = (excerpt, index) => {
  const source = typeof excerpt === 'string' ? { quote: excerpt } : excerpt;
  return {
    id: asString(source.id) || `excerpt-${index + 1}`,
    quote: asString(source.quote ?? source.text),
    locator: asString(source.locator),
    note: asString(source.note),
  };
};

/**
 * The stored source: the known fields, the facts and the excerpts. Older references kept any keys they liked; known
 * names (and their legacy aliases) map to the source fields, other plain values become facts (a known field holding
 * a nested value becomes a fact written as JSON), and other nested values stay untouched next to them: nothing is lost.
 */
const structuredDataOf = (data) => {
  const source = Object.fromEntries(SOURCE_FIELDS.map((field) => [field, isPrimitive(data[field]) ? asString(data[field]) : '']));
  const readsAsField = (field) => isPrimitive(data[field]) || data[field] === undefined || data[field] === null;
  const consumed = new Set([...LIST_FIELDS, ...SOURCE_FIELDS.filter(readsAsField)]);

  Object.entries(LEGACY_ALIASES)
    .filter(([alias, field]) => isPrimitive(data[alias]) && !source[field])
    .forEach(([alias, field]) => {
      source[field] = asString(data[alias]);
      consumed.add(alias);
    });

  const remaining = Object.entries(data).filter(([key]) => !consumed.has(key));
  const becomesFact = ([key, value]) => isPrimitive(value) || SOURCE_FIELDS.includes(key);
  const legacyFacts = remaining.filter(becomesFact).map(([key, value]) => ({
    id: `fact-${key}`,
    label: labelFromKey(key),
    value: isPrimitive(value) ? asString(value) : JSON.stringify(value),
  }));
  const kept = Object.fromEntries(remaining.filter((entry) => !becomesFact(entry)));

  const facts = asArray(data.facts).filter(isObject).map(factOf);
  const excerpts = asArray(data.excerpts)
    .filter((excerpt) => isObject(excerpt) || typeof excerpt === 'string')
    .map(excerptOf);

  return { ...kept, ...source, facts: withUniqueIds([...facts, ...legacyFacts]), excerpts: withUniqueIds(excerpts) };
};

// Reference: an external source, by URL, with its key facts and the excerpts the AI may quote.
const referenceModel = {
  empty: () => ({ format: 'json', url: '', structured_data: structuredDataOf({}) }),
  normalize: (raw) => {
    if (!isObject(raw) || (raw.url === undefined && raw.structured_data === undefined)) {
      return null;
    }
    if (raw.structured_data !== undefined && raw.structured_data !== null && !isObject(raw.structured_data)) {
      return null;
    }
    return { ...raw, format: 'json', url: asString(raw.url), structured_data: structuredDataOf(raw.structured_data || {}) };
  },
  outlineOf: (content, labels = {}) => {
    const copy = labels.referenceEditor || {};
    const data = (referenceModel.normalize(content) || referenceModel.empty()).structured_data;
    return [
      { id: REFERENCE_SECTION_IDS.source, label: copy.sourceSection },
      { id: REFERENCE_SECTION_IDS.excerpts, label: copy.excerptsSection, count: data.excerpts.length },
      { id: REFERENCE_SECTION_IDS.facts, label: copy.factsSection, count: data.facts.length },
    ];
  },
};

export default referenceModel;
