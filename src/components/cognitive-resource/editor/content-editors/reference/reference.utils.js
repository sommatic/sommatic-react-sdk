import { asArray, asString, isObject } from '../models/model.helpers.js';

export const isWebAddress = (value) => {
  try {
    const address = new URL(asString(value).trim());
    return address.protocol === 'http:' || address.protocol === 'https:';
  } catch {
    return false;
  }
};

export const domainOf = (value) => {
  try {
    return new URL(asString(value).trim()).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

// The readable blocks of a source as the reader returns them; anything malformed is skipped.
export const readerBlocksOf = (document) =>
  asArray(document?.blocks)
    .filter((block) => isObject(block) && asString(block.text).trim())
    .map((block, index) => ({
      id: asString(block.id) || `block-${index + 1}`,
      kind: block.kind === 'heading' ? 'heading' : 'paragraph',
      text: asString(block.text),
      locator: asString(block.locator),
    }));

// Text pasted by hand, read as paragraphs separated by blank lines.
export const pastedBlocksOf = (text) =>
  asString(text)
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph, index) => ({ id: `pasted-${index + 1}`, kind: 'paragraph', text: paragraph, locator: '' }));

// Where a passage sits: the block's own locator, or else the nearest heading above it.
export const locatorOf = (blocks, index) => {
  const block = blocks[index];
  if (!block) {
    return '';
  }
  if (block.locator) {
    return block.locator;
  }

  const heading = blocks
    .slice(0, index + 1)
    .reverse()
    .find((candidate) => candidate.kind === 'heading');
  return heading ? heading.text.trim() : '';
};

const escapeForPattern = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The text cut into plain and matching parts, so the reader can mark what was searched.
export const splitByQuery = (text, query) => {
  const term = asString(query).trim();
  if (!term) {
    return [{ text, match: false }];
  }

  const pattern = new RegExp(`(${escapeForPattern(term)})`, 'gi');
  return text
    .split(pattern)
    .filter(Boolean)
    .map((part) => ({ text: part, match: part.toLowerCase() === term.toLowerCase() }));
};

export const countMatches = (blocks, query) =>
  blocks.reduce((total, block) => total + splitByQuery(block.text, query).filter((part) => part.match).length, 0);

export const cleanQuote = (text) => asString(text).replace(/\s+/g, ' ').trim();
