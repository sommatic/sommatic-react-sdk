import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { DndContext, DragOverlay, closestCenter } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';

import SortableBlock from './SortableBlock.component.jsx';
import useSortableSensors from './useSortableSensors.hook.js';
import { announcementsFor } from './sortable.announcements.js';
import { LIFTED_STYLE, lockToVerticalAxis, settleAnimation } from './sortable.motion.js';

const defaultIdOf = (item) => item.id;

/**
 * A vertical list whose blocks reorder by dragging their grip. `renderItem` receives `{ item, index, handleProps,
 * isDragging, isOverlay }`: render a compact version of the block when `isDragging` or `isOverlay` is true, so an
 * expanded block folds to its header while it travels. `onReorder(nextItems, { from, to })` gets the new order.
 */
function SortableList({ items = [], idOf = defaultIdOf, nameOf, onReorder, renderItem, labels = {}, disabled = false }) {
  const sensors = useSortableSensors();
  const [activeId, setActiveId] = useState(null);

  const ids = items.map(idOf);
  const activeIndex = activeId === null ? -1 : ids.indexOf(activeId);
  const accessibility = {
    announcements: announcementsFor({
      labels,
      nameOf: (id) => nameOf?.(items[ids.indexOf(id)]) || '',
      positionOf: (id) => ids.indexOf(id) + 1,
    }),
    screenReaderInstructions: labels.instructions ? { draggable: labels.instructions } : undefined,
  };

  const finishDrag = ({ active, over }) => {
    setActiveId(null);
    if (!over || active.id === over.id) {
      return;
    }

    const from = ids.indexOf(active.id);
    const to = ids.indexOf(over.id);
    onReorder(arrayMove(items, from, to), { from, to });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[lockToVerticalAxis]}
      accessibility={accessibility}
      onDragStart={({ active }) => setActiveId(active.id)}
      onDragEnd={finishDrag}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={disabled}>
        {items.map((item, index) => (
          <SortableBlock key={ids[index]} id={ids[index]}>
            {(state) => renderItem({ item, index, ...state })}
          </SortableBlock>
        ))}
      </SortableContext>
      {createPortal(
        <DragOverlay dropAnimation={settleAnimation()}>
          {activeIndex >= 0 && (
            <div style={LIFTED_STYLE}>
              {renderItem({ item: items[activeIndex], index: activeIndex, handleProps: {}, isDragging: false, isOverlay: true })}
            </div>
          )}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}

export default SortableList;
