import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { shiftTransition } from './sortable.motion.js';

// One reorderable block. The block itself never starts a drag: only its grip does (`handleProps`), so text inside it
// stays selectable and editable. While it is carried, its slot stays in place as a faded placeholder.
function SortableBlock({ id, data, disabled = false, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, isOver } = useSortable({
    id,
    data,
    disabled,
    transition: shiftTransition(),
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    position: 'relative',
  };

  return (
    <div ref={setNodeRef} style={style} data-sortable-block="">
      {children({
        handleProps: { attributes, listeners, setActivatorNodeRef },
        isDragging,
        isOver,
        isOverlay: false,
      })}
    </div>
  );
}

export default SortableBlock;
