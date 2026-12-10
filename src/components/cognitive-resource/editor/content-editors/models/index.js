import textModel from './text.model.js';
import listModel from './list.model.js';
import taxonomyModel from './taxonomy.model.js';
import documentModel from './document.model.js';
import referenceModel from './reference.model.js';
import datasetModel from './dataset.model.js';
import policyModel from './policy.model.js';
import manualModel from './manual.model.js';

/**
 * The content model of each resource type: `empty()` is a new resource's content, `normalize(raw)` turns any accepted
 * shape into the stored one (or `null` when it does not fit the type) and `outlineOf(content, labels)` lists the blocks
 * the navigation shows under Content, as `[{ id, label, count?, tone?, children? }]`.
 */
export const CONTENT_MODELS = {
  text: textModel,
  list: listModel,
  taxonomy: taxonomyModel,
  document: documentModel,
  reference: referenceModel,
  dataset: datasetModel,
  policy: policyModel,
  manual: manualModel,
};
