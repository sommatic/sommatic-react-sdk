import React, { useState } from 'react';
import styled from 'styled-components';
import { AddOutlined as AddOutlinedIcon } from '@mui/icons-material';

const Field = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 9px 14px;
  border: 1px dashed var(--sommatic-border-strong, #d1d5db);
  border-radius: 8px;
  color: #3a2e4f;
  cursor: text;
  transition:
    border-color 120ms ease,
    background-color 120ms ease;

  &:hover,
  &:focus-within {
    border-color: #3a2e4f;
    background: var(--sommatic-bg-surface, #ffffff);
  }
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.875rem;
  color: var(--sommatic-text-primary, #1f2937);

  &::placeholder {
    color: var(--sommatic-text-tertiary, #9ca3af);
  }
`;

const Hint = styled.span`
  display: block;
  margin-top: 6px;
  padding-left: 4px;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #4b5563);
`;

const linesOf = (text) =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

// Adds items by typing one and pressing Enter, or by pasting several lines at once: each line becomes an item.
function ListAddInput({ onAdd, copy = {}, inputRef }) {
  const [draft, setDraft] = useState('');

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    const value = draft.trim();
    if (!value) {
      return;
    }
    onAdd([value]);
    setDraft('');
  };

  const handlePaste = (event) => {
    const pasted = event.clipboardData?.getData('text') || '';
    if (!/\r?\n/.test(pasted.trim())) {
      return;
    }
    event.preventDefault();
    const { selectionStart, selectionEnd } = event.target;
    const combined = `${draft.slice(0, selectionStart)}${pasted}${draft.slice(selectionEnd)}`;
    onAdd(linesOf(combined));
    setDraft('');
  };

  return (
    <div>
      <Field>
        <AddOutlinedIcon sx={{ fontSize: 18 }} />
        <Input
          ref={inputRef}
          value={draft}
          aria-label={copy.newItemLabel}
          placeholder={copy.newItemPlaceholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
      </Field>
      <Hint>{copy.pasteHint}</Hint>
    </div>
  );
}

export default ListAddInput;
