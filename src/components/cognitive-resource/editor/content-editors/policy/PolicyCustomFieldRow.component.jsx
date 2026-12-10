import React, { useCallback } from 'react';
import styled from 'styled-components';
import { Autocomplete, Button, Chip, Collapse, IconButton, MenuItem, Switch, TextField } from '@mui/material';
import { DeleteOutlined as DeleteIcon, EditOutlined as EditIcon, ExpandLessOutlined as CollapseIcon } from '@mui/icons-material';

import { DragHandle } from '../../../../shared/sortable/index.js';
import { FIELD_TYPES } from '../models/policy.model.js';
import { BRAND_TINT, brandSwitchSx } from './policy.styles.js';

const Line = styled.div.attrs({ className: 'd-flex align-items-center' })`
  gap: 10px;
  min-height: 44px;
  padding: 0 4px;
  font-size: 13px;
  border-radius: 8px;
  background: ${(props) => (props.$open ? BRAND_TINT : 'var(--sommatic-bg-surface, #ffffff)')};

  &:hover [aria-roledescription='sortable'] {
    opacity: 1;
  }
`;

const FieldName = styled.button.attrs({ type: 'button' })`
  flex: 0 0 160px;
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  color: var(--sommatic-text-primary, #1f2937);
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
`;

const FieldType = styled.span`
  flex: 1;
  min-width: 0;
  color: var(--sommatic-text-secondary, #4b5563);
`;

const Editor = styled.div.attrs({ className: 'd-flex flex-column' })`
  gap: 12px;
  margin: 0 0 8px;
  padding: 12px 12px 12px 30px;
  border-radius: 0 0 8px 8px;
  background: ${BRAND_TINT};
`;

const fieldSx = { bgcolor: 'var(--sommatic-bg-surface, #ffffff)' };

// One custom field in the structure dialog: a line (grip, name, type, AI visibility) whose settings open inline below.
function PolicyCustomFieldRow({
  field,
  open,
  compact,
  handleProps,
  isOverlay,
  copy,
  format,
  gripLabel,
  onToggle,
  onChange,
  onDelete,
}) {
  const labels = copy.structure || {};
  const typeSummary =
    field.type === 'select' ? format(labels.optionsCount, { count: field.options.length }) : copy.fieldTypes?.[field.type];
  const expanded = open && !compact;
  const name = field.label || labels.newField;
  // Focus without scrolling: `autoFocus` scrolls the opening collapse to reach the field, which cuts off its top.
  const focusOnMount = useCallback((node) => node?.focus({ preventScroll: true }), []);

  return (
    <div>
      <Line $open={expanded}>
        <DragHandle label={gripLabel} handleProps={handleProps} alwaysVisible={isOverlay} />
        <FieldName aria-expanded={expanded} onClick={onToggle}>
          {name}
        </FieldName>
        <FieldType>{typeSummary}</FieldType>
        <Switch
          size="small"
          checked={field.ai_visible}
          onChange={(event) => onChange({ ...field, ai_visible: event.target.checked })}
          inputProps={{ 'aria-label': format(labels.aiVisibleOf, { field: name }) }}
          sx={brandSwitchSx}
        />
        <IconButton size="small" aria-label={expanded ? copy.close : labels.editField} onClick={onToggle}>
          {expanded ? <CollapseIcon sx={{ fontSize: 18 }} /> : <EditIcon sx={{ fontSize: 18 }} />}
        </IconButton>
      </Line>
      {!compact && (
        <Collapse in={expanded} unmountOnExit>
          <Editor>
            <div className="row g-2">
              <div className="col-sm-7">
                <TextField
                  inputRef={focusOnMount}
                  size="small"
                  fullWidth
                  label={labels.fieldLabel}
                  value={field.label}
                  onChange={(event) => onChange({ ...field, label: event.target.value })}
                  sx={fieldSx}
                />
              </div>
              <div className="col-sm-5">
                <TextField
                  select
                  size="small"
                  fullWidth
                  label={labels.fieldType}
                  value={field.type}
                  onChange={(event) => onChange({ ...field, type: event.target.value })}
                  sx={fieldSx}
                >
                  {FIELD_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {copy.fieldTypes?.[type]}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
            </div>
            {field.type === 'select' && (
              <Autocomplete
                multiple
                freeSolo
                autoSelect
                options={[]}
                value={field.options}
                onChange={(event, next) =>
                  onChange({ ...field, options: [...new Set(next.map((option) => String(option).trim()).filter(Boolean))] })
                }
                renderTags={(entries, getTagProps) =>
                  entries.map((entry, index) => {
                    const { key, ...tagProps } = getTagProps({ index });
                    return <Chip key={key} size="small" label={entry} {...tagProps} />;
                  })
                }
                renderInput={(params) => (
                  <TextField {...params} size="small" label={labels.options} helperText={labels.optionsHint} sx={fieldSx} />
                )}
              />
            )}
            <div className="d-flex justify-content-end">
              <Button
                size="small"
                startIcon={<DeleteIcon sx={{ fontSize: 16 }} />}
                onClick={onDelete}
                sx={{ textTransform: 'none', color: '#B91C1C', flexShrink: 0 }}
              >
                {labels.deleteField}
              </Button>
            </div>
          </Editor>
        </Collapse>
      )}
    </div>
  );
}

export default PolicyCustomFieldRow;
