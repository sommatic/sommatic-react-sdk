import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { WarningAmberOutlined as WarningAmberOutlinedIcon } from '@mui/icons-material';

// Asks before deleting. `message` is a template whose `{name}` is shown in bold; `detail` adds a second line.
function ConfirmDeleteDialog({ title, message = '', name, detail, cancelLabel, confirmLabel, onCancel, onConfirm }) {
  const [before = '', after = ''] = message.split('{name}');

  return (
    <Dialog open onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
        <WarningAmberOutlinedIcon sx={{ fontSize: 20, color: '#F59E0B' }} />
        <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{title}</span>
      </DialogTitle>
      <DialogContent>
        <p style={{ fontSize: '0.85rem', color: 'var(--sommatic-text-secondary, #4B5563)', margin: 0 }}>
          {before}
          <strong>{name}</strong>
          {after}
        </p>
        {detail && (
          <p style={{ fontSize: '0.8rem', color: 'var(--sommatic-text-secondary, #4B5563)', margin: '8px 0 0' }}>{detail}</p>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onCancel} size="small" sx={{ textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' }}>
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          size="small"
          sx={{ textTransform: 'none', backgroundColor: '#9F1239', '&:hover': { backgroundColor: '#7F0F2E' } }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ConfirmDeleteDialog;
