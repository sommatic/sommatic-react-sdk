import React from 'react';
import { Button } from '@mui/material';

import PolicyDialog from './PolicyDialog.component.jsx';
import PolicyRuleForm from './PolicyRuleForm.component.jsx';
import { primaryButtonSx, secondaryButtonSx } from './policy.styles.js';

// A rule or an exception in a larger editor. It edits a draft: nothing reaches the policy until Apply.
function PolicyRuleDialog({ session, structure, fieldLabels, copy, onChange, onClose, onApply }) {
  if (!session) {
    return null;
  }

  return (
    <PolicyDialog
      open
      onClose={onClose}
      title={session.title}
      closeLabel={copy.close}
      footer={
        <div className="d-flex justify-content-end gap-2 w-100">
          <Button variant="outlined" sx={secondaryButtonSx} onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button variant="contained" sx={primaryButtonSx} onClick={onApply}>
            {copy.apply}
          </Button>
        </div>
      }
    >
      <PolicyRuleForm
        draft={session.draft}
        onChange={onChange}
        structure={structure}
        fieldLabels={fieldLabels}
        copy={copy}
        withName
      />
    </PolicyDialog>
  );
}

export default PolicyRuleDialog;
