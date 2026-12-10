import { asArray, asString, isObject } from '../models/model.helpers.js';
import { blockId } from '../../../cognitiveResource.utils.js';

export const COLUMN_TYPES = ['text', 'number', 'date', 'select', 'boolean'];

const TYPE_ALIASES = {
  string: 'text',
  integer: 'number',
  int: 'number',
  float: 'number',
  decimal: 'number',
  datetime: 'date',
  bool: 'boolean',
  enum: 'select',
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SELECT_MAX_OPTIONS = 8;
const SELECT_MAX_LENGTH = 40;
const HISTOGRAM_BINS = 5;

const isEmptyValue = (value) => value === null || value === undefined || value === '';

const isRecordList = (value) => Array.isArray(value) && value.length > 0 && value.every(isObject);

export const typeOf = (type) => {
  const name = asString(type).toLowerCase();
  if (COLUMN_TYPES.includes(name)) {
    return name;
  }
  return TYPE_ALIASES[name] || 'text';
};

// 'Razón social' becomes 'razon_social'. Text without Latin letters or digits gives ''.
export const keyFromLabel = (label) =>
  asString(label)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

export const uniqueKey = (base, takenKeys = []) => {
  const root = base || 'column';
  const taken = new Set(takenKeys);
  if (!taken.has(root)) {
    return root;
  }

  let suffix = 2;
  while (taken.has(`${root}_${suffix}`)) {
    suffix += 1;
  }
  return `${root}_${suffix}`;
};

export const labelFromKey = (key) => {
  const words = asString(key).replace(/[_-]+/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : '';
};

// The stored columns: every column gets a stable id, a key, a known type and its options; extra fields are kept.
export const normalizeColumns = (columns) => {
  const seenIds = new Set();

  return asArray(columns)
    .map((column) => (typeof column === 'string' ? { key: column, label: column } : column))
    .filter(isObject)
    .map((column, index) => {
      const key = asString(column.key) || keyFromLabel(column.label) || `column_${index + 1}`;
      const baseId = asString(column.id) || `col-${key}`;
      const id = seenIds.has(baseId) ? `${baseId}-${index + 1}` : baseId;
      seenIds.add(id);

      return {
        ...column,
        id,
        key,
        label: asString(column.label),
        type: typeOf(column.type),
        required: Boolean(column.required),
        options: [
          ...new Set(
            asArray(column.options ?? column.enum)
              .map(asString)
              .filter(Boolean),
          ),
        ],
        description: asString(column.description),
      };
    });
};

// A table the visual editor understands: `{ columns: [], rows?: [] }`, or nothing at all yet.
export const isTableShape = (data) => {
  if (!isObject(data)) {
    return false;
  }
  if (Object.keys(data).length === 0) {
    return true;
  }
  return Array.isArray(data.columns) && (data.rows === undefined || Array.isArray(data.rows));
};

// One value from the sheet (always a string) back to the type of its column. Values that do not read as that type
// are kept as written, so nothing typed is lost.
export const castValue = (value, type) => {
  if (type === 'number') {
    if (isEmptyValue(value)) {
      return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : value;
  }

  if (type === 'boolean') {
    if (value === true || value === 'true') {
      return true;
    }
    if (value === false || value === 'false') {
      return false;
    }
    return isEmptyValue(value) ? null : value;
  }

  return value ?? '';
};

const cellText = (value) => {
  if (value === null || value === undefined) {
    return '';
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};

// The type a column's values read as, from the text the sheet gives back.
export const inferTextType = (values) => {
  const filled = asArray(values)
    .map(cellText)
    .filter((value) => value.trim() !== '');
  if (filled.length === 0) {
    return 'text';
  }
  if (filled.every((value) => value === 'true' || value === 'false')) {
    return 'boolean';
  }
  if (filled.every((value) => Number.isFinite(Number(value)))) {
    return 'number';
  }
  return filled.every((value) => ISO_DATE.test(value)) ? 'date' : 'text';
};

/**
 * What the sheet opens with. Each column travels under its stable id, not its key, so renaming a key or editing a
 * column's details here never changes what the sheet holds.
 */
export const sheetInputOf = (columns, rows) => ({
  columns: asArray(columns).map((column) => ({ key: column.id, label: column.label || column.key })),
  data: asArray(rows).map((row) =>
    Object.fromEntries(asArray(columns).map((column) => [column.id, cellText(isObject(row) ? row[column.key] : undefined)])),
  ),
});

// Equal for two tables the sheet would show the same way, whatever the keys, types or descriptions say.
export const sheetSignatureOf = (columns, rows) => JSON.stringify(sheetInputOf(columns, rows));

// Pairs every column the sheet returns with the column it already was here: by id first. A column the sheet added
// (no id) pairs with one an earlier draft of this same sheet created, by name and then by place; a column the sheet
// opened with and no longer returns was removed there, so it never stands in for a new one.
const matchSheetColumns = (sheetColumns, columns, openedIds) => {
  const byId = new Map(columns.map((column) => [column.id, column]));
  const opened = new Set(openedIds);
  const claimed = new Set(sheetColumns.map((sheetColumn) => byId.get(sheetColumn?.key)?.id).filter(Boolean));
  const unclaimed = columns.filter((column) => !claimed.has(column.id) && !opened.has(column.id));

  return sheetColumns.map((sheetColumn) => {
    const known = byId.get(sheetColumn?.key);
    if (known) {
      return known;
    }
    const label = asString(sheetColumn?.label);
    const byLabel = unclaimed.findIndex((column) => column.label === label);
    const index = byLabel >= 0 ? byLabel : 0;
    return unclaimed.length ? unclaimed.splice(index, 1)[0] : null;
  });
};

/**
 * Reads what the sheet gives back (a draft or a submission) as this dataset's columns and rows. The sheet owns the
 * columns: their order, names, additions and removals come from it. Each column keeps its key, details and stored
 * type; a column whose type was never chosen takes the type its values read as. Empty rows are dropped.
 * `openedIds` are the ids of the columns the sheet opened with.
 */
export const readSheetOutput = (payload, columns, openedIds = []) => {
  const current = asArray(columns);
  const sheetColumns = Array.isArray(payload?.columns)
    ? payload.columns
    : current.map((column) => ({ key: column.id, label: column.label || column.key }));
  const matrix = Array.isArray(payload?.data)
    ? payload.data
    : asArray(payload?.rows).map((row) => sheetColumns.map((sheetColumn) => (isObject(row) ? row[sheetColumn.key] : '')));
  const valuesAt = (index) => matrix.map((line) => cellText(Array.isArray(line) ? line[index] : ''));

  const matches = matchSheetColumns(sheetColumns, current, openedIds);
  const takenKeys = matches.filter(Boolean).map((column) => column.key);

  const nextColumns = sheetColumns.map((sheetColumn, index) => {
    const label = asString(sheetColumn?.label);
    const known = matches[index];
    if (known) {
      const type = known.type_source === 'inferred' ? inferTextType(valuesAt(index)) : known.type;
      return { ...known, label, type };
    }

    const key = uniqueKey(keyFromLabel(label) || `column_${index + 1}`, takenKeys);
    takenKeys.push(key);
    return {
      id: blockId('col'),
      key,
      label,
      type: inferTextType(valuesAt(index)),
      type_source: 'inferred',
      required: false,
      options: [],
      description: '',
    };
  });

  const rows = matrix
    .map((line) =>
      Object.fromEntries(
        nextColumns
          .map((column, index) => [column, cellText(Array.isArray(line) ? line[index] : '')])
          .filter(([, value]) => value !== '')
          .map(([column, value]) => [column.key, castValue(value, column.type)]),
      ),
    )
    .filter((row) => Object.keys(row).length > 0);

  return { columns: nextColumns, rows };
};

// A column's values read again as its new type, so changing a type never leaves numbers stored as text.
export const recastColumn = (rows, key, type) =>
  asArray(rows).map((row) => {
    if (!isObject(row) || !(key in row)) {
      return row;
    }
    return { ...row, [key]: castValue(cellText(row[key]), type) };
  });

// The rows a «convert to table» can read: an array of objects, or an object holding exactly one array of objects.
export const findTabularRows = (data) => {
  if (isRecordList(data)) {
    return { rows: data, containerKey: null };
  }
  if (!isObject(data) || data.columns !== undefined) {
    return null;
  }

  const candidates = Object.keys(data).filter((key) => isRecordList(data[key]));
  return candidates.length === 1 ? { rows: data[candidates[0]], containerKey: candidates[0] } : null;
};

const inferColumnOf = (key, values) => {
  const filled = values.filter((value) => !isEmptyValue(value));
  const base = {
    id: `col-${key}`,
    key,
    label: labelFromKey(key) || key,
    type: 'text',
    required: false,
    options: [],
    description: '',
  };

  if (filled.length === 0) {
    return base;
  }
  if (filled.every((value) => typeof value === 'boolean')) {
    return { ...base, type: 'boolean' };
  }
  if (filled.every((value) => typeof value === 'number' && Number.isFinite(value))) {
    return { ...base, type: 'number' };
  }
  if (!filled.every((value) => typeof value === 'string')) {
    return base;
  }
  if (filled.every((value) => ISO_DATE.test(value))) {
    return { ...base, type: 'date' };
  }

  const distinct = [...new Set(filled)];
  const repeats = filled.length >= distinct.length * 2;
  const short = distinct.every((value) => value.length <= SELECT_MAX_LENGTH);
  return distinct.length <= SELECT_MAX_OPTIONS && repeats && short ? { ...base, type: 'select', options: distinct } : base;
};

const flatValue = (value) => (value !== null && typeof value === 'object' ? JSON.stringify(value) : value);

/**
 * Reads a dataset of another shape as a table: columns from every key the rows use (in order of appearance) with a
 * type inferred from their values. Nested values become JSON text. Keys that sat next to the rows are kept.
 * Answers `{ structured_data, columns, rows, containerKey }`, or `null` when there are no rows to read.
 */
export const inferTable = (data) => {
  const found = findTabularRows(data);
  if (!found) {
    return null;
  }

  const keys = [...new Set(found.rows.flatMap((row) => Object.keys(row)))];
  const rows = found.rows.map((row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, flatValue(value)])));
  const columns = keys.map((key) =>
    inferColumnOf(
      key,
      rows.map((row) => row[key]),
    ),
  );

  const kept = isObject(data) ? Object.fromEntries(Object.entries(data).filter(([key]) => key !== found.containerKey)) : {};
  return { structured_data: { ...kept, columns, rows }, columns, rows, containerKey: found.containerKey };
};

const histogramOf = (numbers, min, max) => {
  if (numbers.length === 0 || min === max) {
    return [];
  }

  const width = (max - min) / HISTOGRAM_BINS;
  const bins = Array.from({ length: HISTOGRAM_BINS }, () => 0);
  numbers.forEach((number) => {
    bins[Math.min(HISTOGRAM_BINS - 1, Math.floor((number - min) / width))] += 1;
  });
  return bins;
};

// What a column holds: how full it is, how varied, its range for numbers and its most frequent values.
export const profileColumn = (rows, column) => {
  const values = asArray(rows).map((row) => (isObject(row) ? row[column.key] : undefined));
  const filled = values.filter((value) => !isEmptyValue(value));
  const counts = new Map();
  filled.forEach((value) => {
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    counts.set(text, (counts.get(text) || 0) + 1);
  });

  const numbers = column.type === 'number' ? filled.map(Number).filter(Number.isFinite) : [];
  const min = numbers.length ? Math.min(...numbers) : null;
  const max = numbers.length ? Math.max(...numbers) : null;
  const mean = numbers.length ? numbers.reduce((sum, number) => sum + number, 0) / numbers.length : null;

  return {
    total: values.length,
    empty: values.length - filled.length,
    emptyPercent: values.length ? Math.round(((values.length - filled.length) / values.length) * 100) : 0,
    distinct: counts.size,
    min,
    max,
    mean,
    histogram: histogramOf(numbers, min, max),
    top: [...counts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 3)
      .map(([value, count]) => ({ value, count })),
  };
};

// Moves a column's values to a new key in every row, so renaming a column never orphans its data.
export const renameRowKey = (rows, fromKey, toKey) =>
  asArray(rows).map((row) => {
    if (!isObject(row) || !(fromKey in row)) {
      return row;
    }
    const { [fromKey]: value, ...rest } = row;
    return { ...rest, [toKey]: value };
  });
