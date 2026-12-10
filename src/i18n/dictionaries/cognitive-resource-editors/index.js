import { contentShellLabels } from './shell.labels.js';
import { textEditorLabels } from './text.labels.js';
import { listEditorLabels } from './list.labels.js';
import { taxonomyEditorLabels } from './taxonomy.labels.js';
import { documentEditorLabels } from './document.labels.js';
import { referenceEditorLabels } from './reference.labels.js';
import { datasetEditorLabels } from './dataset.labels.js';
import { policyEditorLabels } from './policy.labels.js';
import { manualEditorLabels } from './manual.labels.js';

const SOURCES = [
  contentShellLabels,
  textEditorLabels,
  listEditorLabels,
  taxonomyEditorLabels,
  documentEditorLabels,
  referenceEditorLabels,
  datasetEditorLabels,
  policyEditorLabels,
  manualEditorLabels,
];

// The content editors' labels of one locale. Each editor owns its file; a key defined here replaces the same key of
// cognitive-resource.labels.js.
export const cognitiveResourceEditorLabelsOf = (locale) =>
  SOURCES.reduce((labels, source) => ({ ...labels, ...source[locale] }), {});
