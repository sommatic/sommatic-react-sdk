import React, { useEffect, useState } from 'react';
import { Button } from '@mui/material';

import PolicyDialog from './PolicyDialog.component.jsx';
import PolicyIdentifierSettings from './PolicyIdentifierSettings.component.jsx';
import { primaryButtonSx, secondaryButtonSx } from './policy.styles.js';

// The rule identifier on its own, opened from the settings menu. Changes apply on Save.
function PolicyIdentifierDialog({ open, identifier, copy, format, onClose, onSave }) {
  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const [draft, setDraft] = useState(identifier);

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    if (open) {
      setDraft(identifier);
    }
  }, [open]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <PolicyDialog
      open={open}
      onClose={onClose}
      title={copy.identifier?.title}
      subtitle={copy.identifier?.subtitle}
      closeLabel={copy.close}
      width={520}
      footer={
        <span className="d-flex gap-2 ms-auto">
          <Button variant="outlined" sx={secondaryButtonSx} onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button variant="contained" sx={primaryButtonSx} onClick={() => onSave({ ...draft, prefix: draft.prefix.trim() })}>
            {copy.save}
          </Button>
        </span>
      }
    >
      <PolicyIdentifierSettings identifier={draft} onChange={setDraft} copy={copy} format={format} />
    </PolicyDialog>
  );
}

export default PolicyIdentifierDialog;
