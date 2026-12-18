import React from 'react';
import styled from 'styled-components';
import { DragIndicatorOutlined as GripIcon } from '@mui/icons-material';

// The grip lives in the block's gutter: hidden at rest, it shows when the block is hovered or the grip has focus, so
// lists stay calm until someone reaches for them. Dragging starts only here, never from text a person is editing.
const Grip = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--sommatic-text-tertiary, #9ca3af);
  cursor: grab;
  opacity: ${(props) => (props.$alwaysVisible ? 1 : 0)};
  transition: opacity 120ms ease, background-color 120ms ease, color 120ms ease;
  touch-action: none;
  flex-shrink: 0;

  [data-sortable-block]:hover > * > &,
  [data-sortable-block]:hover > &,
  [data-sortable-block]:focus-within &,
  &:focus-visible {
    opacity: 1;
  }

  &:hover {
    background: var(--ll-color-hover, #f2f4f8);
    color: var(--sommatic-text-secondary, #6b7280);
  }

  &:focus-visible {
    outline: 2px solid #3a2e4f;
    outline-offset: 1px;
  }

  &:active {
    cursor: grabbing;
  }
`;

function DragHandle({ label, handleProps = {}, alwaysVisible = false, className }) {
  const { attributes = {}, listeners = {}, setActivatorNodeRef } = handleProps;

  return (
    <Grip
      type="button"
      ref={setActivatorNodeRef}
      className={className}
      aria-label={label}
      title={label}
      $alwaysVisible={alwaysVisible}
      {...attributes}
      {...listeners}
    >
      <GripIcon sx={{ fontSize: 16 }} />
    </Grip>
  );
}

export default DragHandle;
