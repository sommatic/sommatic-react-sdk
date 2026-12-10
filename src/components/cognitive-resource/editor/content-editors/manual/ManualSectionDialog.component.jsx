import React, { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, InputBase } from '@mui/material';
import { CloseOutlined as CloseIcon, WarningAmberOutlined as WarningIcon } from '@mui/icons-material';

import { DANGER_BUTTON_SX, MUTED_BUTTON_SX, PRIMARY_BUTTON_SX } from '../shared/DescriptionDialog.component.jsx';
import ManualSectionContent from './ManualSectionContent.component.jsx';
import { HeaderRow, Ordinal, SectionBody, TITLE_INPUT_SX } from './ManualEditor.styles.js';

/**
 * A whole section in a roomy editor: its title, prerequisites, description, procedures and callouts. It edits a draft;
 * Apply hands it to `onApply`, and closing with unsaved changes asks first, as the description editor does. Mount it
 * with a `key` per edit session.
 */
function ManualSectionDialog({ section, number, directory, copy, sortableLabels, format, onDeleteProcedure, onApply, onClose }) {
  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const [draft, setDraft] = useState(section);
  const [initialSnapshot] = useState(() => JSON.stringify(section));

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const isDirty = JSON.stringify(draft) !== initialSnapshot;
  const name = draft.title.trim() || copy.untitledSection;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const requestClose = () => {
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <>
      <Dialog open onClose={requestClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>
            {format(copy.editSection, { name })}
            {isDirty && (
              <span style={{ marginLeft: 8, fontSize: '0.75rem', color: '#B45309', fontWeight: 500 }}>{copy.unsaved}</span>
            )}
          </span>
          <IconButton size="small" onClick={requestClose} aria-label={copy.close}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <HeaderRow>
            <Ordinal>{number}</Ordinal>
            <InputBase
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              placeholder={copy.sectionTitle}
              inputProps={{ 'aria-label': copy.sectionTitle }}
              sx={TITLE_INPUT_SX}
            />
          </HeaderRow>
          <SectionBody $flush>
            <ManualSectionContent
              section={draft}
              idPrefix="manual-section-dialog"
              directory={directory}
              copy={copy}
              sortableLabels={sortableLabels}
              format={format}
              onChange={setDraft}
              onDeleteProcedure={onDeleteProcedure}
            />
          </SectionBody>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={requestClose} size="small" sx={MUTED_BUTTON_SX}>
            {copy.cancel}
          </Button>
          <Button onClick={() => onApply(draft)} variant="contained" size="small" disabled={!isDirty} sx={PRIMARY_BUTTON_SX}>
            {copy.apply}
          </Button>
        </DialogActions>
      </Dialog>

      {confirmDiscard && (
        <Dialog open onClose={() => setConfirmDiscard(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
            <WarningIcon sx={{ fontSize: 20, color: '#F59E0B' }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{copy.discardTitle}</span>
          </DialogTitle>
          <DialogContent>
            <p style={{ fontSize: '0.85rem', color: 'var(--sommatic-text-secondary, #4B5563)', margin: 0 }}>
              {copy.discardSectionBody}
            </p>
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

export default ManualSectionDialog;
