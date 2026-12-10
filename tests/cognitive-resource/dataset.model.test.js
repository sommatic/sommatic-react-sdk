import { test } from 'node:test';
import assert from 'node:assert/strict';

import datasetModel from '../../src/components/cognitive-resource/editor/content-editors/models/dataset.model.js';
import {
  castValue,
  findTabularRows,
  inferTable,
  keyFromLabel,
  profileColumn,
  readSheetOutput,
  recastColumn,
  sheetInputOf,
  sheetSignatureOf,
} from '../../src/components/cognitive-resource/editor/content-editors/dataset/dataset.utils.js';

const LABELS = { datasetEditor: { schema: 'Schema', data: 'Data', customStructureTitle: 'Custom structure' } };

test('a dataset of another shape is kept exactly as written', () => {
  const registry = { entries: [{ label: 'billing', examples: ['invoice'] }], version: 2 };

  const content = datasetModel.normalize({ format: 'json', structured_data: registry, source: { sync_mode: 'manual' } });

  assert.deepEqual(content.structured_data, registry);
  assert.equal(content.structured_data, registry);
  assert.deepEqual(content.source, { sync_mode: 'manual' });
});

test('an empty dataset reads as an empty table', () => {
  assert.deepEqual(datasetModel.normalize({ format: 'json', structured_data: {} }).structured_data, { columns: [], rows: [] });
});

test('table columns get stable ids, known types and their extra fields', () => {
  const content = datasetModel.normalize({
    structured_data: { columns: [{ key: 'score', label: 'Score', type: 'integer', unit: 'pts' }, 'name'], rows: [{ score: 3 }] },
  });

  const [score, name] = content.structured_data.columns;
  assert.equal(score.id, 'col-score');
  assert.equal(score.type, 'number');
  assert.equal(score.unit, 'pts');
  assert.equal(name.key, 'name');
  assert.equal(name.type, 'text');
  assert.deepEqual(datasetModel.normalize(content), content);
});

test('the outline lists the data with its row count, then the schema with its columns', () => {
  const outline = datasetModel.outlineOf(
    { structured_data: { columns: [{ id: 'c1', key: 'nit', label: 'NIT' }, { key: 'city' }], rows: [{}, {}, {}] } },
    LABELS,
  );

  assert.deepEqual(outline, [
    { id: 'ds-data', label: 'Data', count: 3 },
    {
      id: 'ds-schema',
      label: 'Schema',
      count: 2,
      children: [
        { id: 'c1', label: 'NIT' },
        { id: 'col-city', label: 'city' },
      ],
    },
  ]);
  assert.deepEqual(datasetModel.outlineOf({ structured_data: { entries: [] } }, LABELS), [
    { id: 'ds-custom', label: 'Custom structure', tone: 'warning' },
  ]);
});

const COLUMNS = [
  {
    id: 'c1',
    key: 'city',
    label: 'City',
    type: 'text',
    type_source: 'manual',
    required: true,
    options: [],
    description: 'Where it is',
  },
  {
    id: 'c2',
    key: 'score',
    label: 'Score',
    type: 'number',
    type_source: 'manual',
    required: false,
    options: [],
    description: '',
  },
];

test('the sheet opens with every column under its id and every value as text', () => {
  assert.deepEqual(sheetInputOf(COLUMNS, [{ city: 'Cali', score: 4.5 }, { city: 'Pasto' }]), {
    columns: [
      { key: 'c1', label: 'City' },
      { key: 'c2', label: 'Score' },
    ],
    data: [
      { c1: 'Cali', c2: '4.5' },
      { c1: 'Pasto', c2: '' },
    ],
  });
});

test('the sheet owns the columns: renamed, moved and new ones arrive, and each known column keeps its details', () => {
  const table = readSheetOutput(
    {
      columns: [
        { key: 'c2', label: 'Score' },
        { key: 'c1', label: 'Ciudad' },
        { key: null, label: 'Fecha de corte' },
      ],
      data: [
        ['4.5', 'Cali', '2027-01-20'],
        ['', '', ''],
        ['n/a', 'Pasto', ''],
      ],
    },
    COLUMNS,
  );

  assert.deepEqual(
    table.columns.map(({ id, ...column }) => ({ ...column, hasId: Boolean(id) })),
    [
      { ...COLUMNS[1], label: 'Score', hasId: true },
      { ...COLUMNS[0], label: 'Ciudad', hasId: true },
      {
        key: 'fecha_de_corte',
        label: 'Fecha de corte',
        type: 'date',
        type_source: 'inferred',
        required: false,
        options: [],
        description: '',
        hasId: true,
      },
    ].map(({ id, ...column }) => column),
  );
  assert.equal(table.columns[0].id, 'c2');
  assert.equal(table.columns[1].id, 'c1');
  assert.deepEqual(table.rows, [
    { score: 4.5, city: 'Cali', fecha_de_corte: '2027-01-20' },
    { score: 'n/a', city: 'Pasto' },
  ]);
});

