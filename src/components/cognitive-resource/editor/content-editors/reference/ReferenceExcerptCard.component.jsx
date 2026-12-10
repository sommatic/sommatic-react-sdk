import React from 'react';
import styled from 'styled-components';
import { Button, Collapse, IconButton, TextField } from '@mui/material';
import { DeleteOutlineOutlined as RemoveIcon, EditOutlined as EditIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import { DragHandle } from '../../../../shared/sortable/index.js';
import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { LocatorChip, Quote } from './ReferenceEditor.styles.js';

// The grip is a direct child of the card, so the sortable block reveals it on hover.
const Card = styled.article`
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 10px 12px 12px 6px;

  & > button:first-child {
    margin-top: 2px;
  }
  border: 1px solid ${(props) => (props.$editing ? 'rgba(58, 46, 79, 0.32)' : 'var(--sommatic-border-subtle, #eef0f4)')};
  border-radius: 10px;
  background: var(--sommatic-bg-muted, #fafafc);
  transition: border-color 160ms ease;
`;

const CardContent = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-width: 0;
`;

const CardHeader = styled.header`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
`;

const CardBody = styled.section`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

const Note = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #374151);

  strong {
    font-weight: 600;
    margin-right: 4px;
  }
`;

const EditFields = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 8px;
`;

const DONE_SX = {
  alignSelf: 'flex-end',
  textTransform: 'none',
  fontWeight: 500,
  boxShadow: 'none',
  backgroundColor: '#3A2E4F',
  '&:hover': { backgroundColor: '#2D243E', boxShadow: 'none' },
};

function ReferenceExcerptCard({ excerpt, editing, compact, handleProps, onToggleEdit, onChange, onRemove }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  if (compact) {
    return (
      <Card>
        <DragHandle label={labels.sortable?.grip} handleProps={handleProps} alwaysVisible />
        <CardHeader className="flex-grow-1">
          {excerpt.locator && <LocatorChip>{excerpt.locator}</LocatorChip>}
          <Quote $singleLine>«{excerpt.quote}»</Quote>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card id={blockAnchor(excerpt.id)} $editing={editing}>
      <DragHandle label={labels.sortable?.grip} handleProps={handleProps} />
      <CardContent>
        <CardHeader>
          {excerpt.locator && <LocatorChip>{excerpt.locator}</LocatorChip>}
          <span className="flex-grow-1" />
          <IconButton
            size="small"
            aria-label={copy.editExcerpt}
            aria-expanded={editing}
            title={copy.editExcerpt}
            onClick={onToggleEdit}
            sx={{ color: editing ? '#3A2E4F' : undefined }}
          >
            <EditIcon sx={{ fontSize: 16 }} />
          </IconButton>
          <IconButton size="small" aria-label={copy.removeExcerpt} title={copy.removeExcerpt} onClick={onRemove}>
            <RemoveIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </CardHeader>
        <CardBody>
          {excerpt.quote && <Quote>«{excerpt.quote}»</Quote>}
          {excerpt.note && (
            <Note>
              <strong>{copy.notePrefix}</strong>
              {excerpt.note}
            </Note>
          )}
        </CardBody>
        <Collapse in={editing} unmountOnExit>
          <EditFields>
            <TextField
              label={copy.quote}
              value={excerpt.quote}
              onChange={(event) => onChange({ quote: event.target.value })}
              size="small"
              multiline
              minRows={3}
              fullWidth
            />
            <TextField
              label={copy.locator}
              placeholder={copy.locatorPlaceholder}
              value={excerpt.locator}
              onChange={(event) => onChange({ locator: event.target.value })}
              size="small"
              fullWidth
            />
            <TextField
              label={copy.note}
              placeholder={copy.notePlaceholder}
              value={excerpt.note}
              onChange={(event) => onChange({ note: event.target.value })}
              size="small"
              multiline
              minRows={2}
              fullWidth
            />
            <Button variant="contained" size="small" sx={DONE_SX} onClick={onToggleEdit}>
              {copy.doneEditing}
            </Button>
          </EditFields>
        </Collapse>
      </CardContent>
    </Card>
  );
}

export default ReferenceExcerptCard;
