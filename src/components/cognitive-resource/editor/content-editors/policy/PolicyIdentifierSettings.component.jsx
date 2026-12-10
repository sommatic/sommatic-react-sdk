import React from 'react';
import { TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';

import { IDENTIFIER_MODES, ruleTagOf } from '../models/policy.model.js';
import { Hint, segmentedSx } from './policy.styles.js';

// How rules are tagged: no tag, their position, or their position after a prefix such as «G-».
function PolicyIdentifierSettings({ identifier, onChange, copy, format }) {
  const labels = copy.identifier || {};
  const preview =
    identifier.mode === 'none'
      ? labels.hidden
      : format(labels.preview, { first: ruleTagOf(identifier, 1), second: ruleTagOf(identifier, 2) });

  return (
    <div className="d-flex align-items-center flex-wrap gap-2">
      <ToggleButtonGroup
        exclusive
        size="small"
        aria-label={labels.title}
        value={identifier.mode}
        onChange={(event, mode) => mode && onChange({ ...identifier, mode })}
        sx={segmentedSx}
      >
        {IDENTIFIER_MODES.map((mode) => (
          <ToggleButton key={mode} value={mode}>
            {labels.modes?.[mode]}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {identifier.mode === 'prefix' && (
        <TextField
          size="small"
          label={labels.prefix}
          value={identifier.prefix}
          onChange={(event) => onChange({ ...identifier, prefix: event.target.value })}
          inputProps={{ maxLength: 8 }}
          sx={{ width: 96, '& input': { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }}
        />
      )}
      <Hint>{preview}</Hint>
    </div>
  );
}

export default PolicyIdentifierSettings;
