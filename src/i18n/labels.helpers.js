export const DEFAULT_LOCALE = 'en';

export const SUPPORTED_LOCALES = Object.freeze(['en', 'es', 'zh']);

// BCP 47 tags for Intl and date libraries, keyed by the SDK locale.
const INTL_LOCALES = Object.freeze({ en: 'en-US', es: 'es', zh: 'zh-CN' });

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

// 'es-CO', 'ES' and 'zh-CN' read the Spanish and Chinese dictionaries; a language without copy reads English.
export const normalizeLocale = (locale, dictionaries) => {
  const language = String(locale || '')
    .toLowerCase()
    .split(/[-_]/)[0];

  return hasOwn(dictionaries, language) ? language : DEFAULT_LOCALE;
};

export const toIntlLocale = (locale) => INTL_LOCALES[locale] || INTL_LOCALES[DEFAULT_LOCALE];

// Fills `{name}` placeholders; a placeholder without a value stays as written.
export const interpolate = (text, params) => {
  if (!params) {
    return text;
  }

  return String(text).replace(/\{(\w+)\}/g, (placeholder, key) => (hasOwn(params, key) ? String(params[key]) : placeholder));
};

// Overrides win over the defaults; `undefined` and `null` entries are ignored and nested objects merge key by key,
// so a host overrides one sentence without restating the rest.
export const mergeLabels = (base, overrides) => {
  if (!isPlainObject(overrides)) {
    return base;
  }

  const merged = { ...base };
  Object.entries(overrides).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }
    if (isPlainObject(value) && isPlainObject(base?.[key])) {
      merged[key] = mergeLabels(base[key], value);
      return;
    }
    merged[key] = value;
  });

  return merged;
};

// The labels of a locale ({ en: {...}, es: {...}, zh: {...} }) with the host's overrides on top.
export const resolveLabels = (dictionaries, overrides, locale) =>
  mergeLabels(dictionaries[normalizeLocale(locale, dictionaries)], overrides);
