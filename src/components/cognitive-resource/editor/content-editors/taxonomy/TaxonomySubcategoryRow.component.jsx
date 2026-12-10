import React from 'react';
import styled from 'styled-components';
import { Collapse, IconButton, Tooltip } from '@mui/material';
import { NotesOutlined as NotesOutlinedIcon } from '@mui/icons-material';
import { OpenInFullOutlined as OpenInFullOutlinedIcon } from '@mui/icons-material';
import { DeleteOutlined as DeleteOutlinedIcon } from '@mui/icons-material';

import { DragHandle } from '../../../../shared/sortable/index.js';
import DescriptionEditor from '../shared/DescriptionEditor.component.jsx';
import TaxonomyIssueChip from './TaxonomyIssueChip.component.jsx';

// The row is a direct child of the sortable block, so its grip shows while the row is hovered.
const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  min-height: 38px;
  padding: 0 4px 0 2px;
  border-radius: 8px;
  background: ${(props) => (props.$warning ? '#FFFBEB' : 'var(--sommatic-bg-muted, #FAFAFC)')};
  transition: background-color 160ms ease;

  &:hover {
    background: ${(props) => (props.$warning ? '#FFFBEB' : 'var(--ll-color-hover, #F3F1F7)')};
  }
`;

const GripSpacer = styled.span`
  width: 20px;
  flex-shrink: 0;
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
  font-size: 0.8125rem;
  color: var(--sommatic-text-primary, #1f2937);
  transition:
    border-color 120ms ease,
    background-color 120ms ease;

  &:focus {
    border-color: #3a2e4f;
    background: var(--sommatic-bg-surface, #ffffff);
  }

  &::placeholder {
    color: var(--sommatic-text-disabled, #c4c9d1);
    font-style: italic;
  }
`;

const DescriptionPanel = styled.div`
  padding: 4px 4px 6px 22px;
`;

const ICON_BUTTON_SX = { padding: '4px', flexShrink: 0, color: 'var(--sommatic-text-secondary, #6B7280)' };

// One subcategory: a compact line with its name, and its description in place under it when shown. While it is
// dragged (`compact`), only the line travels.
function TaxonomySubcategoryRow({
  subcategory,
  anchorId,
  issue,
  canReorder = true,
  descriptionShown = false,
  compact = false,
  autoFocus = false,
  descriptionRevision = 0,
  handleProps,
  copy = {},
  sortableLabels = {},
  format,
  onRename,
  onToggleDescription,
  onOpenDescription,
  onChangeDescription,
  onDelete,
}) {
  const hasDescription = Boolean(subcategory.description);
  const descriptionLabel = descriptionShown ? copy.hideDescription : copy.showDescription;

  return (
    <>
      <Row id={anchorId} $warning={Boolean(issue)}>
        {canReorder ? <DragHandle label={sortableLabels.grip} handleProps={handleProps} /> : <GripSpacer />}
        <NameInput
          value={subcategory.name}
          aria-label={copy.subcategoryName}
          placeholder={copy.subcategoryPlaceholder}
          autoFocus={autoFocus}
          onChange={(event) => onRename(event.target.value)}
        />
        <TaxonomyIssueChip issue={issue} copy={copy} format={format} />
        <Tooltip title={descriptionLabel} arrow>
          <IconButton
            size="small"
            onClick={onToggleDescription}
            aria-label={descriptionLabel}
            aria-expanded={descriptionShown}
            sx={{
              ...ICON_BUTTON_SX,
              color: hasDescription ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
              backgroundColor: descriptionShown ? 'rgba(58, 46, 79, 0.08)' : 'transparent',
            }}
          >
            <NotesOutlinedIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title={copy.expandEditor} arrow>
          <IconButton size="small" onClick={onOpenDescription} aria-label={copy.expandEditor} sx={ICON_BUTTON_SX}>
            <OpenInFullOutlinedIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title={copy.removeSubcategory} arrow>
          <IconButton
            size="small"
            onClick={onDelete}
            aria-label={copy.removeSubcategory}
            sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}
          >
            <DeleteOutlinedIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      </Row>
      <Collapse in={descriptionShown && !compact} unmountOnExit>
        <DescriptionPanel>
          <DescriptionEditor
            key={`${subcategory.id}-${descriptionRevision}`}
            id={`taxonomy-subcategory-description-${subcategory.id}`}
            value={subcategory.description}
            onChange={onChangeDescription}
            hint={copy.subDescriptionHint}
            minRows={3}
          />
        </DescriptionPanel>
      </Collapse>
    </>
  );
}

export default TaxonomySubcategoryRow;
