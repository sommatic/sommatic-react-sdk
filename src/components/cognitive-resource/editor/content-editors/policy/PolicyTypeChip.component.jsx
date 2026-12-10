import React, { useState } from 'react';
import styled from 'styled-components';
import { Button, Popover } from '@mui/material';
import { ExpandMoreOutlined as ExpandIcon } from '@mui/icons-material';

import { PRESET_KEYS } from '../models/policy.model.js';
import { BRAND, BRAND_TINT, BRAND_TINT_STRONG, Hint } from './policy.styles.js';

const Trigger = styled.button.attrs({ type: 'button', className: 'd-inline-flex align-items-center' })`
  gap: 6px;
  height: 30px;
  padding: 0 10px 0 12px;
  border: 1px solid ${(props) => (props.$open ? BRAND : 'var(--sommatic-border-strong, #d1d5db)')};
  border-radius: 999px;
  background: var(--sommatic-bg-surface, #ffffff);
  box-shadow: ${(props) => (props.$open ? `0 0 0 3px ${BRAND_TINT_STRONG}` : 'none')};
  font-size: 13px;
  font-weight: 500;
  color: var(--sommatic-text-secondary, #374151);
  cursor: pointer;
  transition:
    border-color 120ms ease,
    box-shadow 120ms ease;

  strong {
    font-weight: 600;
    color: ${BRAND};
  }

  &:focus-visible {
    outline: 2px solid ${BRAND};
    outline-offset: 2px;
  }
`;

const Option = styled.button.attrs({ type: 'button', role: 'radio', className: 'd-flex align-items-start w-100' })`
  gap: 6px;
  padding: 10px 10px 10px 4px;
  border: none;
  border-radius: 8px;
  background: ${(props) => (props.$selected ? BRAND_TINT : 'transparent')};
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${BRAND_TINT};
  }

  &:focus-visible {
    outline: 2px solid ${BRAND};
    outline-offset: -2px;
  }

  strong {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: var(--sommatic-text-primary, #1f2937);
  }

  span span {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    line-height: 1.4;
    color: var(--sommatic-text-secondary, #4b5563);
  }
`;

const Footer = styled.div.attrs({ className: 'd-flex align-items-center justify-content-between' })`
  gap: 8px;
  margin: 6px 4px 0;
  padding: 10px 6px 4px;
  border-top: 1px solid var(--sommatic-border, #eef0f4);
`;

const RadioDot = styled.i`
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  margin: 1px 4px 0 6px;
  border-radius: 999px;
  border: ${(props) => (props.$checked ? `5px solid ${BRAND}` : '1.5px solid #9ca3af')};
  box-sizing: border-box;
  transition: border 120ms ease;
`;

// The quick setup next to the content title: which preset the policy started from. Choosing another only adds the
// fields and values the policy is missing.
function PolicyTypeChip({ preset, copy, onSelect, onCustomize }) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [anchor, setAnchor] = useState(null);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const choose = (key) => {
    setAnchor(null);
    if (key !== preset) {
      onSelect(key);
    }
  };

  const customize = () => {
    setAnchor(null);
    onCustomize();
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <>
      <Trigger
        $open={Boolean(anchor)}
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        {copy.typePrefix} <strong>{copy.presets?.[preset]?.name}</strong>
        <ExpandIcon sx={{ fontSize: 16, transition: 'transform 160ms ease', transform: anchor ? 'rotate(180deg)' : 'none' }} />
      </Trigger>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': copy.typePrefix,
            sx: {
              mt: 1,
              width: 400,
              maxWidth: 'calc(100vw - 32px)',
              p: '6px',
              borderRadius: '12px',
              border: '1px solid var(--sommatic-border, #e4e8ef)',
              boxShadow: '0 16px 40px rgba(16, 24, 40, 0.18)',
            },
          },
        }}
      >
        <Hint className="d-block px-2 pt-2 pb-1">{copy.typeHint}</Hint>
        <div role="radiogroup" aria-label={copy.typePrefix}>
          {PRESET_KEYS.map((key) => (
            <Option key={key} $selected={key === preset} aria-checked={key === preset} onClick={() => choose(key)}>
              <RadioDot $checked={key === preset} aria-hidden="true" />
              <span>
                <strong>{copy.presets?.[key]?.name}</strong>
                <span>{copy.presets?.[key]?.description}</span>
              </span>
            </Option>
          ))}
        </div>
        <Footer>
          <Hint>{copy.typeKeepsRules}</Hint>
          <Button
            size="small"
            onClick={customize}
            sx={{ textTransform: 'none', fontWeight: 600, color: '#3A2E4F', flexShrink: 0 }}
          >
            {copy.customizeStructure}
          </Button>
        </Footer>
      </Popover>
    </>
  );
}

export default PolicyTypeChip;
