import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';

import { configureSommatic, resolveSommaticBaseUrl } from '../../src/config/sommatic-config.js';

afterEach(() => configureSommatic());

test('without configuration the SDK falls back to the environment, which is empty outside Vite', () => {
  assert.equal(resolveSommaticBaseUrl(), '');
});

test('the configured base URL wins over the environment', () => {
  configureSommatic({ baseUrl: 'https://api.acme.test' });

  assert.equal(resolveSommaticBaseUrl(), 'https://api.acme.test');
});

test('configuring without a base URL clears it', () => {
  configureSommatic({ baseUrl: 'https://api.acme.test' });
  configureSommatic();

  assert.equal(resolveSommaticBaseUrl(), '');
});
