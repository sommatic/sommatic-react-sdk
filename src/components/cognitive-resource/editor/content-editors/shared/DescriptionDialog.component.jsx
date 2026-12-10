import React, { useState } from 'react';
import { TextEditor } from '@link-loom/react-sdk';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { CloseOutlined as CloseOutlinedIcon } from '@mui/icons-material';
import { WarningAmberOutlined as WarningAmberOutlinedIcon } from '@mui/icons-material';

import { encodedHtmlOf } from './description.markdown.js';

const FULL_TOOLBAR = [
  'undo',
  'heading',
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'blockquote',
  'codeBlock',
  'list',
  'align',
  'superscript',
  'subscript',
];

export const MUTED_BUTTON_SX = { textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' };
export const PRIMARY_BUTTON_SX = { textTransform: 'none', backgroundColor: '#3A2E4F', '&:hover': { backgroundColor: '#2D243E' } };
export const DANGER_BUTTON_SX = { textTransform: 'none', backgroundColor: '#9F1239', '&:hover': { backgroundColor: '#7F0F2E' } };

/**
 * A long description in a roomy editor. Closing with unsaved changes (Escape, a click outside, Cancel or the close
 * button) asks first, so a misclick never loses work. Mount it with a `key` per edit session: it opens from
 * `initialValue` and `onApply(value)` receives the edited markdown. `copy` carries `editDescription`, `unsaved`, `apply`,
 * `cancel`, `close`, `discardTitle`, `discardBody`, `keepEditing` and `discard`.
 */
function DescriptionDialog({ editorId, name, initialValue = '', copy = {}, format, onApply, onClose }) {
  const [value, setValue] = useState(initialValue);
  const [initialHtml] = useState(() => encodedHtmlOf(initialValue));
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const isDirty = value !== initialValue;

  const requestClose = () => {
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };

  return (
    <>
      <Dialog open onClose={requestClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>
            {format(copy.editDescription, { name })}
            {isDirty && (
              <span style={{ marginLeft: 8, fontSize: '0.75rem', color: '#B45309', fontWeight: 500 }}>{copy.unsaved}</span>
            )}
          </span>
          <IconButton size="small" onClick={requestClose} aria-label={copy.close}>
            <CloseOutlinedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <TextEditor
            id={editorId}
            modelraw={initialHtml}
            outputFormat="markdown"
            syncMode="uncontrolled"
            focusPosition="start"
            onModelChange={({ model }) => setValue(decodeURIComponent(model))}
            autoFocus={true}
            minRows={10}
            maxRows={22}
            toolbarOptions={FULL_TOOLBAR}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={requestClose} size="small" sx={MUTED_BUTTON_SX}>
            {copy.cancel}
          </Button>
          <Button onClick={() => onApply(value)} variant="contained" size="small" disabled={!isDirty} sx={PRIMARY_BUTTON_SX}>
            {copy.apply}
          </Button>
        </DialogActions>
      </Dialog>

      {confirmDiscard && (
        <Dialog open onClose={() => setConfirmDiscard(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
            <WarningAmberOutlinedIcon sx={{ fontSize: 20, color: '#F59E0B' }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{copy.discardTitle}</span>
          </DialogTitle>
          <DialogContent>
            <p style={{ fontSize: '0.85rem', color: 'var(--sommatic-text-secondary, #4B5563)', margin: 0 }}>{copy.discardBody}</p>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 1.5 }}>
            <Button onClick={() => setConfirmDiscard(false)} size="small" sx={MUTED_BUTTON_SX}>
              {copy.keepEditing}
            </Button>
            <Button onClick={onClose} variant="contained" size="small" sx={DANGER_BUTTON_SX}>
              {copy.discard}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}

export default DescriptionDialog;
