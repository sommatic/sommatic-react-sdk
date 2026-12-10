import React from 'react';
import { InputBase, Tooltip } from '@mui/material';
import {
  DeleteOutlineOutlined as DeleteIcon,
  ErrorOutlineOutlined as ImportantIcon,
  InfoOutlined as NoteIcon,
  WarningAmberOutlined as CautionIcon,
} from '@mui/icons-material';

import { DragHandle } from '../../../../shared/sortable/index.js';
import { CALLOUT_KINDS } from '../models/manual.model.js';
import ManualItemMenu from './ManualItemMenu.component.jsx';
import { CalloutBox, CalloutLead, CompactText, PLAIN_INPUT_SX } from './ManualEditor.styles.js';

const KIND_ICONS = { note: NoteIcon, caution: CautionIcon, important: ImportantIcon };

// A note, caution or important callout of a section, tinted by its kind. Its icon explains the kind on hover; its ⋮
// switches the kind or deletes it.
function ManualCallout({ callout, copy, format, gripLabel, handleProps, compact, isOverlay, autoFocus, onChange, onDelete }) {
  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const Icon = KIND_ICONS[callout.kind];
  const kindLabel = copy.calloutKinds[callout.kind];
  const menuItems = [
    { subheader: copy.calloutKind },
    ...CALLOUT_KINDS.map((kind) => ({
      key: kind,
      label: copy.calloutKinds[kind],
      icon: KIND_ICONS[kind],
      selected: kind === callout.kind,
      onClick: () => onChange({ ...callout, kind }),
    })),
    { divider: true },
    { key: 'delete', label: copy.removeCallout, icon: DeleteIcon, danger: true, onClick: onDelete },
  ];

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <CalloutBox $kind={callout.kind}>
      <DragHandle label={gripLabel} handleProps={handleProps} alwaysVisible={isOverlay} />
      <Tooltip title={copy.calloutKindHints?.[callout.kind] || kindLabel} arrow placement="top-start">
        <Icon aria-label={copy.calloutKindHints?.[callout.kind] || kindLabel} aria-hidden={false} sx={{ fontSize: 18 }} />
      </Tooltip>
      {compact ? (
        <CompactText $inherit>
          <strong>{kindLabel}.</strong> {callout.text}
        </CompactText>
      ) : (
        <div className="d-flex align-items-start gap-1">
          <CalloutLead>{kindLabel}.</CalloutLead>
          <InputBase
            multiline
            value={callout.text}
            onChange={(event) => onChange({ ...callout, text: event.target.value })}
            placeholder={copy.calloutPlaceholder}
            inputProps={{ 'aria-label': kindLabel }}
            autoFocus={autoFocus}
            sx={{ ...PLAIN_INPUT_SX, color: 'inherit', fontSize: 'inherit', lineHeight: 'inherit', padding: 0 }}
          />
        </div>
      )}
      {compact ? <span /> : <ManualItemMenu label={format(copy.options, { name: kindLabel })} items={menuItems} />}
    </CalloutBox>
  );
}

export default ManualCallout;
