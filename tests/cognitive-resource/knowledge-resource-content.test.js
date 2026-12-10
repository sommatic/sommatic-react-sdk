import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeKnowledgeResourceContent,
  parseKnowledgeResourceJson,
  readImportedKnowledgeContent,
} from '../../src/components/cognitive-resource/knowledgeResourceContent.schemas.js';
import { ownerNameOf, textOf } from '../../src/components/cognitive-resource/cognitiveResource.utils.js';

test('an export of another type is refused and names both types', () => {
  const result = readImportedKnowledgeContent({ name: 'list' }, { resource_type: { name: 'text' }, content: { text: 'hi' } });

  assert.deepEqual(result, { success: false, reason: 'type-mismatch', expectedType: 'list', foundType: 'text' });
});

test('only the content of an import is returned, never the rest of the resource', () => {
  const imported = { name: { id: 1, name: 'x' }, resource_type: 'text', content: { text: '# Hello' } };

  const result = readImportedKnowledgeContent('text', imported);

  assert.deepEqual(result, { success: true, content: { format: 'markdown', text: '# Hello' } });
});

test('a JSON that does not fit the type is refused', () => {
  const result = readImportedKnowledgeContent('text', { updatedAt: 1, createdAt: 2, id: 3, name: 'row' });

  assert.equal(result.success, false);
  assert.equal(result.reason, 'invalid-shape');
});

test('list items accept plain strings and objects', () => {
  const content = normalizeKnowledgeResourceContent('list', ['a', { value: 'b', description: 'second' }]);

  const withoutIds = content.structured_data.items.map(({ id, ...item }) => item);

  assert.deepEqual(withoutIds, [
    { key: '', value: 'a', description: '' },
    { key: '', value: 'b', description: 'second' },
  ]);
  assert.ok(content.structured_data.items.every((item) => item.id.startsWith('it_')));
});

test('taxonomy subcategories given as strings become objects', () => {
  const content = normalizeKnowledgeResourceContent({ name: 'taxonomy' }, { categories: [{ name: 'Billing', subcategories: ['Refunds'] }] });

  const [subcategory] = content.structured_data.categories[0].subcategories;

  assert.equal(subcategory.name, 'Refunds');
  assert.equal(subcategory.description, '');
  assert.ok(subcategory.id);
});

test('textOf renders objects by their name and never returns an object', () => {
  assert.equal(textOf({ id: 3, name: 'urgent', createdAt: 1 }), 'urgent');
  assert.equal(textOf({ id: 3 }), '');
  assert.equal(textOf(['a', { name: 'b' }]), 'a, b');
});

test('the owner reads as the creator name when the creator owns the resource', () => {
  const resource = { governance: { owner_user_id: 'u-1' }, created: { user: { identity: 'u-1', display_name: 'Priya Sharma' } } };

  assert.equal(ownerNameOf(resource), 'Priya Sharma');
  assert.equal(ownerNameOf({ governance: { owner_user_id: 'u-2' } }), 'u-2');
  assert.equal(ownerNameOf({}), '');
});

test('code view JSON reports the line and column where parsing stopped', () => {
  const result = parseKnowledgeResourceJson('text', '{\n  "text": "a",\n  oops\n}');

  assert.equal(result.success, false);
  assert.equal(result.reason, 'invalid-json');
  assert.equal(result.line, 3);
});

test('code view JSON of the wrong shape is refused and valid JSON is normalized', () => {
  assert.deepEqual(parseKnowledgeResourceJson('list', '{"rows": 1}'), { success: false, reason: 'invalid-shape' });
  assert.equal(parseKnowledgeResourceJson('text', '{"text": "Hola"}').content.text, 'Hola');
});
