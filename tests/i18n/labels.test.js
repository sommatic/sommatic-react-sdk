import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SOMMATIC_LABELS } from '../../src/i18n/dictionaries/index.js';
import { interpolate, mergeLabels, normalizeLocale, resolveLabels, toIntlLocale } from '../../src/i18n/labels.helpers.js';

const PRODUCT_NAMES = ['Command Center', 'Workflow Engine', 'Agent Network'];

const collectLeaves = (node, path = '', leaves = {}) => {
  Object.entries(node).forEach(([key, value]) => {
    const keyPath = path ? `${path}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      collectLeaves(value, keyPath, leaves);
      return;
    }
    leaves[keyPath] = value;
  });
  return leaves;
};

const placeholdersOf = (text) => (String(text).match(/\{\w+\}/g) || []).sort().join(',');

const LEAVES = {
  en: collectLeaves(SOMMATIC_LABELS.en),
  es: collectLeaves(SOMMATIC_LABELS.es),
  zh: collectLeaves(SOMMATIC_LABELS.zh),
};

test('locales normalize to their language and unknown languages read English', () => {
  assert.equal(normalizeLocale('zh-CN', SOMMATIC_LABELS), 'zh');
  assert.equal(normalizeLocale('es_CO', SOMMATIC_LABELS), 'es');
  assert.equal(normalizeLocale('ES', SOMMATIC_LABELS), 'es');
  assert.equal(normalizeLocale('fr', SOMMATIC_LABELS), 'en');
  assert.equal(normalizeLocale(undefined, SOMMATIC_LABELS), 'en');
  assert.equal(toIntlLocale('zh'), 'zh-CN');
  assert.equal(toIntlLocale('unknown'), 'en-US');
});

test('placeholders are filled and unknown ones stay as written', () => {
  assert.equal(interpolate('{count} of {total}', { count: 2 }), '2 of {total}');
  assert.equal(interpolate('Plain', undefined), 'Plain');
});

test('overrides merge key by key and ignore empty values', () => {
  const base = { chat: { send: 'Send', stop: 'Stop' }, flows: { save: 'Save' } };
  const merged = mergeLabels(base, { chat: { send: 'Enviar', stop: null } });

  assert.deepEqual(merged, { chat: { send: 'Enviar', stop: 'Stop' }, flows: { save: 'Save' } });
  assert.equal(resolveLabels({ en: base }, { flows: { save: 'Keep' } }, 'en').flows.save, 'Keep');
});

test('every locale has exactly the keys of the English dictionary', () => {
  const englishKeys = Object.keys(LEAVES.en).sort();

  assert.ok(englishKeys.length > 0);
  assert.deepEqual(Object.keys(LEAVES.es).sort(), englishKeys);
  assert.deepEqual(Object.keys(LEAVES.zh).sort(), englishKeys);
});

test('every label is a non-empty string or list of strings with the placeholders of its English source', () => {
  ['es', 'zh'].forEach((locale) => {
    Object.entries(LEAVES.en).forEach(([key, english]) => {
      const translated = LEAVES[locale][key];
      if (Array.isArray(english)) {
        assert.ok(Array.isArray(translated) && translated.length === english.length, `${locale}:${key} list`);
        return;
      }
      assert.equal(typeof translated, 'string', `${locale}:${key}`);
      assert.ok(translated.trim().length > 0, `${locale}:${key} is empty`);
      assert.equal(placeholdersOf(translated), placeholdersOf(english), `${locale}:${key} placeholders`);
    });
  });
});

test('Chinese translates the product names and Spanish keeps them in English', () => {
  Object.entries(LEAVES.zh).forEach(([key, text]) => {
    PRODUCT_NAMES.forEach((name) => assert.ok(!String(text).includes(name), `zh:${key} keeps "${name}"`));
  });

  Object.entries(LEAVES.en).forEach(([key, english]) => {
    PRODUCT_NAMES.filter((name) => String(english).includes(name)).forEach((name) =>
      assert.ok(String(LEAVES.es[key]).includes(name), `es:${key} must keep "${name}"`),
    );
  });
});
