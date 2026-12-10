import React from 'react';
import styled from 'styled-components';
import { IconButton, InputBase } from '@mui/material';
import { AddOutlined as AddIcon, CloseOutlined as RemoveIcon } from '@mui/icons-material';

import { blockId } from '../../../cognitiveResource.utils.js';
import { DragHandle, SortableList } from '../../../../shared/sortable/index.js';
import { AddButton, Hint } from './policy.styles.js';

const ValueRow = styled.div.attrs({ className: 'd-flex align-items-center' })`
  gap: 6px;
  padding: 3px 0;
  background: var(--sommatic-bg-surface, #ffffff);

  &:hover [aria-roledescription='sortable'] {
    opacity: 1;
  }
`;

const inputSx = {
  flex: 1,
  fontSize: 13,
  px: 1,
  height: 30,
  borderRadius: '6px',
  border: '1px solid var(--sommatic-border-strong, #D1D5DB)',
  bgcolor: 'var(--sommatic-bg-surface, #ffffff)',
  '&.Mui-focused': { borderColor: '#3A2E4F', boxShadow: '0 0 0 3px #EFEBF5' },
};

/**
 * An editable list of the values a rule can take (its severities or its actions). Each entry is
 * `{ id, value, original }`: `original` is the value it had when the dialog opened, so a renamed value can be carried
 * over to the rules that use it.
 */
function PolicyValueListEditor({ values, onChange, label, copy, format, sortableLabels }) {
  const labels = copy.structure || {};

  const updateValue = (id, value) => onChange(values.map((entry) => (entry.id === id ? { ...entry, value } : entry)));

  const removeValue = (id) => onChange(values.filter((entry) => entry.id !== id));

  const addValue = () => onChange([...values, { id: blockId('v'), value: '', original: '' }]);

  return (
    <div className="d-flex flex-column pt-1 pb-2">
      <SortableList
        items={values}
        nameOf={(entry) => entry.value}
        onReorder={onChange}
        labels={sortableLabels}
        renderItem={({ item, index, handleProps, isOverlay }) => (
          <ValueRow>
            <DragHandle label={sortableLabels?.grip} handleProps={handleProps} alwaysVisible={isOverlay} />
            <InputBase
              value={item.value}
              autoFocus={!item.original && !item.value}
              inputProps={{ 'aria-label': format(labels.valueLabel, { index: index + 1 }) }}
              onChange={(event) => updateValue(item.id, event.target.value)}
              sx={inputSx}
            />
            <IconButton
              size="small"
              aria-label={format(labels.removeValue, { value: item.value || format(labels.valueLabel, { index: index + 1 }) })}
              disabled={values.length <= 1}
              onClick={() => removeValue(item.id)}
            >
              <RemoveIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </ValueRow>
        )}
      />
      <div className="d-flex align-items-center gap-2">
        <AddButton $inline onClick={addValue} aria-label={`${labels.addValue} · ${label}`}>
          <AddIcon sx={{ fontSize: 16 }} />
          {labels.addValue}
        </AddButton>
        {values.length <= 1 && <Hint>{labels.keepOneValue}</Hint>}
      </div>
    </div>
  );
}

export default PolicyValueListEditor;
