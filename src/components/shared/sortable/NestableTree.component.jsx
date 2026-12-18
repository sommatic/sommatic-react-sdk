import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DndContext, DragOverlay, MeasuringStrategy, useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

import useSortableSensors from './useSortableSensors.hook.js';
import {
  LIFTED_STYLE,
  MOTION_EASING,
  SETTLE_DURATION_MS,
  lockToVerticalAxis,
  prefersReducedMotion,
  settleAnimation,
} from './sortable.motion.js';
import { NESTABLE_ROOT, centerOf, dropOf, isResting, nestedCollisions } from './nestable.helpers.js';

const NestableContext = createContext({ activeId: null, drop: null, openingId: null, savingIds: [], registerHead: () => {} });

const MEASURING = { droppable: { strategy: MeasuringStrategy.Always } };
const DEFAULT_OPEN_DELAY_MS = 700;

// A drop into a block that is closed: the lifted copy sinks into it where it was released instead of flying back.
const sinkAnimation = () => ({
  duration: SETTLE_DURATION_MS,
  easing: MOTION_EASING,
  keyframes: ({ transform }) => [
    { transform: CSS.Transform.toString(transform.initial), opacity: 1 },
    { transform: CSS.Transform.toString({ ...transform.initial, scaleX: 0.94, scaleY: 0.94 }), opacity: 0 },
  ],
  sideEffects: null,
});

const fill = (template = '', values = {}) =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, value), template);

/**
 * A tree whose blocks move into and between one another, with the motion of `SortableGroups`: the block lifts with a
 * soft shadow and its slot stays faded. Where the middle of the lifted copy lies decides the drop: near the top or the
 * bottom of a block's header it goes before or after that block, over the rest of the block it goes inside. Holding it
 * still over a closed block for a moment opens it, as folders spring open on iOS: a small drift keeps the wait, a real
 * move restarts it, so a block can go deep in one drag. Blocks are `NestableItem`s; a `NestableDropZone` (by default
 * with the id `NESTABLE_ROOT`) is an area that only takes blocks inside.
 *
 * `canDrop(activeId, targetId, placement)` says where a block may go (`placement` is `before`, `inside` or `after`), and
 * `onMove(activeId, targetId, placement)` is called once on a valid drop. When `onMove` returns `'placed'` the block is
 * already shown in its new place and the lifted copy flies there; otherwise it sinks where it was released. Blocks in
 * `savingIds` show that their move is being saved and cannot be lifted. `canOpen(id, activeId)` says whether resting over
 * a block should open it and `onOpen(id)` opens it. `onSettle(drop)` is called when every drag ends, with `null` when
 * nothing took the block, so blocks opened on the way can close again.
 */
