import React, { useState } from 'react';
import { Collapse, MenuItem, TextField } from '@mui/material';
import { ChevronRightOutlined as ChevronIcon } from '@mui/icons-material';

import PolicyFieldInput from './PolicyFieldInput.component.jsx';
import { isTestableDetection } from './policy.evaluation.js';
import { DetailsSummary, DetailsToggle } from './policy.styles.js';

const fieldSx = { bgcolor: 'var(--sommatic-bg-surface, #ffffff)' };

// Detection offers keywords, a regular expression or, left empty, the AI. Older "Classifier" or "LLM judge" values
// read as the AI too.
const detectionFieldOf = (field) => ({ ...field, options: (field.options || []).filter(isTestableDetection) });
const detectionValueOf = (value) => (isTestableDetection(value) ? value : '');

// A value a rule already has stays selectable even when the structure no longer lists it.
const optionsWith = (values, current) => (current && !values.includes(current) ? [...values, current] : values);

/**
 * The fields of a rule or an exception, written straight through `onChange`: under its row they edit the policy live,
 * in the larger editor they edit a draft. Without `structure` it edits an exception (statement only). `withName` adds
 * the name, which the row otherwise edits on its own line.
 */
function PolicyRuleForm({ draft, onChange, structure, fieldLabels, copy, withName = false }) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [detailsOpen, setDetailsOpen] = useState(false);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const customFields = structure?.fields || [];

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const setProperty = (key, value) => onChange({ ...draft, [key]: value });

  const setFieldValue = (fieldKey, value) => onChange({ ...draft, values: { ...draft.values, [fieldKey]: value } });

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <div className="d-flex flex-column gap-3">
      {withName && (
        <TextField
          autoFocus
          size="small"
          fullWidth
          label={fieldLabels.name}
          value={draft.name}
          onChange={(event) => setProperty('name', event.target.value)}
          sx={fieldSx}
        />
      )}
      <TextField
        size="small"
        fullWidth
        multiline
        minRows={3}
        label={fieldLabels.statement}
        value={draft.statement}
        onChange={(event) => setProperty('statement', event.target.value)}
        sx={fieldSx}
      />

      {structure && (
        <div className="row g-3">
          <div className="col-sm-6">
            <TextField
              select
              size="small"
              fullWidth
              label={fieldLabels.severity}
              value={draft.severity}
              onChange={(event) => setProperty('severity', event.target.value)}
              sx={fieldSx}
            >
              {optionsWith(structure.severity_values, draft.severity).map((value) => (
                <MenuItem key={value} value={value}>
                  {value}
                </MenuItem>
              ))}
            </TextField>
          </div>
          <div className="col-sm-6">
            <TextField
              select
              size="small"
              fullWidth
              label={fieldLabels.action}
              value={draft.action}
              onChange={(event) => setProperty('action', event.target.value)}
              sx={fieldSx}
            >
              {optionsWith(structure.action_values, draft.action).map((value) => (
                <MenuItem key={value} value={value}>
                  {value}
                </MenuItem>
              ))}
            </TextField>
          </div>
        </div>
      )}

      {customFields.length > 0 && (
        <div>
          <DetailsToggle aria-expanded={detailsOpen} onClick={() => setDetailsOpen(!detailsOpen)}>
            <ChevronIcon
              sx={{ fontSize: 18, transition: 'transform 160ms ease', transform: detailsOpen ? 'rotate(90deg)' : 'none' }}
            />
            {copy.moreDetails}
            <DetailsSummary>{customFields.map((field) => field.label).join(', ')}</DetailsSummary>
          </DetailsToggle>
          <Collapse in={detailsOpen} unmountOnExit>
            <div className="d-flex flex-column gap-3 pt-2">
              {customFields.map((field) => (
                <PolicyFieldInput
                  key={field.id}
                  field={field.key === 'detection' ? detectionFieldOf(field) : field}
                  value={field.key === 'detection' ? detectionValueOf(draft.values?.[field.key]) : draft.values?.[field.key]}
                  onChange={(value) => setFieldValue(field.key, value)}
                  copy={copy}
                  emptyLabel={field.key === 'detection' ? copy.detectionByAi : undefined}
                  helperText={field.key === 'detection' ? copy.detectionHint : undefined}
                />
              ))}
            </div>
          </Collapse>
        </div>
      )}
    </div>
  );
}

export default PolicyRuleForm;
