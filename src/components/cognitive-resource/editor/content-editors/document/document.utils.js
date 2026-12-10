import { asString } from '../models/model.helpers.js';

// The same short units Drive shows next to the file, so both read alike.
const BYTE_UNITS = ['B', 'KB', 'MB', 'GB'];

const extensionOf = (fileName) => {
  const match = asString(fileName)
    .toLowerCase()
    .match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
};

// A file the editor can show: one kept in storage, or a legacy external address.
export const hasFile = (fileRef = {}) => Boolean(fileRef.storage_key || fileRef.storage_url);

// A short name for the file type: the extension when there is one ('PDF', 'DOCX'), else the media type.
export const typeLabelOf = (fileRef = {}) => extensionOf(fileRef.file_name).toUpperCase() || asString(fileRef.mime_type);

export const formatBytes = (bytes, intlLocale) => {
  const size = Number(bytes);
  if (!Number.isFinite(size) || size <= 0) {
    return '';
  }

  const exponent = Math.min(BYTE_UNITS.length - 1, Math.floor(Math.log(size) / Math.log(1024)));
  const amount = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: exponent === 0 ? 0 : 1 }).format(
    size / 1024 ** exponent,
  );
  return `${amount} ${BYTE_UNITS[exponent]}`;
};

// The reference stored once Drive answers with the attached file. Storage URLs are never stored again.
export const fileRefFromDrive = (file) => {
  const fileRef = { storage_key: file.id, storage_provider: 'llc', file_name: asString(file.name) };
  if (file.mime_type) {
    fileRef.mime_type = file.mime_type;
  }
  if (Number.isFinite(Number(file.size_bytes)) && file.size_bytes !== null && file.size_bytes !== '') {
    fileRef.size_bytes = Number(file.size_bytes);
  }
  return fileRef;
};
