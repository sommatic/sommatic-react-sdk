import React, { useState } from 'react';
import { Collapse, Divider, IconButton, InputBase, Tooltip } from '@mui/material';
import {
  DeleteOutlined as DeleteIcon,
  NotesOutlined as NotesIcon,
  OpenInFullOutlined as OpenInFullIcon,
} from '@mui/icons-material';

import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { DragHandle } from '../../../../shared/sortable/index.js';
import { isEmptySection } from '../models/manual.model.js';
import DescriptionDialog from '../shared/DescriptionDialog.component.jsx';
import ManualSectionContent from './ManualSectionContent.component.jsx';
import ManualSectionDialog from './ManualSectionDialog.component.jsx';
import { countLabel } from './manualEditor.helpers.js';
import {
  CompactText,
  HeaderRow,
  ICON_BUTTON_SX,
  Meta,
  Ordinal,
  SectionBody,
  SectionCard,
  TITLE_INPUT_SX,
  WarningMeta,
} from './ManualEditor.styles.js';

/**
 * One section of a chapter, built like a list item: a line with its number and title, and the notes button that opens
 * what it holds inline under it. Its header also opens the whole section in a larger editor and deletes it.
 */
function ManualSection({
  section,
  number,
  open,
  directory,
  copy,
  sortableLabels,
  format,
  handleProps,
  compact,
  isOverlay,
  autoFocus,
  onToggle,
  onChange,
  onDelete,
  onDeleteProcedure,
}) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [contentRevision, setContentRevision] = useState(0);
  const [descriptionSession, setDescriptionSession] = useState(null);
  const [sectionSession, setSectionSession] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const title = section.title.trim() || copy.untitledSection;
  const isEmpty = isEmptySection(section);
  const isOpen = open && !compact;
  const toggleLabel = format(isOpen ? copy.closeSection : copy.openSection, { name: title });
  const summary = [
    section.procedures.length && countLabel(format, copy.procedureCount, section.procedures.length),
    section.callouts.length && countLabel(format, copy.calloutCount, section.callouts.length),
  ]
    .filter(Boolean)
    .join(', ');
  const descriptionCopy = { ...copy, editDescription: copy.editBody };

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  // The inline editors own their text while open, so they mount again after a larger editor applies its changes.
  const applyFromDialog = (next) => {
    onChange(next);
    setContentRevision((revision) => revision + 1);
    setDescriptionSession(null);
    setSectionSession(null);
  };

  const renderMeta = () => {
    if (isOpen) {
      return null;
    }
    if (isEmpty) {
      return <WarningMeta>{copy.emptySection}</WarningMeta>;
    }
    return summary ? <Meta>{summary}</Meta> : null;
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <SectionCard id={blockAnchor(section.id)} $open={isOpen}>
      <DragHandle label={sortableLabels.grip} handleProps={handleProps} alwaysVisible={isOverlay} />
      <div>
        <HeaderRow>
          <Ordinal className="ps-1">{number}</Ordinal>
          {compact ? (
            <CompactText $grow $strong>
              {title}
            </CompactText>
          ) : (
            <InputBase
              value={section.title}
              onChange={(event) => onChange({ ...section, title: event.target.value })}
              placeholder={copy.sectionTitle}
              inputProps={{ 'aria-label': copy.sectionTitle }}
              autoFocus={autoFocus}
              sx={{ ...TITLE_INPUT_SX, fontSize: '0.875rem' }}
            />
          )}
          {renderMeta()}
          {!compact && (
            <>
              <Tooltip title={toggleLabel} arrow>
                <IconButton
                  size="small"
                  onClick={onToggle}
                  aria-label={toggleLabel}
                  aria-expanded={isOpen}
                  sx={{
                    ...ICON_BUTTON_SX,
                    color: isEmpty ? 'var(--sommatic-text-disabled, #C4C9D1)' : '#3A2E4F',
                    backgroundColor: isOpen ? 'rgba(58, 46, 79, 0.08)' : 'transparent',
                  }}
                >
                  <NotesIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title={copy.expandSection} arrow>
                <IconButton
                  size="small"
                  onClick={() => setSectionSession((session) => (session || 0) + 1)}
                  aria-label={copy.expandSection}
                  sx={ICON_BUTTON_SX}
                >
                  <OpenInFullIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
              <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />
              <Tooltip title={copy.removeSection} arrow>
                <IconButton
                  size="small"
                  onClick={onDelete}
                  aria-label={copy.removeSection}
                  sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}
                >
                  <DeleteIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </>
          )}
        </HeaderRow>
        {!compact && (
          <Collapse in={open} timeout={200} unmountOnExit>
            <SectionBody>
              <ManualSectionContent
                key={`${section.id}-${contentRevision}`}
                section={section}
                idPrefix="manual-section"
                directory={directory}
                copy={copy}
                sortableLabels={sortableLabels}
                format={format}
                onChange={onChange}
                onOpenDescription={() => setDescriptionSession((session) => (session || 0) + 1)}
                onDeleteProcedure={onDeleteProcedure}
              />
            </SectionBody>
          </Collapse>
        )}
      </div>
      {descriptionSession && (
        <DescriptionDialog
          key={`${section.id}-${descriptionSession}`}
          editorId={`manual-section-body-dialog-${section.id}`}
          name={title}
          initialValue={section.body}
          copy={descriptionCopy}
          format={format}
          onApply={(body) => applyFromDialog({ ...section, body })}
          onClose={() => setDescriptionSession(null)}
        />
      )}
      {sectionSession && (
        <ManualSectionDialog
          key={`${section.id}-${sectionSession}`}
          section={section}
          number={number}
          directory={directory}
          copy={copy}
          sortableLabels={sortableLabels}
          format={format}
          onDeleteProcedure={onDeleteProcedure}
          onApply={applyFromDialog}
          onClose={() => setSectionSession(null)}
        />
      )}
    </SectionCard>
  );
}

export default ManualSection;
