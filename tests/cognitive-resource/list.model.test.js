import { test } from 'node:test';
import assert from 'node:assert/strict';

import listModel, {
  OUTLINE_LIMIT,
  listDuplicatesOf,
  listItemsOf,
  withListItems,
} from '../../src/components/cognitive-resource/editor/content-editors/models/list.model.js';

const LABELS = { common: { itemFallback: 'Item {index}' }, listEditor: { outlineMore: '{count} more items' } };

const contentOf = (items) => ({ format: 'json', structured_data: { items } });

test('normalize keeps existing ids and gives new ones only to items without one', () => {
  const content = listModel.normalize(contentOf([{ id: 'it_keep', value: 'a' }, { value: 'b' }]));

  const [first, second] = content.structured_data.items;
  assert.equal(first.id, 'it_keep');
  assert.ok(second.id.startsWith('it_'));
  assert.notEqual(second.id, 'it_keep');
});

test('normalize replaces an id that repeats an earlier one', () => {
  const content = listModel.normalize(
    contentOf([
      { id: 'same', value: 'a' },
      { id: 'same', value: 'b' },
    ]),
  );

  const [first, second] = content.structured_data.items;
  assert.equal(first.id, 'same');
  assert.notEqual(second.id, 'same');
});

test('normalize refuses items that are neither text nor objects', () => {
  assert.equal(listModel.normalize(contentOf([['nested']])), null);
  assert.equal(listModel.normalize({ structured_data: {} }), null);
});

test('items saved without ids get the same positional ids every time', () => {
  const content = contentOf([{ value: 'a' }, { value: 'b' }]);

  assert.deepEqual(
    listItemsOf(content).map((item) => item.id),
    listItemsOf(content).map((item) => item.id),
  );
  assert.deepEqual(
    listItemsOf(content).map((item) => item.id),
    ['it_p0', 'it_p1'],
  );
});

test('a repeated value points at the first item with that value, ignoring case and spaces', () => {
  const items = listItemsOf(
    contentOf([
      { id: 'a', value: 'Desk' },
      { id: 'b', value: 'Other' },
      { id: 'c', value: ' desk ' },
      { id: 'd', value: '' },
      { id: 'e', value: '' },
    ]),
  );

  assert.deepEqual(listDuplicatesOf(items), { c: 0 });
});

test('the outline lists the items and flags only the repeated one', () => {
  const outline = listModel.outlineOf(
    contentOf([
      { id: 'a', value: 'Desk' },
      { id: 'b', value: '' },
      { id: 'c', value: 'desk' },
    ]),
    LABELS,
  );

  assert.deepEqual(outline, [
    { id: 'a', label: 'Desk' },
    { id: 'b', label: 'Item 2' },
    { id: 'c', label: 'desk', tone: 'warning' },
  ]);
});

test('a long outline stops at the limit and ends with an entry for the rest', () => {
  const items = Array.from({ length: OUTLINE_LIMIT + 7 }, (_, index) => ({ id: `it_${index}`, value: `Value ${index}` }));

  const outline = listModel.outlineOf(contentOf(items), LABELS);

  assert.equal(outline.length, OUTLINE_LIMIT + 1);
  assert.deepEqual(outline[OUTLINE_LIMIT], { id: `it_${OUTLINE_LIMIT}`, label: '7 more items' });
});

test('an empty content has an empty outline', () => {
  assert.deepEqual(listModel.outlineOf({}, LABELS), []);
  assert.deepEqual(listModel.outlineOf(listModel.empty(), LABELS), []);
});

test('writing items keeps the rest of the content', () => {
  const content = { format: 'json', structured_data: { items: [], extra: true }, note: 'kept' };

  const next = withListItems(content, [{ id: 'x', key: '', value: 'a', description: '' }]);

  assert.equal(next.note, 'kept');
  assert.equal(next.structured_data.extra, true);
  assert.equal(next.structured_data.items.length, 1);
});

test('a list stored in a structure of its own is kept as written and flagged as custom', async () => {
  const { default: model, isCustomListContent } = await import(
    '../../src/components/cognitive-resource/editor/content-editors/models/list.model.js'
  );
  const stored = { format: 'json', structured_data: { mailboxes: ['a@b.co'], groups: { legal: ['a@b.co'] } } };

  assert.equal(isCustomListContent(stored), true);
  assert.deepEqual(model.normalize(stored).structured_data, stored.structured_data);
  assert.equal(isCustomListContent({ structured_data: { items: [] } }), false);
});
