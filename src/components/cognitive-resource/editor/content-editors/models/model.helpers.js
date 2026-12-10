export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export const asString = (value) =>
  typeof value === 'string' ? value : value === null || value === undefined ? '' : String(value);

export const asArray = (value) => (Array.isArray(value) ? value : []);

/**
 * The parts of a stored structured content an editor must carry through untouched: the content's own keys and the
 * `structured_data` keys beside the one the editor manages. Workflows read some of them (routing rules, audit notes),
 * so a save from the visual editor, the code view or an import never drops them.
 */
export const preservedPartsOf = (raw, managedKey) => {
  if (!isObject(raw)) {
    return { content: {}, structured: {} };
  }
  if (isObject(raw.structured_data)) {
    return { content: raw, structured: raw.structured_data };
  }
  const { [managedKey]: _managed, ...siblings } = raw;
  return { content: {}, structured: siblings };
};

// Markdown content as every rich-text type stores it.
export const normalizeMarkdown = (raw) => {
  if (typeof raw === 'string') {
    return { format: 'markdown', text: raw };
  }
  if (!isObject(raw) || typeof raw.text !== 'string') {
    return null;
  }
  return { ...raw, format: 'markdown', text: raw.text };
};
