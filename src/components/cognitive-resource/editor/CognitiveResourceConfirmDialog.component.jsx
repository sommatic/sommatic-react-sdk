import React, { useEffect, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { WarningAmberOutlined as WarningAmberOutlinedIcon } from '@mui/icons-material';

const TEXT_SX = { fontSize: '0.85rem', color: 'var(--sommatic-text-secondary, #4B5563)', margin: 0 };

// A warning shown before an action that changes what other people or the runtime see. Same layout as the delete dialogs.
function CognitiveResourceConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  noteLabel,
  notePlaceholder,
  onConfirm,
  onClose,
}) {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      setNote('');
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
        <WarningAmberOutlinedIcon sx={{ fontSize: 20, color: '#F59E0B' }} />
        <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{title}</span>
      </DialogTitle>
      <DialogContent>
        <p style={TEXT_SX}>{message}</p>
        {noteLabel && (
          <TextField
            fullWidth
            size="small"
            multiline
            minRows={2}
            label={noteLabel}
            placeholder={notePlaceholder}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            sx={{ mt: 2, '& .MuiInputBase-input, & .MuiInputLabel-root': { fontSize: '0.85rem' } }}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} size="small" sx={{ textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' }}>
          {cancelLabel}
        </Button>
        <Button
          onClick={() => onConfirm(note.trim())}
          variant="contained"
          size="small"
          sx={{ textTransform: 'none', backgroundColor: '#3A2E4F', '&:hover': { backgroundColor: '#2D243E' } }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default CognitiveResourceConfirmDialog;
