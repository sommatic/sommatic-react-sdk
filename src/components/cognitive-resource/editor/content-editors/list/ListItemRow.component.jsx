import React, { useState } from 'react';
import styled from 'styled-components';
import { Collapse, Divider, IconButton, TextField, Tooltip } from '@mui/material';
import { NotesOutlined as NotesOutlinedIcon } from '@mui/icons-material';
import { OpenInFullOutlined as OpenInFullOutlinedIcon } from '@mui/icons-material';
import { DeleteOutlined as DeleteOutlinedIcon } from '@mui/icons-material';
import { WarningAmberOutlined as WarningAmberOutlinedIcon } from '@mui/icons-material';

import { DragHandle } from '../../../../shared/sortable/index.js';
import DescriptionEditor from '../shared/DescriptionEditor.component.jsx';
import DescriptionPlaceholder from '../shared/DescriptionPlaceholder.component.jsx';

// The row and its details panel are direct children of the sortable block, so the grip shows when the row is hovered.
const surfaceOf = (props) => {
  if (props.$warning) {
    return '#FFFBEB';
  }
  return props.$open ? 'var(--sommatic-bg-muted, #FAFAFC)' : 'transparent';
};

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
    background: ${(props) => (props.$warning || props.$open ? surfaceOf(props) : 'var(--ll-color-hover, #F3F1F7)')};
  }
`;

// The item's place in the list, drawn as a small numbered tile so it never reads as part of the value.
const Position = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: 24px;
  height: 22px;
  padding: 0 6px;
  margin-right: 4px;
  border-radius: 6px;
  background: ${(props) => (props.$warning ? '#FDE68A' : 'rgba(58, 46, 79, 0.08)')};
  font-size: 0.72rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: ${(props) => (props.$warning ? '#92400E' : '#3A2E4F')};
  user-select: none;
`;

const ValueInput = styled.input`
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

const KeyChip = styled.button.attrs({ type: 'button' })`
  max-width: 140px;
  height: 22px;
  padding: 0 8px;
  border: none;
  border-radius: 999px;
  background: #efebf5;
  color: #3a2e4f;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.72rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
`;

const WarningChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: #fef3c7;
  color: #92400e;
  font-size: 0.72rem;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
`;

const Details = styled.section`
  border-radius: 0 0 8px 8px;
  background: ${surfaceOf};
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 6px 12px 14px 56px;
`;

const FieldLabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #4b5563);
`;

const ICON_BUTTON_SX = { padding: '4px', flexShrink: 0, color: 'var(--sommatic-text-secondary, #6B7280)' };

/**
 * One item of the list: a single line with its value. Its key and description live in an inline panel under the line,
 * opened with the notes toggle; an empty key or description shows as an invitation until someone asks for it. While it
 * is dragged (`compact`), only the line travels.
 */
function ListItemRow({
  item,
  index,
  anchorId,
  repeatsIndex,
  expanded = false,
  compact = false,
  descriptionRevision = 0,
  handleProps,
  copy = {},
  sortableLabels = {},
  format,
  onToggle,
  onChange,
  onCommit,
  onOpenDescription,
  onDelete,
}) {
  const [keyRequested, setKeyRequested] = useState(false);
  const [descriptionRequested, setDescriptionRequested] = useState(false);

  const position = index + 1;
  const isRepeated = repeatsIndex !== undefined;
  const isOpen = expanded && !compact;
  const hasDescription = Boolean(item.description);
  const showKeyField = Boolean(item.key) || keyRequested;
  const showDescriptionField = hasDescription || descriptionRequested;

  // Enter closes the edit of this line and moves on to the "new item" field, where Enter adds the next one.
  const handleValueKeyDown = (event) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    event.currentTarget.blur();
    onCommit?.();
  };

  return (
    <>
      <Row id={anchorId} $open={isOpen} $warning={isRepeated}>
        <DragHandle label={sortableLabels.grip} handleProps={handleProps} />
        <Position $warning={isRepeated}>{position}</Position>
        <ValueInput
          value={item.value}
          aria-label={format(copy.valueLabel, { index: position })}
          placeholder={copy.valuePlaceholder}
          onChange={(event) => onChange('value', event.target.value)}
          onKeyDown={handleValueKeyDown}
        />
        {isRepeated && (
          <WarningChip>
            <WarningAmberOutlinedIcon sx={{ fontSize: 13 }} />
            {format(copy.repeats, { index: repeatsIndex + 1 })}
          </WarningChip>
        )}
        {item.key && (
          <Tooltip title={format(copy.keyChip, { key: item.key })} arrow>
            <KeyChip onClick={onToggle} aria-expanded={expanded}>
              {item.key}
            </KeyChip>
          </Tooltip>
        )}
        <Tooltip title={expanded ? copy.hideDetails : copy.showDetails} arrow>
          <IconButton
            size="small"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-label={expanded ? copy.hideDetails : copy.showDetails}
            sx={{
              ...ICON_BUTTON_SX,
              color: hasDescription || item.key ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
              backgroundColor: expanded ? 'rgba(58, 46, 79, 0.08)' : 'transparent',
            }}
          >
            <NotesOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title={copy.expandEditor} arrow>
          <IconButton size="small" onClick={onOpenDescription} aria-label={copy.expandEditor} sx={ICON_BUTTON_SX}>
            <OpenInFullOutlinedIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />
        <Tooltip title={copy.remove} arrow>
          <IconButton size="small" onClick={onDelete} aria-label={copy.remove} sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}>
            <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Row>

      <Collapse in={isOpen} unmountOnExit>
        <Details $open $warning={isRepeated}>
          {showKeyField ? (
            <TextField
              label={copy.key}
              value={item.key}
              onChange={(event) => onChange('key', event.target.value)}
              size="small"
              autoFocus={keyRequested && !item.key}
              placeholder={copy.keyPlaceholder}
              helperText={copy.keyHint}
              fullWidth
              inputProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }}
              FormHelperTextProps={{ sx: { fontSize: '0.7rem', color: 'var(--sommatic-text-tertiary, #9CA3AF)', ml: 0 } }}
            />
          ) : (
            <DescriptionPlaceholder label={copy.addKey} onClick={() => setKeyRequested(true)} compact />
          )}

          {showDescriptionField ? (
            <div>
              <FieldLabelRow>
                <span>{copy.description}</span>
                <Tooltip title={copy.expandEditor} arrow>
                  <IconButton size="small" onClick={onOpenDescription} aria-label={copy.expandEditor} sx={ICON_BUTTON_SX}>
                    <OpenInFullOutlinedIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </FieldLabelRow>
              <DescriptionEditor
                key={`${item.id}-${descriptionRevision}`}
                id={`list-item-description-${item.id}`}
                value={item.description}
                onChange={(value) => onChange('description', value)}
                hint={copy.descriptionHint}
              />
            </div>
          ) : (
            <DescriptionPlaceholder
              label={copy.addDescription}
              hint={copy.descriptionHint}
              onClick={() => setDescriptionRequested(true)}
            />
          )}
        </Details>
      </Collapse>
    </>
  );
}

export default ListItemRow;
