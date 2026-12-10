import { test } from 'node:test';
import assert from 'node:assert/strict';

import documentModel from '../../src/components/cognitive-resource/editor/content-editors/models/document.model.js';

test('legacy file_type and file_size read as mime_type and size_bytes, and the storage URL is kept', () => {
  const content = documentModel.normalize({
    format: 'file-reference',
    file_ref: { file_name: 'contract.pdf', file_type: 'application/pdf', file_size: '2048', storage_url: 'https://files.test/c.pdf' },
  });

  assert.deepEqual(content.file_ref, {
    file_name: 'contract.pdf',
    mime_type: 'application/pdf',
    size_bytes: 2048,
    storage_url: 'https://files.test/c.pdf',
  });
});

test('a storage key without provider is an LLC storage object', () => {
  const content = documentModel.normalize({ file_ref: { storage_key: 'sto-1', file_name: 'a.txt', mime_type: 'text/plain', size_bytes: 3 } });

  assert.equal(content.file_ref.storage_provider, 'llc');
  assert.deepEqual(documentModel.normalize(content), content);
});

test('an empty document stays empty and content without a file reference does not fit', () => {
  assert.deepEqual(documentModel.normalize(documentModel.empty()), { format: 'file-reference', file_ref: {} });
  assert.equal(documentModel.normalize({ text: 'hi' }), null);
});

test('the outline lists the file and what the AI will see', () => {
  const outline = documentModel.outlineOf({}, { documentEditor: { fileSection: 'File', aiSection: 'What the AI will see' } });

  assert.deepEqual(outline, [
    { id: 'doc-file', label: 'File' },
    { id: 'doc-ai', label: 'What the AI will see' },
  ]);
});
