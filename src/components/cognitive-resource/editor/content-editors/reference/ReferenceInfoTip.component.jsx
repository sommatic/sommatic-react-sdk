import React from 'react';
import { Tooltip } from '@mui/material';
import { InfoOutlined as InfoIcon } from '@mui/icons-material';

// The info icon next to a field or section name: hovering it says what the field is for and how to fill it.
function ReferenceInfoTip({ info }) {
  return (
    <Tooltip title={info} arrow placement="top-start">
      <InfoIcon
        aria-label={info}
        aria-hidden={false}
        sx={{ fontSize: 14, color: 'var(--sommatic-text-tertiary, #9ca3af)', cursor: 'help' }}
      />
    </Tooltip>
  );
}

export default ReferenceInfoTip;
