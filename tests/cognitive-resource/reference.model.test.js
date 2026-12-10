import { test } from 'node:test';
import assert from 'node:assert/strict';

import referenceModel from '../../src/components/cognitive-resource/editor/content-editors/models/reference.model.js';

const LABELS = { referenceEditor: { sourceSection: 'Source', factsSection: 'Key facts', excerptsSection: 'Excerpts' } };

test('a legacy reference maps its known keys and turns every other plain value into a fact', () => {
  const content = referenceModel.normalize({
    url: 'https://example.com/law',
    structured_data: { title: 'Data protection law', jurisdiction: 'CO', in_force_since: '2013-10-18', articles: 49, binding: true },
  });

  const data = content.structured_data;
  assert.equal(data.title, 'Data protection law');
  assert.equal(data.jurisdiction, 'CO');
  assert.equal(data.effective_from, '2013-10-18');
  assert.equal(data.publisher, '');
  assert.deepEqual(
    data.facts.map(({ label, value }) => ({ label, value })),
    [
      { label: 'Articles', value: '49' },
      { label: 'Binding', value: 'true' },
    ],
  );
  assert.deepEqual(data.excerpts, []);
  assert.equal(data.in_force_since, undefined);
});

test('nested legacy values are kept untouched and nothing is lost', () => {
  const content = referenceModel.normalize({ url: '', structured_data: { title: { es: 'Ley' }, sections: [{ n: 1 }] } });

  assert.deepEqual(content.structured_data.sections, [{ n: 1 }]);
  assert.equal(content.structured_data.title, '');
  assert.deepEqual(content.structured_data.facts.map(({ label, value }) => ({ label, value })), [{ label: 'Title', value: '{"es":"Ley"}' }]);
});

test('normalizing twice gives the same content, ids included', () => {
  const raw = { url: 'https://x.test', structured_data: { citation: 'L1', extra: 'kept', excerpts: ['Quoted text'] } };

  const once = referenceModel.normalize(raw);
  const twice = referenceModel.normalize(once);

  assert.deepEqual(twice, once);
  assert.equal(once.structured_data.excerpts[0].quote, 'Quoted text');
  assert.ok(once.structured_data.excerpts[0].id);
});

test('a reference without url nor structured data does not fit', () => {
  assert.equal(referenceModel.normalize({ text: 'hi' }), null);
  assert.equal(referenceModel.normalize({ url: 'x', structured_data: [] }), null);
});

test('the outline lists the source, the excerpts and the facts with their counts', () => {
  const outline = referenceModel.outlineOf(
    { url: 'https://x.test', structured_data: { facts: [{ id: 'f1', label: 'A', value: 'B' }], excerpts: [{ quote: 'Q' }, { quote: 'R' }] } },
    LABELS,
  );

  assert.deepEqual(outline, [
    { id: 'ref-source', label: 'Source' },
    { id: 'ref-excerpts', label: 'Excerpts', count: 2 },
    { id: 'ref-facts', label: 'Key facts', count: 1 },
  ]);
});
