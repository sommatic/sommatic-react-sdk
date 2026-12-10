import { test } from 'node:test';
import assert from 'node:assert/strict';

import { placeRunInput, triggerExampleOf } from '../../src/features/command-center/commands/exec/runInput.utils.js';

const REFUND_EXAMPLE = { refund: { order_id: 'SO-1042', amount: 45, days_since_delivery: 12 } };

test('a name the example only has nested goes to that field', () => {
  const runInput = placeRunInput(REFUND_EXAMPLE, { amount: 150 });
  assert.deepEqual(runInput, { refund: { order_id: 'SO-1042', amount: 150, days_since_delivery: 12 } });
});

test('a nested field can be named by its path in any spelling', () => {
  for (const key of ['refund_amount', 'refundAmount', 'refund.amount']) {
    assert.equal(placeRunInput(REFUND_EXAMPLE, { [key]: 150 }).refund.amount, 150, key);
  }
});

test('a partial object keeps the fields it leaves out', () => {
  const runInput = placeRunInput(REFUND_EXAMPLE, { refund: { amount: 150 } });
  assert.deepEqual(runInput.refund, { order_id: 'SO-1042', amount: 150, days_since_delivery: 12 });
});

test('a top-level field of the same name wins over a nested one', () => {
  const runInput = placeRunInput({ amount: 1, refund: { amount: 45 } }, { amount: 150 });
  assert.deepEqual(runInput, { amount: 150, refund: { amount: 45 } });
});

test('a name that matches several nested fields, or none, is added at the top level', () => {
  const example = { refund: { amount: 45 }, fee: { amount: 2 } };
  assert.deepEqual(placeRunInput(example, { amount: 150 }), { ...example, amount: 150 });
  assert.deepEqual(placeRunInput(REFUND_EXAMPLE, { note: 'rush' }), { ...REFUND_EXAMPLE, note: 'rush' });
});

test('arrays and values replace the field, and neither argument is changed', () => {
  const example = { items: [1, 2], refund: { amount: 45 } };
  const input = { items: [3], refund: { amount: 150 } };
  assert.deepEqual(placeRunInput(example, input), { items: [3], refund: { amount: 150 } });
  assert.deepEqual(example, { items: [1, 2], refund: { amount: 45 } });
  assert.deepEqual(input, { items: [3], refund: { amount: 150 } });
});

test('without an example or an input the run still gets an object', () => {
  assert.deepEqual(placeRunInput(null, { amount: 150 }), { amount: 150 });
  assert.deepEqual(placeRunInput(REFUND_EXAMPLE, undefined), REFUND_EXAMPLE);
});

test('the trigger example is read through the wrappers older saves add', () => {
  const payload = { refund: { amount: 45 } };
  assert.deepEqual(triggerExampleOf({ config: { payload_template: payload } }), payload);
  assert.deepEqual(triggerExampleOf({ config: { operatorSlug: 'manual.trigger', config: { payload_template: payload } } }), payload);
  assert.deepEqual(
    triggerExampleOf({ config: { operatorId: 'x', config: { operatorSlug: 'manual.trigger', config: { payload_template: payload } } } }),
    payload,
  );
  assert.equal(triggerExampleOf({ config: {} }), null);
  assert.equal(triggerExampleOf(undefined), null);
});
