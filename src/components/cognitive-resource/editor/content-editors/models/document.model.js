import { asString, isObject } from './model.helpers.js';

export const DOCUMENT_SECTION_IDS = { file: 'doc-file', ai: 'doc-ai' };

const hasValue = (value) => value !== undefined && value !== null && value !== '';

// Older references carried `file_type` and `file_size`; they read as `mime_type` and `size_bytes`. Anything else
// (a legacy `storage_url` included) is kept as it was.
const fileRefOf = (raw) => {
  const { file_type: fileType, file_size: fileSize, ...rest } = raw;
  const fileRef = { ...rest };

  const mimeType = asString(raw.mime_type) || asString(fileType);
  if (mimeType) {
    fileRef.mime_type = mimeType;
  }

  const size = hasValue(raw.size_bytes) ? raw.size_bytes : fileSize;
  if (hasValue(size)) {
    fileRef.size_bytes = Number.isFinite(Number(size)) ? Number(size) : size;
  }

  if (fileRef.storage_key && !fileRef.storage_provider) {
    fileRef.storage_provider = 'llc';
  }

  return fileRef;
};

// Document: a file kept in the organization's storage, referenced by its storage object id.
const documentModel = {
  empty: () => ({ format: 'file-reference', file_ref: {} }),
  normalize: (raw) => (isObject(raw?.file_ref) ? { ...raw, format: 'file-reference', file_ref: fileRefOf(raw.file_ref) } : null),
  outlineOf: (content, labels = {}) => {
    const copy = labels.documentEditor || {};
    return [
      { id: DOCUMENT_SECTION_IDS.file, label: copy.fileSection },
      { id: DOCUMENT_SECTION_IDS.ai, label: copy.aiSection },
    ];
  },
};

export default documentModel;
