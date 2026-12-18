// The id of the drop zone that stands for the top level of a tree.
export const NESTABLE_ROOT = '__nestable-root__';

// How far the lifted block may drift and still count as resting over a block, and how long it must rest there.
export const DWELL_TOLERANCE_PX = 10;

const areaOf = (rect) => (rect ? rect.width * rect.height : Number.POSITIVE_INFINITY);

export const centerOf = (rect) => (rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null);

// Blocks reach a few pixels past their edges, so the gap between two of them still points at one.
export const DROP_REACH_PX = 5;

// The share of a block's header, at its top and at its bottom, that places the dragged block before or after it.
export const DROP_EDGE_SHARE = 0.3;

const contains = (rect, point, reach = 0) =>
  Boolean(rect && point) &&
  point.x >= rect.left &&
  point.x <= rect.right &&
  point.y >= rect.top - reach &&
  point.y <= rect.bottom + reach;

// Blocks of a tree sit inside one another, so a point is usually within several at once: the smallest one is the block
// being pointed at, and the larger ones are its ancestors.
export const innermostFirst = (collisions = [], rectOf) =>
  [...collisions].sort((left, right) => areaOf(rectOf(left.id)) - areaOf(rectOf(right.id)));

// The lifted block aims with its own center, not with the pointer at its grip: whatever lies under the middle of the
// block a person carries is where it goes, even in an indented row the pointer itself has not reached.
export const nestedCollisions = ({ collisionRect, droppableRects, droppableContainers }) => {
  const point = centerOf(collisionRect);
  const hits = droppableContainers
    .filter((container) => contains(droppableRects.get(container.id), point, DROP_REACH_PX))
    .map((container) => ({ id: container.id, data: { droppableContainer: container } }));
  return innermostFirst(hits, (id) => droppableRects.get(id));
};

// Where a block goes against another: `before` or `after` near the top or bottom of its header, `inside` over the
// middle of the header or over its open content. An open block takes `after` only below the end of its content.
export const placementOf = ({ point, head, block }) => {
  if (!point || !head) {
    return 'inside';
  }
  if (point.y < head.top + head.height * DROP_EDGE_SHARE) {
    return 'before';
  }
  const open = Boolean(block) && block.bottom > head.bottom + 2;
  if (open) {
    return point.y > block.bottom - 2 ? 'after' : 'inside';
  }
  return point.y > head.bottom - head.height * DROP_EDGE_SHARE ? 'after' : 'inside';
};

/**
 * The drop for the lifted block: the innermost block under its middle, at the place `placementOf` gives (or another
 * place on that block it accepts), or else the nearest ancestor that takes it inside. Nothing when the lifted block is
 * over itself or its own branch.
 *
 * @returns {{id: string, placement: 'before'|'inside'|'after'}|null}
 */
export const dropOf = ({ collisions = [], point, headOf, rectOf, activeId, canDrop }) => {
  for (const [index, { id }] of collisions.entries()) {
    if (id === activeId) {
      return null;
    }
    const head = headOf(id);
    const preferred = index === 0 ? placementOf({ point, head, block: rectOf(id) }) : 'inside';
    const half = head && point && point.y < head.top + head.height / 2 ? 'before' : 'after';
    const tries = index === 0 && head ? [...new Set([preferred, 'inside', half])] : ['inside'];
    const placement = tries.find((option) => canDrop(id, option));
    if (placement) {
      return { id, placement };
    }
  }
  return null;
};

// Still resting: the same block, and the lifted block has drifted no more than the tolerance since the rest began.
export const isResting = (rest, id, point, tolerance = DWELL_TOLERANCE_PX) =>
  Boolean(rest && point) && rest.id === id && Math.hypot(point.x - rest.x, point.y - rest.y) <= tolerance;
