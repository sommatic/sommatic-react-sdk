import React from 'react';
import styled from 'styled-components';
import { AddOutlined as AddOutlinedIcon } from '@mui/icons-material';

const PlaceholderButton = styled.button.attrs({ type: 'button' })`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: ${(props) => (props.$compact ? '8px 12px' : '14px 12px')};
  border: 1px dashed var(--sommatic-border-strong, #d1d5db);
  border-radius: 8px;
  background: transparent;
  color: #3a2e4f;
  font-size: ${(props) => (props.$compact ? '0.8rem' : '0.875rem')};
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    border-color 120ms ease;

  &:hover {
    background: rgba(58, 46, 79, 0.04);
    border-color: #3a2e4f;
  }

  &:focus-visible {
    outline: 2px solid #3a2e4f;
    outline-offset: 1px;
  }
`;

const Hint = styled.span`
  display: block;
  margin-top: 4px;
  font-size: 0.7rem;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

// The centered dashed invitation shown where an optional field would go, with an optional hint under it.
function DescriptionPlaceholder({ label, hint, onClick, compact = false }) {
  return (
    <div>
      <PlaceholderButton $compact={compact} onClick={onClick}>
        <AddOutlinedIcon sx={{ fontSize: compact ? 16 : 18 }} />
        {label}
      </PlaceholderButton>
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

export default DescriptionPlaceholder;
