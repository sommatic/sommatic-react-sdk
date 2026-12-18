import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  dropOf,
  innermostFirst,
  isResting,
  nestedCollisions,
  placementOf,
} from '../../src/components/shared/sortable/nestable.helpers.js';

const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });

// A card with an indented row inside it, as in the memory tree.
const droppableRects = new Map([
  ['parent', rect(0, 0, 600, 300)],
  ['child', rect(40, 100, 540, 40)],
]);
const droppableContainers = [{ id: 'parent' }, { id: 'child' }];
const heads = new Map([
  ['parent', rect(0, 0, 600, 48)],
  ['child', rect(40, 100, 540, 40)],
]);
const point = (y) => ({ x: 300, y });
const drop = (y, canDrop = () => true, activeId = 'moving') =>
  dropOf({
    collisions: nestedCollisions({ collisionRect: rect(0, y - 20, 600, 40), droppableRects, droppableContainers }),
    point: point(y),
    headOf: (id) => heads.get(id),
    rectOf: (id) => droppableRects.get(id),
    activeId,
    canDrop,
  });

test('the smallest block comes first', () => {
  const sorted = innermostFirst([{ id: 'parent' }, { id: 'child' }], (id) => droppableRects.get(id));
  assert.deepEqual(
    sorted.map(({ id }) => id),
    ['child', 'parent']
  );
});

test('the lifted block aims with its center, even where the pointer at its grip has not reached the row', () => {
  const hits = nestedCollisions({ collisionRect: rect(0, 100, 600, 40), droppableRects, droppableContainers });
  assert.deepEqual(
    hits.map(({ id }) => id),
    ['child', 'parent']
  );
});

test('a block reaches a few pixels past its edges, so the gap before it still points at it', () => {
  const hits = nestedCollisions({ collisionRect: rect(0, 77, 600, 40), droppableRects, droppableContainers });
  assert.equal(hits[0].id, 'child');
  assert.deepEqual(nestedCollisions({ collisionRect: rect(0, 400, 600, 40), droppableRects, droppableContainers }), []);
});

test('the top and bottom of a closed header place before and after; its middle places inside', () => {
  const head = rect(0, 100, 600, 40);
  assert.equal(placementOf({ point: point(104), head, block: head }), 'before');
  assert.equal(placementOf({ point: point(120), head, block: head }), 'inside');
  assert.equal(placementOf({ point: point(136), head, block: head }), 'after');
});

test('an open block takes after only below the end of its content', () => {
  const head = rect(0, 0, 600, 48);
  const block = rect(0, 0, 600, 300);
  assert.equal(placementOf({ point: point(40), head, block }), 'inside');
  assert.equal(placementOf({ point: point(301), head, block }), 'after');
});

test('the drop is the pointed row at the place it accepts, or the nearest ancestor that takes it inside', () => {
  assert.deepEqual(drop(103), { id: 'child', placement: 'before' });
  assert.deepEqual(drop(120, (id, placement) => placement !== 'inside' || id === 'parent'), { id: 'child', placement: 'after' });
  assert.deepEqual(drop(120, (id) => id === 'parent'), { id: 'parent', placement: 'inside' });
  assert.equal(
    drop(120, () => false),
    null
  );
});

test('nothing takes a block over itself or its own branch', () => {
  assert.equal(drop(120, () => true, 'child'), null);
  // The consumer refuses the block's own descendants, so the search reaches the dragged block and stops.
  assert.equal(
    drop(120, (id) => id !== 'child', 'parent'),
    null
  );
});

test('a small drift over the same block keeps the rest; a real move or another block ends it', () => {
  const rest = { id: 'child', x: 100, y: 100 };
  assert.equal(isResting(rest, 'child', { x: 106, y: 104 }), true);
  assert.equal(isResting(rest, 'child', { x: 130, y: 100 }), false);
  assert.equal(isResting(rest, 'parent', { x: 100, y: 100 }), false);
  assert.equal(isResting(null, 'child', { x: 100, y: 100 }), false);
});