test('a column removed in the sheet leaves the dataset, and a new one keeps its id across drafts', () => {
  const opened = ['c1', 'c2'];
  const first = readSheetOutput(
    {
      columns: [
        { key: 'c1', label: 'City' },
        { key: null, label: 'Zona' },
      ],
      data: [['Cali', 'Sur']],
    },
    COLUMNS,
    opened,
  );
  const zona = first.columns[1];
  assert.deepEqual(
    first.columns.map((column) => column.key),
    ['city', 'zona'],
  );

  const second = readSheetOutput(
    {
      columns: [
        { key: 'c1', label: 'City' },
        { key: null, label: 'Zona' },
      ],
      data: [
        ['Cali', 'Sur'],
        ['Neiva', 'Centro'],
      ],
    },
    first.columns.map((column) => (column.id === zona.id ? { ...column, description: 'Region' } : column)),
    opened,
  );
  assert.equal(second.columns[1].id, zona.id);
  assert.equal(second.columns[1].description, 'Region');
  assert.equal(second.rows.length, 2);
});

test('the current sheet, which returns only the columns it was given, still reads by position', () => {
  const table = readSheetOutput({ rows: [], data: [['Cali', '7']] }, COLUMNS);
  assert.deepEqual(
    table.columns.map((column) => column.id),
    ['c1', 'c2'],
  );
  assert.deepEqual(table.rows, [{ city: 'Cali', score: 7 }]);
});

test('an inferred type follows the values until someone chooses one', () => {
  const inferred = [
    { id: 'c9', key: 'total', label: 'Total', type: 'text', type_source: 'inferred', options: [], description: '' },
  ];
  assert.equal(readSheetOutput({ data: [['12'], ['3.5']] }, inferred).columns[0].type, 'number');
  assert.equal(readSheetOutput({ data: [['12'], ['x']] }, inferred).columns[0].type, 'text');
});

test('details and keys never change what the sheet shows, so they never reopen it', () => {
  const rows = [{ city: 'Cali', score: 4.5 }];
  const renamed = COLUMNS.map((column) => (column.id === 'c1' ? { ...column, key: 'ciudad', description: 'Otra' } : column));
  assert.equal(sheetSignatureOf(COLUMNS, rows), sheetSignatureOf(renamed, [{ ciudad: 'Cali', score: 4.5 }]));
  assert.notEqual(sheetSignatureOf(COLUMNS, rows), sheetSignatureOf(COLUMNS, [{ city: 'Cali', score: 5 }]));
});

test('changing a type reads the column again as that type', () => {
  assert.deepEqual(recastColumn([{ score: '4.5' }, { score: 'n/a' }, { other: 1 }], 'score', 'number'), [
    { score: 4.5 },
    { score: 'n/a' },
    { other: 1 },
  ]);
  assert.equal(castValue('0', 'number'), 0);
});

test('convert to table infers columns and types from an object holding one list of records', () => {
  const data = {
    version: 2,
    entries: [
      { name: 'Acme', score: 4.6, active: true, since: '2024-01-10', tier: 'gold', meta: { a: 1 } },
      { name: 'Beta', score: 3.1, active: false, since: '2023-05-02', tier: 'gold' },
      { name: 'Gamma', score: 4.9, active: true, since: '2022-11-30', tier: 'silver' },
      { name: 'Delta', score: 2, active: true, since: '2021-02-01', tier: 'silver' },
    ],
  };

  const table = inferTable(data);

  assert.equal(table.containerKey, 'entries');
  assert.deepEqual(
    table.columns.map(({ key, type, options }) => ({ key, type, options })),
    [
      { key: 'name', type: 'text', options: [] },
      { key: 'score', type: 'number', options: [] },
      { key: 'active', type: 'boolean', options: [] },
      { key: 'since', type: 'date', options: [] },
      { key: 'tier', type: 'select', options: ['gold', 'silver'] },
      { key: 'meta', type: 'text', options: [] },
    ],
  );
  assert.equal(table.rows[0].meta, '{"a":1}');
  assert.equal(table.structured_data.version, 2);
  assert.equal(table.structured_data.entries, undefined);
  assert.equal(table.structured_data.rows.length, 4);
});

test('only an array of records or an object with exactly one can be converted', () => {
  assert.deepEqual(findTabularRows([{ a: 1 }]), { rows: [{ a: 1 }], containerKey: null });
  assert.equal(findTabularRows({ a: [{ x: 1 }], b: [{ y: 2 }] }), null);
  assert.equal(findTabularRows({ a: ['x'] }), null);
  assert.equal(findTabularRows([]), null);
  assert.equal(inferTable({ value: 1 }), null);
});

test('a column profile counts empties, distinct values and the range of numbers', () => {
  const rows = [{ score: 3 }, { score: 5 }, { score: '' }, { score: 4 }];

  const profile = profileColumn(rows, { key: 'score', type: 'number' });

  assert.equal(profile.emptyPercent, 25);
  assert.equal(profile.distinct, 3);
  assert.equal(profile.min, 3);
  assert.equal(profile.max, 5);
  assert.equal(profile.mean, 4);
  assert.equal(
    profile.histogram.reduce((sum, count) => sum + count, 0),
    3,
  );
});

test('keys come from labels without accents or symbols', () => {
  assert.equal(keyFromLabel('Razón social'), 'razon_social');
  assert.equal(keyFromLabel('  NIT / RUT '), 'nit_rut');
  assert.equal(keyFromLabel('名称'), '');
});
