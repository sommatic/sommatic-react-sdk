import { blockId } from '../../../cognitiveResource.utils.js';
import { interpolate } from '../../../../../i18n/labels.helpers.js';
import { asString, isObject, preservedPartsOf } from './model.helpers.js';

// A list stored in a structure of its own (mailboxes, groups, catalogs) instead of `items`: workflows read that
// structure, so the visual editor leaves it alone and it is edited in the code view.
export const isCustomListContent = (content) => {
  const structured = content?.structured_data;
  return isObject(structured) && !Array.isArray(structured.items) && Object.keys(structured).length > 0;
};

// The navigation lists at most this many items; the rest are reached from the last entry.
export const OUTLINE_LIMIT = 50;

const comparable = (text) => asString(text).trim().toLocaleLowerCase();

const itemOf = (item) => {
  if (typeof item === 'string' || typeof item === 'number') {
    return { id: '', key: '', value: String(item), description: '' };
  }
  if (!isObject(item)) {
    return null;
  }
  return {
    ...item,
    id: asString(item.id),
    key: asString(item.key),
    value: asString(item.value ?? item.label ?? item.name),
    description: asString(item.description),
  };
};

// Every item keeps its id; one without an id, or repeating an earlier id, gets one from `idFor(index)`.
const withUniqueIds = (items, idFor) => {
  const seen = new Set();
  return items.map((item, index) => {
    const id = item.id && !seen.has(item.id) ? item.id : idFor(index);
    seen.add(id);
    return item.id === id ? item : { ...item, id };
  });
};

/**
 * The items of a list content, each with an id. Stored content always carries ids; content saved before ids existed
 * gets ids from its positions, so the editor and the navigation agree on them until the first edit stores them.
 */
export const listItemsOf = (content) => {
  const items = content?.structured_data?.items;
  if (!Array.isArray(items)) {
    return [];
  }
  return withUniqueIds(items.map(itemOf).filter(Boolean), (index) => `it_p${index}`);
};

// The list content with `items` in place of its items.
export const withListItems = (content, items) => ({
  ...content,
  format: 'json',
  structured_data: { ...content?.structured_data, items },
});

// `{ [itemId]: index }` for every item whose value repeats an earlier item, pointing at that first item (0-based).
export const listDuplicatesOf = (items = []) => {
  const firstIndexByValue = new Map();
  return items.reduce((duplicates, item, index) => {
    const value = comparable(item.value);
    if (!value) {
      return duplicates;
    }
    if (!firstIndexByValue.has(value)) {
      firstIndexByValue.set(value, index);
      return duplicates;
    }
    return { ...duplicates, [item.id]: firstIndexByValue.get(value) };
  }, {});
};

// List: ordered items, each a value with an optional key and description.
const listModel = {
  empty: () => ({ format: 'json', structured_data: { items: [] } }),
  normalize: (raw) => {
    if (isCustomListContent(raw)) {
      return { ...raw, format: 'json', structured_data: raw.structured_data };
    }
    const items = Array.isArray(raw) ? raw : (raw?.structured_data?.items ?? raw?.items);
    if (!Array.isArray(items)) {
      return null;
    }
    const normalized = items.map(itemOf);
    if (normalized.some((item) => item === null)) {
      return null;
    }
    const { content, structured } = preservedPartsOf(raw, 'items');
    return {
      ...content,
      format: 'json',
      structured_data: { ...structured, items: withUniqueIds(normalized, () => blockId('it')) },
    };
  },
  outlineOf: (content, labels = {}) => {
    const items = listItemsOf(content);
    const duplicates = listDuplicatesOf(items);
    const entries = items.slice(0, OUTLINE_LIMIT).map((item, index) => ({
      id: item.id,
      label: item.value.trim() || interpolate(labels.common?.itemFallback || '{index}', { index: index + 1 }),
      ...(item.id in duplicates ? { tone: 'warning' } : {}),
    }));
    if (items.length <= OUTLINE_LIMIT) {
      return entries;
    }
    const hidden = items.length - OUTLINE_LIMIT;
    return [
      ...entries,
      { id: items[OUTLINE_LIMIT].id, label: interpolate(labels.listEditor?.outlineMore || '+{count}', { count: hidden }) },
    ];
  },
};

export default listModel;
