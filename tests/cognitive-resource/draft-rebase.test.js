import { test } from 'node:test';
import assert from 'node:assert/strict';

import { rebaseDraft } from '../../src/components/cognitive-resource/editor/cognitiveResourceDraft.utils.js';

const content = { format: 'markdown', text: 'saved' };
const savedEntity = { id: 'kr-1', name: 'Old name', tags: ['a'], content };

test('a rename keeps the unsaved content and takes the new name', () => {
  const draft = { ...savedEntity, content: { format: 'markdown', text: 'unsaved edit' } };
  const renamed = { ...savedEntity, name: 'New name' };

  const rebased = rebaseDraft({ draft, previousEntity: savedEntity, nextEntity: renamed });

  assert.equal(rebased.name, 'New name');
  assert.equal(rebased.content.text, 'unsaved edit');
});

test('a tag change keeps every other draft field', () => {
  const draft = { ...savedEntity, description: 'draft description' };
  const retagged = { ...savedEntity, tags: ['a', 'b'] };

  const rebased = rebaseDraft({ draft, previousEntity: savedEntity, nextEntity: retagged });

  assert.deepEqual(rebased.tags, ['a', 'b']);
  assert.equal(rebased.description, 'draft description');
});

test('a field the host added is taken, and nothing changes when the host sends the same values', () => {
  const draft = { ...savedEntity, content: { text: 'unsaved' } };

  const withFlag = rebaseDraft({
    draft,
    previousEntity: savedEntity,
    nextEntity: { ...savedEntity, has_unpublished_changes: true },
  });
  assert.equal(withFlag.has_unpublished_changes, true);
  assert.equal(withFlag.content.text, 'unsaved');

  const unchanged = rebaseDraft({ draft, previousEntity: savedEntity, nextEntity: { ...savedEntity } });
  assert.deepEqual(unchanged, draft);
});