function NestableTree({
  canDrop,
  onMove,
  savingIds = [],
  canOpen,
  onOpen,
  onSettle,
  openDelay = DEFAULT_OPEN_DELAY_MS,
  renderOverlay,
  nameOf = (id) => String(id),
  labels = {},
  children,
}) {
  const sensors = useSortableSensors();
  const [activeId, setActiveId] = useState(null);
  const [drop, setDrop] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const timerRef = useRef(null);
  const droppedRef = useRef(null);
  const dropRef = useRef(null);
  const restRef = useRef(null);
  const headsRef = useRef(new Map());

  const registerHead = useCallback((id, node) => {
    if (node) {
      headsRef.current.set(id, node);
      return;
    }
    headsRef.current.delete(id);
  }, []);

  const stopOpening = () => {
    clearTimeout(timerRef.current);
    timerRef.current = null;
    restRef.current = null;
    setOpeningId(null);
  };

  // A block opens only after the lifted copy has rested over it: the hint shows halfway through the wait, and the
  // block opens at its end. Drifting a few pixels keeps the wait; moving farther, or to another block, starts over.
  const followRest = (id, point, dragged) => {
    if (isResting(restRef.current, id, point)) {
      return;
    }
    stopOpening();
    if (!id || id === NESTABLE_ROOT || id === dragged || !canOpen?.(id, dragged)) {
      return;
    }
    restRef.current = { id, ...point };
    timerRef.current = setTimeout(() => {
      setOpeningId(id);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        restRef.current = null;
        setOpeningId(null);
        onOpen?.(id);
      }, openDelay / 2);
    }, openDelay / 2);
  };

  const showDrop = (next) => {
    const current = dropRef.current;
    if (current?.id === next?.id && current?.placement === next?.placement) {
      return;
    }
    dropRef.current = next;
    setDrop(next);
  };

  // The drop follows the middle of the lifted copy. Only resting over the middle of a block opens it: the edges of a
  // block are for putting the dragged one before or after it.
  const followPointer = ({ active, collisions }) => {
    const found = collisions || [];
    const point = centerOf(active.rect.current.translated);
    const next = dropOf({
      collisions: found,
      point,
      headOf: (id) => headsRef.current.get(id)?.getBoundingClientRect() || null,
      rectOf: (id) => found.find((hit) => hit.id === id)?.data?.droppableContainer?.rect?.current || null,
      activeId: active.id,
      canDrop: (id, placement) => id !== active.id && Boolean(canDrop?.(active.id, id, placement)),
    });
    showDrop(next);
    followRest(next?.placement === 'inside' ? next.id : null, point, active.id);
  };

  const startDrag = ({ active }) => {
    droppedRef.current = null;
    setActiveId(active.id);
    showDrop(null);
  };

  const finishDrag = ({ active }) => {
    const settled = dropRef.current;
    stopOpening();
    droppedRef.current = settled ? (onMove?.(active.id, settled.id, settled.placement) === 'placed' ? 'placed' : 'sunk') : null;
    setActiveId(null);
    showDrop(null);
    onSettle?.(settled);
  };

  const cancelDrag = () => {
    droppedRef.current = null;
    stopOpening();
    setActiveId(null);
    showDrop(null);
    onSettle?.(null);
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const targetName = (id) => (id === NESTABLE_ROOT ? labels.root || '' : nameOf(id));
  const PLACED_LABELS = { before: 'movedBefore', after: 'movedAfter', inside: 'movedTo' };
  const DROPPED_LABELS = { before: 'droppedBefore', after: 'droppedAfter', inside: 'droppedAt' };
  const say = (keys, item, next) =>
    fill(labels[keys[next.placement]] || labels[keys.inside], { item: nameOf(item), target: targetName(next.id) });
  const accessibility = {
    announcements: {
      onDragStart: ({ active }) => fill(labels.pickedUp, { item: nameOf(active.id) }),
      onDragOver: ({ active }) => (dropRef.current ? say(PLACED_LABELS, active.id, dropRef.current) : undefined),
      onDragEnd: ({ active }) =>
        dropRef.current ? say(DROPPED_LABELS, active.id, dropRef.current) : fill(labels.cancelled, { item: nameOf(active.id) }),
      onDragCancel: ({ active }) => fill(labels.cancelled, { item: nameOf(active.id) }),
    },
    screenReaderInstructions: labels.instructions ? { draggable: labels.instructions } : undefined,
  };

  const dropAnimation = () => {
    if (prefersReducedMotion()) {
      return null;
    }
    return droppedRef.current === 'sunk' ? sinkAnimation() : settleAnimation();
  };

  return (
    <NestableContext.Provider value={{ activeId, drop, openingId, savingIds, registerHead }}>
      <DndContext
        sensors={sensors}
        collisionDetection={nestedCollisions}
        measuring={MEASURING}
        modifiers={[lockToVerticalAxis]}
        accessibility={accessibility}
        onDragStart={startDrag}
        onDragOver={followPointer}
        onDragMove={followPointer}
        onDragEnd={finishDrag}
        onDragCancel={cancelDrag}
      >
        {children}
        {createPortal(
          <DragOverlay dropAnimation={dropAnimation()}>
            {activeId !== null && <div style={LIFTED_STYLE}>{renderOverlay?.(activeId)}</div>}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
    </NestableContext.Provider>
  );
}

/**
 * One block of a `NestableTree`. `setNodeRef` goes on the whole block (it receives drops), `setHandleNodeRef` on the
 * part that is lifted (its header, whose edges place a block before or after this one), and `handleProps` on the grip,
 * as `DragHandle` takes them. `dropPlacement` says where the dragged block would go against this one (`before`, `inside`
 * or `after`) and `isSaving` that this block's move is being saved. A block that cannot move passes
 * `draggable={false}` and still receives drops.
 */
export function NestableItem({ id, draggable = true, children }) {
  const { activeId, drop, openingId, savingIds, registerHead } = useContext(NestableContext);
  const isSaving = savingIds.includes(id);
  const { setNodeRef: setDropRef } = useDroppable({ id });
  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    setActivatorNodeRef,
  } = useDraggable({ id, disabled: !draggable || isSaving });
  const dropPlacement = activeId !== null && drop?.id === id ? drop.placement : null;
  const setHandleNodeRef = useCallback(
    (node) => {
      setDragRef(node);
      registerHead(id, node);
    },
    [id, setDragRef, registerHead]
  );

  return children({
    setNodeRef: setDropRef,
    setHandleNodeRef,
    handleProps: draggable && !isSaving ? { attributes, listeners, setActivatorNodeRef } : {},
    isDragging: activeId === id,
    isReceiving: dropPlacement === 'inside',
    dropPlacement,
    isSaving,
    isOpening: openingId === id,
    isTreeDragging: activeId !== null,
  });
}

// A drop area that is not a block, such as the top level of the tree: it only takes blocks inside. `disabled` (a flag,
// or a function of the dragged id) keeps a hidden zone from taking a drop or standing in front of the blocks it overlaps.
export function NestableDropZone({ id = NESTABLE_ROOT, disabled = false, children }) {
  const { activeId, drop } = useContext(NestableContext);
  const off = typeof disabled === 'function' ? disabled(activeId) : disabled;
  const { setNodeRef } = useDroppable({ id, disabled: activeId === null || Boolean(off) });

  return children({ setNodeRef, activeId, isReceiving: activeId !== null && drop?.id === id });
}

export default NestableTree;
