import React from 'react';
import { Tooltip } from '@mui/material';
import { InfoOutlined as InfoIcon } from '@mui/icons-material';

import { GroupLabel } from './ManualEditor.styles.js';

// The heading of a group inside a section, with how many it holds and an info icon that says what the group is for.
function ManualGroupLabel({ label, count, info }) {
  return (
    <GroupLabel>
      <span>
        {label} ({count})
      </span>
      <Tooltip title={info} arrow placement="top-start">
        <InfoIcon aria-label={info} aria-hidden={false} />
      </Tooltip>
    </GroupLabel>
  );
}

export default ManualGroupLabel;
