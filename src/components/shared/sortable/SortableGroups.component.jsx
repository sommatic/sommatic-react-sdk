import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { DndContext, DragOverlay, closestCorners } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';

import SortableBlock from './SortableBlock.component.jsx';
import useSortableSensors from './useSortableSensors.hook.js';
import { announcementsFor } from './sortable.announcements.js';
import { LIFTED_STYLE, lockToVerticalAxis, settleAnimation } from './sortable.motion.js';

const GROUP = 'group';
const ITEM = 'item';

const defaultIdOf = (entry) => entry.id;
const defaultItemsOf = (group) => group.items || [];
const defaultWithItems = (group, items) => ({ ...group, items });

/**
 * Groups of blocks: the groups reorder among themselves and their items move within a group or across groups.
 * While an item is carried over another group it is moved there live, so the destination opens room for it before
 * the drop. `renderGroup` receives `{ group, index, handleProps, isDragging, isOverlay, isReceiving, children }`, where
 * `children` are the group's sortable items and `isReceiving` marks the group an item from elsewhere is entering.
 * `onChange(nextGroups)` is called once, on drop.
 */
function SortableGroups({
  groups = [],
  idOf = defaultIdOf,
  itemsOf = defaultItemsOf,
  withItems = defaultWithItems,
  nameOf,
  onChange,
  renderGroup,
  renderItem,
  labels = {},
  disabled = false,
}) {
  const sensors = useSortableSensors();
  const [draft, setDraft] = useState(null);
  const [active, setActive] = useState(null);

  const current = draft || groups;
  const groupIds = current.map(idOf);
  const containerOf = (id) => {
    if (groupIds.includes(id)) {
      return id;
    }
    const owner = current.find((group) => itemsOf(group).some((item) => idOf(item) === id));
    return owner ? idOf(owner) : null;
  };
  const entryOf = (id) => {
    const group = current.find((candidate) => idOf(candidate) === id);
    if (group) {
      return group;
    }
    return current.flatMap(itemsOf).find((item) => idOf(item) === id);
  };
  const positionOf = (id) => {
    const groupIndex = groupIds.indexOf(id);
    if (groupIndex >= 0) {
      return groupIndex + 1;
    }
    const container = current.find((group) => idOf(group) === containerOf(id));
    return container ? itemsOf(container).findIndex((item) => idOf(item) === id) + 1 : 0;
  };

  const accessibility = {
    announcements: announcementsFor({ labels, nameOf: (id) => nameOf?.(entryOf(id)) || '', positionOf }),
    screenReaderInstructions: labels.instructions ? { draggable: labels.instructions } : undefined,
  };

  const startDrag = ({ active: dragged }) => {
    setDraft(groups);
    setActive({ id: dragged.id, kind: dragged.data.current?.kind, from: containerOf(dragged.id) });
  };

  // Carrying an item over another group moves it there right away, at the hovered position (or at the end).
  const moveAcrossGroups = ({ active: dragged, over }) => {
    if (!over || dragged.data.current?.kind !== ITEM) {
      return;
    }

    const fromId = containerOf(dragged.id);
    const toId = containerOf(over.id);
    if (!fromId || !toId || fromId === toId) {
      return;
    }

    setDraft((previous) => {
      const from = previous.find((group) => idOf(group) === fromId);
      const to = previous.find((group) => idOf(group) === toId);
      const moving = itemsOf(from).find((item) => idOf(item) === dragged.id);
      const targetItems = itemsOf(to);
      const overIndex = targetItems.findIndex((item) => idOf(item) === over.id);
      const insertAt = overIndex >= 0 ? overIndex : targetItems.length;

      return previous.map((group) => {
        if (idOf(group) === fromId) {
          return withItems(group, itemsOf(group).filter((item) => idOf(item) !== dragged.id));
        }
        if (idOf(group) === toId) {
          return withItems(group, [...targetItems.slice(0, insertAt), moving, ...targetItems.slice(insertAt)]);
        }
        return group;
      });
    });
  };

  const finishDrag = ({ active: dragged, over }) => {
    const working = draft || groups;
    setDraft(null);
    setActive(null);

    if (!over) {
      return;
    }

    if (dragged.data.current?.kind === GROUP) {
      const ids = working.map(idOf);
      const from = ids.indexOf(dragged.id);
      const to = ids.indexOf(containerOf(over.id));
      if (from !== to && to >= 0) {
        onChange(arrayMove(working, from, to));
      }
      return;
    }

    const containerId = containerOf(over.id);
    const next = working.map((group) => {
      if (idOf(group) !== containerId) {
        return group;
      }
      const items = itemsOf(group);
      const from = items.findIndex((item) => idOf(item) === dragged.id);
      const to = items.findIndex((item) => idOf(item) === over.id);
      return from >= 0 && to >= 0 && from !== to ? withItems(group, arrayMove(items, from, to)) : group;
    });
    onChange(next);
  };

  const cancelDrag = () => {
    setDraft(null);
    setActive(null);
  };

  const renderOverlay = () => {
    if (!active) {
      return null;
    }

    const entry = entryOf(active.id);
    if (!entry) {
      return null;
    }

    const overlayState = { handleProps: {}, isDragging: false, isOverlay: true };
    if (active.kind === GROUP) {
      return renderGroup({ group: entry, index: groupIds.indexOf(active.id), ...overlayState, isReceiving: false, children: null });
    }
    return renderItem({ item: entry, index: positionOf(active.id) - 1, group: null, ...overlayState });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      modifiers={[lockToVerticalAxis]}
      accessibility={accessibility}
      onDragStart={startDrag}
      onDragOver={moveAcrossGroups}
      onDragEnd={finishDrag}
      onDragCancel={cancelDrag}
    >
      <SortableContext items={groupIds} strategy={verticalListSortingStrategy} disabled={disabled}>
        {current.map((group, groupIndex) => {
          const groupId = idOf(group);
          const items = itemsOf(group);
          const itemIds = items.map(idOf);
          const isReceiving = active?.kind === ITEM && active.from !== groupId && itemIds.includes(active.id);

          return (
            <SortableBlock key={groupId} id={groupId} data={{ kind: GROUP }} disabled={disabled}>
              {(groupState) =>
                renderGroup({
                  group,
                  index: groupIndex,
                  ...groupState,
                  isReceiving,
                  children: (
                    <SortableContext items={itemIds} strategy={verticalListSortingStrategy} disabled={disabled}>
                      {items.map((item, itemIndex) => (
                        <SortableBlock key={idOf(item)} id={idOf(item)} data={{ kind: ITEM }} disabled={disabled}>
                          {(itemState) => renderItem({ item, index: itemIndex, group, ...itemState })}
                        </SortableBlock>
                      ))}
                    </SortableContext>
                  ),
                })
              }
            </SortableBlock>
          );
        })}
      </SortableContext>
      {createPortal(
        <DragOverlay dropAnimation={settleAnimation()}>
          {active && <div style={LIFTED_STYLE}>{renderOverlay()}</div>}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}

export default SortableGroups;
