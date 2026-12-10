import React from 'react';
import styled from 'styled-components';
import { Collapse, Divider, IconButton, Tooltip } from '@mui/material';
import {
  DeleteOutlined as DeleteOutlinedIcon,
  NotesOutlined as NotesOutlinedIcon,
  OpenInFullOutlined as OpenInFullOutlinedIcon,
} from '@mui/icons-material';

import { DragHandle } from '../../../../shared/sortable/index.js';
import { Pill, Tag, severityToneOf } from './policy.styles.js';

const surfaceOf = (props) => (props.$open ? 'var(--sommatic-bg-muted, #FAFAFC)' : 'transparent');

// The row and its details panel are direct children of the sortable block, so the grip shows when the row is hovered.
const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 38px;
  padding: 0 4px 0 2px;
  border-radius: ${(props) => (props.$open ? '8px 8px 0 0' : '8px')};
  background: ${surfaceOf};
  transition: background-color 160ms ease;

  &:hover {
    background: ${(props) => (props.$open ? surfaceOf(props) : 'var(--ll-color-hover, #F3F1F7)')};
  }
`;

const NameInput = styled.input`
  flex: 1;
  min-width: 0;
  height: 30px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  outline: none;
  font-size: 0.875rem;
  color: var(--sommatic-text-primary, #1f2937);
  text-overflow: ellipsis;
  transition:
    border-color 120ms ease,
    background-color 120ms ease;

  &:hover {
    border-color: var(--sommatic-border, #e5e7eb);
  }

  &:focus {
    border-color: #3a2e4f;
    background: var(--sommatic-bg-surface, #ffffff);
  }

  &::placeholder {
    color: var(--sommatic-text-disabled, #c4c9d1);
    font-style: italic;
  }
`;

const Details = styled.section`
  padding: 6px 12px 14px 32px;
  border-radius: 0 0 8px 8px;
  background: var(--sommatic-bg-muted, #fafafc);
`;

const ICON_BUTTON_SX = { padding: '4px', flexShrink: 0, color: 'var(--sommatic-text-secondary, #6B7280)' };

/**
 * One rule (or exception), drawn like a list item: a line with its name edited in place, its tag, severity and action,
 * the toggle of its details, the larger editor and delete. `children` are its fields, shown on a grey panel under the
 * line. While it is dragged (`compact`), only the line travels.
 */
function PolicyRuleRow({
  rule,
  tag,
  severityValues,
  anchorId,
  expanded = false,
  compact = false,
  autoFocus = false,
  handleProps,
  gripLabel,
  nameLabel,
  placeholder,
  copy = {},
  onToggle,
  onRename,
  onOpenEditor,
  onDelete,
  children,
}) {
  const isOpen = expanded && !compact;
  const hasDetails = Boolean(rule.statement);
  const toggleLabel = expanded ? copy.hideDetails : copy.showDetails;

  return (
    <>
      <Row id={anchorId} $open={isOpen}>
        <DragHandle label={gripLabel} handleProps={handleProps} alwaysVisible={compact} />
        {tag && <Tag>{tag}</Tag>}
        <NameInput
          value={rule.name}
          aria-label={nameLabel}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onChange={(event) => onRename(event.target.value)}
        />
        {rule.severity && <Pill $tone={severityToneOf(severityValues, rule.severity)}>{rule.severity}</Pill>}
        {rule.action && <Pill>{rule.action}</Pill>}
        <Tooltip title={toggleLabel} arrow>
          <IconButton
            size="small"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-label={toggleLabel}
            sx={{
              ...ICON_BUTTON_SX,
              color: hasDetails ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
              backgroundColor: expanded ? 'rgba(58, 46, 79, 0.08)' : 'transparent',
            }}
          >
            <NotesOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title={copy.expandEditor} arrow>
          <IconButton size="small" onClick={onOpenEditor} aria-label={copy.expandEditor} sx={ICON_BUTTON_SX}>
            <OpenInFullOutlinedIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />
        <Tooltip title={copy.delete} arrow>
          <IconButton size="small" onClick={onDelete} aria-label={copy.delete} sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}>
            <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Row>

      <Collapse in={isOpen} unmountOnExit>
        <Details>{children}</Details>
      </Collapse>
    </>
  );
}

export default PolicyRuleRow;
