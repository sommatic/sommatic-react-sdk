import { typeNameOf } from './cognitiveResource.utils.js';
import { CONTENT_MODELS } from './editor/content-editors/models/index.js';
import { isObject } from './editor/content-editors/models/model.helpers.js';

const modelOf = (type) => CONTENT_MODELS[typeNameOf(type)];

// The content of a resource of `type` from any accepted shape, or `null` when the shape does not fit the type.
export const normalizeKnowledgeResourceContent = (type, raw, labels) => modelOf(type)?.normalize(raw, labels) ?? null;

// A new resource's content for its type.
export const emptyKnowledgeResourceContent = (type) => modelOf(type)?.empty() ?? {};

// The blocks the navigation lists under Content for this content.
export const outlineOfKnowledgeResourceContent = (type, content, labels) => modelOf(type)?.outlineOf(content || {}, labels || {}) || [];

/**
 * Reads JSON written in the code view. Answers `{ success, content }`, or `{ success: false, reason, line?, column? }`
 * where `reason` is `invalid-json` (with the position the parser stopped at) or `invalid-shape`.
 */
export const parseKnowledgeResourceJson = (type, text, labels) => {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    const position = Number((String(error.message).match(/position (\d+)/) || [])[1]);
    if (Number.isNaN(position)) {
      return { success: false, reason: 'invalid-json', detail: error.message };
    }
    const before = text.slice(0, position).split('\n');
    return { success: false, reason: 'invalid-json', line: before.length, column: before[before.length - 1].length + 1 };
  }

  const content = normalizeKnowledgeResourceContent(type, parsed, labels);
  return content ? { success: true, content } : { success: false, reason: 'invalid-shape' };
};

/**
 * Reads an imported file for a resource of `type`. It accepts a Sommatic export (`{ sommatic, resource_type, content }`),
 * a `{ content }` wrapper, or the content itself, and only ever returns content: the rest of the resource never changes.
 * Answers `{ success, content }` or `{ success: false, reason, expectedType, foundType }`.
 */
export const readImportedKnowledgeContent = (type, imported, labels) => {
  const expectedType = typeNameOf(type);

  if (!isObject(imported) && !Array.isArray(imported) && typeof imported !== 'string') {
    return { success: false, reason: 'invalid-shape', expectedType };
  }

  const foundType = isObject(imported) ? typeNameOf(imported.resource_type) : '';
  if (foundType && expectedType && foundType !== expectedType) {
    return { success: false, reason: 'type-mismatch', expectedType, foundType };
  }

  const raw = isObject(imported) && imported.content !== undefined ? imported.content : imported;
  const content = normalizeKnowledgeResourceContent(expectedType, raw, labels);
  if (!content) {
    return { success: false, reason: 'invalid-shape', expectedType };
  }

  return { success: true, content };
};
