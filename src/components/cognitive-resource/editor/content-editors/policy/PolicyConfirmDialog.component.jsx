import React, { useRef } from 'react';
import { Button } from '@mui/material';

import PolicyDialog from './PolicyDialog.component.jsx';
import { Hint, secondaryButtonSx } from './policy.styles.js';

const dangerButtonSx = {
  height: 30,
  textTransform: 'none',
  fontWeight: 500,
  borderRadius: '8px',
  boxShadow: 'none',
  bgcolor: '#B91C1C',
  '&:hover': { bgcolor: '#991B1B', boxShadow: 'none' },
};

// Asks before something is removed. `request` is `{ title, body }` or `null` when closed.
function PolicyConfirmDialog({ request, copy, onCancel, onConfirm }) {
  // The last request stays on screen while the dialog fades out.
  const shown = useRef(request);
  if (request) {
    shown.current = request;
  }

  return (
    <PolicyDialog
      open={Boolean(request)}
      onClose={onCancel}
      title={shown.current?.title || ''}
      closeLabel={copy.close}
      width={420}
      footer={
        <span className="d-flex gap-2 ms-auto">
          <Button variant="outlined" sx={secondaryButtonSx} onClick={onCancel}>
            {copy.cancel}
          </Button>
          <Button variant="contained" sx={dangerButtonSx} onClick={onConfirm}>
            {copy.delete}
          </Button>
        </span>
      }
    >
      <Hint>{shown.current?.body}</Hint>
    </PolicyDialog>
  );
}

export default PolicyConfirmDialog;
