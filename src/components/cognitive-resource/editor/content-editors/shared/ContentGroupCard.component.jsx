import React from 'react';
import styled, { css } from 'styled-components';
import { Collapse, Divider, IconButton, Tooltip } from '@mui/material';
import { DeleteOutlined as DeleteOutlinedIcon, NotesOutlined as NotesOutlinedIcon } from '@mui/icons-material';

import { DragHandle } from '../../../../shared/sortable/index.js';
import DescriptionPlaceholder from './DescriptionPlaceholder.component.jsx';

const Card = styled.article`
  scroll-margin-top: 16px;
  border: 1px solid ${(props) => (props.$receiving ? '#3a2e4f' : 'var(--sommatic-border, #e5e7eb)')};
  border-radius: 12px;
  background: var(--sommatic-bg-surface, #ffffff);
  box-shadow: ${(props) => (props.$receiving ? '0 0 0 3px rgba(58, 46, 79, 0.08)' : 'none')};
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease;

  /* Each grip shows only for its own line: focus inside a row or the header never lights the other grips. */
  ${(props) =>
    !props.$compact &&
    css`
      && [aria-roledescription='sortable']:not(:focus-visible) {
        opacity: 0;
      }

      && header:hover > [aria-roledescription='sortable'],
      && header:focus-within > [aria-roledescription='sortable'],
      && [data-sortable-block]:hover > * > [aria-roledescription='sortable'],
      && [data-sortable-block]:focus-within > * > [aria-roledescription='sortable'] {
        opacity: 1;
      }
    `}
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
  padding: 6px 10px 6px 8px;
  border-radius: 12px;
`;

const Ordinal = styled.span`
  flex-shrink: 0;
  padding-left: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--sommatic-text-tertiary, #9ca3af);
  font-variant-numeric: tabular-nums;
`;

const GripSpacer = styled.span`
  width: 20px;
  flex-shrink: 0;
`;

// The name reads as plain text until hovered or focused, where it shows it is an input, like a list item's value.
const NameInput = styled.input`
  flex: 1;
  min-width: 6.5rem;
  height: 30px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  outline: none;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--sommatic-text-primary, #1f2937);
  text-overflow: ellipsis;
  transition:
    border-color 120ms ease,
    background-color 120ms ease;

  &:hover:not(:read-only) {
    border-color: var(--sommatic-border, #e5e7eb);
  }

  &:focus:not(:read-only) {
    border-color: #3a2e4f;
    background: var(--sommatic-bg-surface, #ffffff);
  }

  &:read-only {
    cursor: default;
  }

  &::placeholder {
    color: var(--sommatic-text-disabled, #c4c9d1);
    font-weight: 400;
    font-style: italic;
  }
`;

const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  background: var(--sommatic-bg-muted, #f3f4f6);
  color: var(--sommatic-text-secondary, #374151);
`;

const Body = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 12px 12px;
`;

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const EmptyNote = styled.p`
  margin: 0;
  padding: 4px 8px;
  font-size: 0.75rem;
  font-style: italic;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

const ICON_BUTTON_SX = { padding: '4px', flexShrink: 0, color: 'var(--sommatic-text-secondary, #6B7280)' };

/**
 * A block of an editor's entries, drawn like a taxonomy category: a header with its ordinal, the name edited in place,
 * the count, the toggle that folds its entries and delete, over its entries and their add control. Without `onRename`
 * the name is fixed; without `onDelete` the block cannot be removed. While it is dragged (`compact`) it folds to its
 * header; while an entry from elsewhere enters it (`receiving`), it opens.
 */
function ContentGroupCard({
  anchorId,
  ordinal,
  name,
  placeholder,
  countLabel,
  hasRules,
  expanded = false,
  receiving = false,
  compact = false,
  canReorder = false,
  autoFocus = false,
  handleProps,
  gripLabel,
  toggleLabels = {},
  removeLabel,
  nameLabel,
  addLabel,
  emptyLabel,
  onToggle,
  onRename,
  onDelete,
  onAdd,
  children,
}) {
  const isOpen = (expanded || receiving) && !compact;
  const toggleLabel = isOpen ? toggleLabels.hide : toggleLabels.show;

  return (
    <Card id={anchorId} $receiving={receiving} $compact={compact}>
      <Header>
        {canReorder ? <DragHandle label={gripLabel} handleProps={handleProps} alwaysVisible={compact} /> : <GripSpacer />}
        {ordinal && <Ordinal>{ordinal}</Ordinal>}
        <NameInput
          value={name}
          readOnly={!onRename}
          aria-label={nameLabel}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onChange={(event) => onRename?.(event.target.value)}
        />
        <Chip>{countLabel}</Chip>
        <Tooltip title={toggleLabel} arrow>
          <IconButton
            size="small"
            onClick={onToggle}
            aria-label={toggleLabel}
            aria-expanded={isOpen}
            sx={{
              ...ICON_BUTTON_SX,
              color: hasRules ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
              backgroundColor: isOpen ? 'rgba(58, 46, 79, 0.08)' : 'transparent',
            }}
          >
            <NotesOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
        {onDelete && (
          <>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />
            <Tooltip title={removeLabel} arrow>
              <IconButton size="small" onClick={onDelete} aria-label={removeLabel} sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}>
                <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Header>

      <Collapse in={isOpen} unmountOnExit>
        <Body>
          {!hasRules && emptyLabel && <EmptyNote>{emptyLabel}</EmptyNote>}
          <Rows>{children}</Rows>
          <DescriptionPlaceholder label={addLabel} onClick={onAdd} compact />
        </Body>
      </Collapse>
    </Card>
  );
}

export default ContentGroupCard;
