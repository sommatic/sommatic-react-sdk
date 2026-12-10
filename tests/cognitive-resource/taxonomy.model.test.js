import { test } from 'node:test';
import assert from 'node:assert/strict';

import taxonomyModel, {
  taxonomyCategoriesOf,
  taxonomyDuplicatesOf,
  withTaxonomyCategories,
} from '../../src/components/cognitive-resource/editor/content-editors/models/taxonomy.model.js';

const LABELS = { common: { categoryFallback: 'Category {index}' } };

const contentOf = (categories) => ({ format: 'json', structured_data: { categories } });

test('normalize keeps existing ids of categories and subcategories', () => {
  const content = taxonomyModel.normalize(
    contentOf([{ id: 'cat_keep', name: 'Billing', subcategories: [{ id: 'sub_keep', name: 'Refunds' }, 'Invoices'] }]),
  );

  const [category] = content.structured_data.categories;
  assert.equal(category.id, 'cat_keep');
  assert.equal(category.subcategories[0].id, 'sub_keep');
  assert.ok(category.subcategories[1].id.startsWith('sub_'));
  assert.equal(category.subcategories[1].name, 'Invoices');
});

test('normalize gives a new id to an entry that repeats an id already used', () => {
  const content = taxonomyModel.normalize(
    contentOf([
      { id: 'dup', name: 'A', subcategories: [{ id: 'dup', name: 'a1' }] },
      { id: 'dup', name: 'B' },
    ]),
  );

  const ids = [
    content.structured_data.categories[0].id,
    content.structured_data.categories[0].subcategories[0].id,
    content.structured_data.categories[1].id,
  ];
  assert.equal(ids[0], 'dup');
  assert.equal(new Set(ids).size, 3);
});

test('normalize refuses categories that are not objects', () => {
  assert.equal(taxonomyModel.normalize(contentOf(['Billing'])), null);
  assert.equal(taxonomyModel.normalize({}), null);
});

test('categories saved without ids get the same positional ids every time', () => {
  const content = contentOf([{ name: 'Billing', subcategories: [{ name: 'Refunds' }] }]);

  const [category] = taxonomyCategoriesOf(content);
  assert.equal(category.id, 'cat_p0');
  assert.equal(category.subcategories[0].id, 'cat_p0_s0');
  assert.deepEqual(taxonomyCategoriesOf(content), [category]);
});

test('repeated names are flagged by kind', () => {
  const categories = taxonomyCategoriesOf(
    contentOf([
      {
        id: 'billing',
        name: 'Billing',
        subcategories: [
          { id: 'double', name: 'Double charge' },
          { id: 'double-again', name: 'double charge' },
          { id: 'refunds-sub', name: 'Refunds' },
          { id: 'late', name: 'Late delivery' },
        ],
      },
      { id: 'refunds', name: 'Refunds', subcategories: [] },
      { id: 'delivery', name: 'Delivery', subcategories: [{ id: 'late-again', name: 'Late delivery' }] },
      { id: 'billing-again', name: ' billing ', subcategories: [] },
    ]),
  );

  assert.deepEqual(taxonomyDuplicatesOf(categories), {
    'billing-again': { kind: 'category' },
    'double-again': { kind: 'sibling' },
    'refunds-sub': { kind: 'alsoCategory' },
    'late-again': { kind: 'elsewhere', category: 'Billing' },
  });
});

test('empty names are never flagged', () => {
  const categories = taxonomyCategoriesOf(
    contentOf([
      {
        id: 'a',
        name: '',
        subcategories: [
          { id: 'a1', name: '' },
          { id: 'a2', name: '' },
        ],
      },
      { id: 'b', name: '', subcategories: [] },
    ]),
  );

  assert.deepEqual(taxonomyDuplicatesOf(categories), {});
});

test('the outline lists the categories with their subcategory counts and flags repeated names', () => {
  const outline = taxonomyModel.outlineOf(
    contentOf([
      { id: 'a', name: 'Billing', subcategories: [{ name: 'Refunds' }, { name: 'Invoices' }] },
      { id: 'b', name: '', subcategories: [] },
      { id: 'c', name: 'billing', subcategories: [{ name: 'Other' }] },
    ]),
    LABELS,
  );

  assert.deepEqual(outline, [
    { id: 'a', label: 'Billing', count: 2 },
    { id: 'b', label: 'Category 2', count: 0 },
    { id: 'c', label: 'billing', count: 1, tone: 'warning' },
  ]);
});

test('an empty content has an empty outline', () => {
  assert.deepEqual(taxonomyModel.outlineOf({}, LABELS), []);
  assert.deepEqual(taxonomyModel.outlineOf(taxonomyModel.empty(), LABELS), []);
});

test('writing categories keeps the rest of the content', () => {
  const content = { format: 'json', structured_data: { categories: [], version: 2 } };

  const next = withTaxonomyCategories(content, [{ id: 'x', name: 'A', description: '', subcategories: [] }]);

  assert.equal(next.structured_data.version, 2);
  assert.equal(next.structured_data.categories[0].name, 'A');
});

test('routing fields and sibling keys of a stored taxonomy survive normalization and visual edits', async () => {
  const { default: model, taxonomyCategoriesOf, withTaxonomyCategories } = await import(
    '../../src/components/cognitive-resource/editor/content-editors/models/taxonomy.model.js'
  );
  const stored = {
    format: 'json',
    structured_data: {
      precedence_rules: ['juridica first'],
      _audit: { by: 'ops' },
      categories: [
        { name: 'Jurídica', gate: 'g1', nivel_destino: 2, subcategories: [{ name: 'Tutelas', cons: 7, subcategories: [{ name: 'Urgente' }] }] },
      ],
    },
  };

  const normalized = model.normalize(stored);
  assert.deepEqual(normalized.structured_data.precedence_rules, ['juridica first']);
  assert.equal(normalized.structured_data.categories[0].gate, 'g1');
  assert.equal(normalized.structured_data.categories[0].subcategories[0].cons, 7);
  assert.equal(normalized.structured_data.categories[0].subcategories[0].subcategories[0].name, 'Urgente');

  const edited = withTaxonomyCategories(stored, taxonomyCategoriesOf(stored));
  assert.equal(edited.structured_data.categories[0].nivel_destino, 2);
  assert.deepEqual(edited.structured_data._audit, { by: 'ops' });
});
