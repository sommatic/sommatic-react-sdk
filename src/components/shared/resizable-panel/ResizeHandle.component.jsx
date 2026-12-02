import React, { useRef, useState } from 'react';
import styled from 'styled-components';

import { clampWidth } from './resizablePanel.utils.js';

const DEFAULT_KEYBOARD_STEP = 16;

const Handle = styled.div.attrs({ role: 'separator', 'aria-orientation': 'vertical', tabIndex: 0 })`
  position: absolute;
  ${(props) => props.$edge}: -3px;
  top: 0;
  bottom: 0;
  width: 6px;
  z-index: 5;
  cursor: col-resize;
  touch-action: none;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 2px;
    width: 2px;
    background: ${(props) => (props.$active ? 'var(--sommatic-brand, #3A2E4F)' : 'transparent')};
    transition: background-color 120ms ease;
  }

  &:hover::after,
  &:focus-visible::after {
    background: var(--sommatic-brand, #3a2e4f);
  }

  &:focus-visible {
    outline: none;
  }
`;

const DragShield = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  cursor: col-resize;
  user-select: none;
`;

// Drag handle on the inner edge of a side column. `edge` is the side of the column it sits on; `direction` is +1 when
// dragging right grows the column (a left column) and -1 when it shrinks it (a right column). Arrow keys resize it by
// `keyboardStep` and a double click restores `limits.initial`. The column must be `position: relative`.
function ResizeHandle({ edge, direction, width, limits, onResize, onResizeEnd, label, keyboardStep = DEFAULT_KEYBOARD_STEP }) {
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, width });

  const handlePointerDown = (event) => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragStartRef.current = { x: event.clientX, width };
    setDragging(true);
  };

  const handlePointerMove = (event) => {
    if (!dragging) {
      return;
    }

    const delta = (event.clientX - dragStartRef.current.x) * direction;
    onResize(clampWidth(dragStartRef.current.width + delta, limits));
  };

  const handlePointerUp = (event) => {
    if (!dragging) {
      return;
    }

    event.currentTarget.releasePointerCapture?.(event.pointerId);
    setDragging(false);
    onResizeEnd?.();
  };

  const handleKeyDown = (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    const towardsGrowth = (event.key === 'ArrowRight' ? 1 : -1) * direction;
    onResize(clampWidth(width + towardsGrowth * keyboardStep, limits));
    onResizeEnd?.();
  };

  const handleDoubleClick = () => {
    onResize(limits.initial);
    onResizeEnd?.();
  };

  return (
    <>
      <Handle
        $edge={edge}
        $active={dragging}
        aria-label={label}
        aria-valuenow={width}
        aria-valuemin={limits.min}
        aria-valuemax={limits.max}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
      />
      {dragging && <DragShield />}
    </>
  );
}

export default ResizeHandle;
