import { asArray, isObject } from './model.helpers.js';
import { isTableShape, normalizeColumns } from '../dataset/dataset.utils.js';

export const DATASET_SECTION_IDS = { schema: 'ds-schema', data: 'ds-data', custom: 'ds-custom' };

const tableOf = (data) => ({ ...data, columns: normalizeColumns(data.columns), rows: asArray(data.rows) });

// Dataset: a table of typed columns and rows, built in the sheet. Data of any other shape (for example what a workflow reads) is kept
// exactly as written: it is only turned into a table when someone asks for it.
const datasetModel = {
  empty: () => ({ format: 'json', structured_data: { columns: [], rows: [] } }),
  normalize: (raw) => {
    const wrapped = isObject(raw) && (raw.structured_data !== undefined || raw.format !== undefined);
    const data = wrapped ? (raw.structured_data ?? {}) : raw;
    if (!isObject(data) && !Array.isArray(data)) {
      return null;
    }

    const base = wrapped ? raw : {};
    return { ...base, format: 'json', structured_data: isTableShape(data) ? tableOf(data) : data };
  },
  outlineOf: (content, labels = {}) => {
    const copy = labels.datasetEditor || {};
    const data = (datasetModel.normalize(content) || datasetModel.empty()).structured_data;

    if (!isTableShape(data)) {
      return [{ id: DATASET_SECTION_IDS.custom, label: copy.customStructureTitle, tone: 'warning' }];
    }

    return [
      { id: DATASET_SECTION_IDS.data, label: copy.data, count: data.rows.length },
      {
        id: DATASET_SECTION_IDS.schema,
        label: copy.schema,
        count: data.columns.length,
        children: data.columns.map((column) => ({ id: column.id, label: column.label || column.key })),
      },
    ];
  },
};

export default datasetModel;
