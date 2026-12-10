import React, { useState } from 'react';
import styled, { css } from 'styled-components';
import { Collapse, Divider, IconButton, Tooltip } from '@mui/material';
import { NotesOutlined as NotesOutlinedIcon } from '@mui/icons-material';
import { OpenInFullOutlined as OpenInFullOutlinedIcon } from '@mui/icons-material';
import { DeleteOutlined as DeleteOutlinedIcon } from '@mui/icons-material';

import { DragHandle } from '../../../../shared/sortable/index.js';
import DescriptionEditor from '../shared/DescriptionEditor.component.jsx';
import DescriptionPlaceholder from '../shared/DescriptionPlaceholder.component.jsx';
import TaxonomyIssueChip from './TaxonomyIssueChip.component.jsx';

const Card = styled.article`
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

  &:hover {
    border-color: var(--sommatic-border, #e5e7eb);
  }

  &:focus {
    border-color: #3a2e4f;
    background: var(--sommatic-bg-surface, #ffffff);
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
  flex-shrink: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  background: ${(props) => props.$background};
  color: ${(props) => props.$color};
`;

const Body = styled.section`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 2px 16px 16px 64px;
`;

const SectionLabel = styled.span`
  margin-top: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--sommatic-text-secondary, #6b7280);
`;

const SubList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const EmptyNote = styled.p`
  margin: 0;
  font-size: 0.75rem;
  font-style: italic;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

const ICON_BUTTON_SX = { padding: '4px', flexShrink: 0, color: 'var(--sommatic-text-secondary, #6B7280)' };

/**
 * One category: a header that is always visible and a body with its description and subcategories. The name is edited
 * in place; the notes toggle folds or unfolds the body. While it is dragged (`compact`) it folds to its header; while a
 * subcategory from elsewhere enters it (`receiving`), it opens.
 */
function TaxonomyCategory({
  category,
  anchorId,
  issue,
  expanded = false,
  receiving = false,
  compact = false,
  canReorder = true,
  autoFocus = false,
  descriptionRevision = 0,
  handleProps,
  copy = {},
  sortableLabels = {},
  format,
  onToggle,
  onRename,
  onOpenDescription,
  onChangeDescription,
  onDelete,
  onAddSubcategory,
  children,
}) {
  const [descriptionRequested, setDescriptionRequested] = useState(false);

  const isOpen = (expanded || receiving) && !compact;
  const subcategoryCount = category.subcategories.length;
  const hasDescription = Boolean(category.description);
  const showDescriptionField = hasDescription || descriptionRequested;
  const toggleLabel = isOpen ? copy.hideDescription : copy.showDescription;

  return (
    <Card id={anchorId} $receiving={receiving} $compact={compact}>
      <Header>
        {canReorder ? (
          <DragHandle label={sortableLabels.grip} handleProps={handleProps} alwaysVisible={compact} />
        ) : (
          <GripSpacer />
        )}
        <NameInput
          value={category.name}
          aria-label={copy.categoryName}
          placeholder={copy.categoryNamePlaceholder}
          autoFocus={autoFocus}
          onChange={(event) => onRename(event.target.value)}
        />
        {!isOpen && !hasDescription && (
          <Chip $background="#FEF3C7" $color="#92400E">
            {copy.withoutDescription}
          </Chip>
        )}
        <Chip $background="var(--sommatic-bg-muted, #F3F4F6)" $color="var(--sommatic-text-secondary, #374151)">
          {format(subcategoryCount === 1 ? copy.subCountOne : copy.subCountOther, { count: subcategoryCount })}
        </Chip>
        <TaxonomyIssueChip issue={issue} copy={copy} format={format} />
        <Tooltip title={toggleLabel} arrow>
          <IconButton
            size="small"
            onClick={onToggle}
            aria-label={toggleLabel}
            aria-expanded={isOpen}
            sx={{
              ...ICON_BUTTON_SX,
              color: hasDescription ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
              backgroundColor: isOpen ? 'rgba(58, 46, 79, 0.08)' : 'transparent',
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
        <Tooltip title={copy.removeCategory} arrow>
          <IconButton
            size="small"
            onClick={onDelete}
            aria-label={copy.removeCategory}
            sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}
          >
            <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Header>

      <Collapse in={isOpen} unmountOnExit>
        <Body>
          {showDescriptionField ? (
            <DescriptionEditor
              key={`${category.id}-${descriptionRevision}`}
              id={`taxonomy-category-description-${category.id}`}
              value={category.description}
              onChange={onChangeDescription}
              hint={copy.descriptionHint}
            />
          ) : (
            <DescriptionPlaceholder
              label={copy.addDescription}
              hint={copy.descriptionHint}
              onClick={() => setDescriptionRequested(true)}
            />
          )}

          <SectionLabel>
            {copy.subcategories} ({subcategoryCount})
          </SectionLabel>
          {subcategoryCount === 0 && <EmptyNote>{copy.noSubcategories}</EmptyNote>}
          <SubList>{children}</SubList>
          <DescriptionPlaceholder label={copy.addSubcategory} onClick={onAddSubcategory} compact />
        </Body>
      </Collapse>
    </Card>
  );
}

export default TaxonomyCategory;
