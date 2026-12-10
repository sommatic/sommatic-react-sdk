import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Autocomplete, Button, Checkbox, Chip, Collapse, FormControlLabel, IconButton, MenuItem, TextField } from '@mui/material';
import { AddOutlined as AddIcon, ExpandMoreOutlined as ExpandIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import DatasetColumnProfile from './DatasetColumnProfile.component.jsx';
import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { COLUMN_TYPES } from './dataset.utils.js';
import { KeyText, TypeChip } from './DatasetEditor.styles.js';

const Row = styled.article`
  border: 1px solid ${(props) => (props.$expanded ? 'rgba(58, 46, 79, 0.28)' : 'var(--sommatic-border-subtle, #eef0f4)')};
  border-radius: 10px;
  background: ${(props) => (props.$expanded ? 'var(--sommatic-bg-muted, #f8f7fb)' : 'var(--sommatic-bg-surface, #fff)')};
  transition:
    border-color 160ms ease,
    background-color 160ms ease;
  scroll-margin-top: 16px;
`;

const Summary = styled.header`
  display: grid;
  grid-template-columns: minmax(120px, 1.2fr) auto minmax(0, 2fr) 32px;
  gap: 10px;
  align-items: center;
  padding: 8px 8px 8px 12px;

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr) auto 32px;

    & > [data-description] {
      display: none;
    }
  }
`;

const NameButton = styled.button`
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;

  strong {
    display: block;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--sommatic-text-primary, #1f2937);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:focus-visible {
    outline: 2px solid #3a2e4f;
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

const TypeCell = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
`;

const RequiredMark = styled.span`
  font-size: 0.7rem;
  font-weight: 500;
  color: #3a2e4f;
`;

const Description = styled.span`
  min-width: 0;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #374151);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Details = styled.section`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 4px 14px 14px 12px;
`;

const ADD_DESCRIPTION_SX = {
  justifySelf: 'start',
  textTransform: 'none',
  fontSize: '0.75rem',
  color: 'var(--ll-color-warning-dark, #92400E)',
  px: 0.75,
  minWidth: 0,
};
const EXPAND_SX = { fontSize: 18, transition: 'transform 160ms ease' };
const KEY_INPUT_SX = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.85rem' };

const keyErrorOf = (key, takenKeys, copy) => {
  if (!key) {
    return copy.keyEmpty;
  }
  return takenKeys.includes(key) ? copy.keyTaken : '';
};

// One column of the sheet: a calm summary line, and its details (key, type, rules, AI description and profile)
// folded underneath. Its name, place and existence belong to the sheet.
function DatasetColumnRow({ column, rows, takenKeys, expanded, onToggle, onChange, onTypeChange, onKeyCommit }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.datasetEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const [keyDraft, setKeyDraft] = useState(column.key);
  const [keyError, setKeyError] = useState('');

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [focusDescription, setFocusDescription] = useState(false);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const name = column.label || copy.untitledColumn;
  const typeLabel = copy.types?.[column.type] || column.type;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const commitKey = () => {
    const nextKey = keyDraft.trim().replace(/\s+/g, '_');
    const error = nextKey === column.key ? '' : keyErrorOf(nextKey, takenKeys, copy);
    setKeyError(error);
    if (error || nextKey === column.key) {
      return;
    }
    onKeyCommit(nextKey);
  };

  const openDescription = () => {
    setFocusDescription(true);
    if (!expanded) {
      onToggle();
    }
  };

  const updateOptions = (values) => onChange({ options: [...new Set(values.map((value) => value.trim()).filter(Boolean))] });

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    setKeyDraft(column.key);
    setKeyError('');
  }, [column.key]);

  useEffect(() => {
    if (!expanded) {
      setFocusDescription(false);
    }
  }, [expanded]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Row id={blockAnchor(column.id)} $expanded={expanded}>
      <Summary>
        <NameButton type="button" onClick={onToggle} aria-expanded={expanded}>
          <strong>{name}</strong>
          <KeyText>{column.key}</KeyText>
        </NameButton>
        <TypeCell>
          <TypeChip>{typeLabel}</TypeChip>
          {column.required && <RequiredMark>{copy.required}</RequiredMark>}
        </TypeCell>
        {column.description ? (
          <Description data-description="" title={column.description}>
            {column.description}
          </Description>
        ) : (
          <Button
            data-description=""
            size="small"
            startIcon={<AddIcon sx={{ fontSize: 14 }} />}
            sx={ADD_DESCRIPTION_SX}
            onClick={openDescription}
          >
            {copy.addDescription}
          </Button>
        )}
        <IconButton
          size="small"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-label={format(expanded ? copy.hideDetails : copy.showDetails, { column: name })}
          title={format(expanded ? copy.hideDetails : copy.showDetails, { column: name })}
        >
          <ExpandIcon sx={{ ...EXPAND_SX, transform: expanded ? 'rotate(180deg)' : 'none' }} />
        </IconButton>
      </Summary>

      <Collapse in={expanded} unmountOnExit>
        <Details>
          <section className="row g-3">
            <div className="col-12">
              <TextField
                label={copy.columnKey}
                value={keyDraft}
                onChange={(event) => setKeyDraft(event.target.value)}
                onBlur={commitKey}
                onKeyDown={(event) => event.key === 'Enter' && commitKey()}
                error={Boolean(keyError)}
                helperText={keyError || copy.columnKeyHelper}
                size="small"
                fullWidth
                InputProps={{ sx: KEY_INPUT_SX }}
              />
            </div>
            <div className="col-md-6">
              <TextField
                select
                label={copy.type}
                value={column.type}
                onChange={(event) => onTypeChange(event.target.value)}
                size="small"
                fullWidth
              >
                {COLUMN_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {copy.types?.[type]}
                  </MenuItem>
                ))}
              </TextField>
            </div>
            <div className="col-md-6 d-flex align-items-center">
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={column.required}
                    onChange={(event) => onChange({ required: event.target.checked })}
                    sx={{ '&.Mui-checked': { color: '#3A2E4F' } }}
                  />
                }
                label={copy.required}
                slotProps={{ typography: { fontSize: '0.85rem' } }}
              />
            </div>
            {column.type === 'select' && (
              <div className="col-12">
                <Autocomplete
                  multiple
                  freeSolo
                  options={[]}
                  value={column.options}
                  onChange={(event, values) => updateOptions(values)}
                  renderTags={(values, getTagProps) =>
                    values.map((value, index) => <Chip size="small" label={value} {...getTagProps({ index })} key={value} />)
                  }
                  renderInput={(params) => (
                    <TextField {...params} size="small" label={copy.options} placeholder={copy.optionsPlaceholder} />
                  )}
                />
              </div>
            )}
            <div className="col-12">
              <TextField
                label={copy.description}
                placeholder={copy.descriptionPlaceholder}
                value={column.description}
                onChange={(event) => onChange({ description: event.target.value })}
                autoFocus={focusDescription}
                size="small"
                multiline
                minRows={2}
                fullWidth
              />
            </div>
          </section>
          <DatasetColumnProfile column={column} rows={rows} />
        </Details>
      </Collapse>
    </Row>
  );
}

export default DatasetColumnRow;
