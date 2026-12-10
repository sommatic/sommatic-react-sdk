import React, { useState } from 'react';
import { Collapse, Divider, IconButton, InputBase, Tooltip } from '@mui/material';
import {
  DeleteOutlined as DeleteIcon,
  NotesOutlined as NotesIcon,
  OpenInFullOutlined as OpenInFullIcon,
} from '@mui/icons-material';

import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { DragHandle } from '../../../../shared/sortable/index.js';
import DescriptionDialog from '../shared/DescriptionDialog.component.jsx';
import DescriptionEditor from '../shared/DescriptionEditor.component.jsx';
import {
  CompactText,
  FieldLabelRow,
  HeaderRow,
  ICON_BUTTON_SX,
  SectionBody,
  SectionCard,
  TITLE_INPUT_SX,
} from './ManualEditor.styles.js';

/**
 * One question, built like a manual section: a line with the question, the notes button that opens its answer inline,
 * the larger editor for the answer and delete.
 */
function ManualFaqItem({
  item,
  open,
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
}) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [answerRevision, setAnswerRevision] = useState(0);
  const [answerSession, setAnswerSession] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const question = item.question.trim() || copy.untitledQuestion;
  const isOpen = open && !compact;
  const hasAnswer = Boolean(item.answer.trim());
  const toggleLabel = format(isOpen ? copy.closeQuestion : copy.openQuestion, { name: question });
  const dialogCopy = { ...copy, editDescription: copy.editAnswer, discardBody: copy.discardAnswerBody };

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const openAnswerEditor = () => setAnswerSession((session) => (session || 0) + 1);

  const applyAnswer = (answer) => {
    onChange({ ...item, answer });
    setAnswerRevision((revision) => revision + 1);
    setAnswerSession(null);
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <SectionCard id={blockAnchor(item.id)} $open={isOpen}>
      <DragHandle label={sortableLabels.grip} handleProps={handleProps} alwaysVisible={isOverlay} />
      <div>
        <HeaderRow>
          {compact ? (
            <CompactText $grow $strong>
              {question}
            </CompactText>
          ) : (
            <InputBase
              value={item.question}
              onChange={(event) => onChange({ ...item, question: event.target.value })}
              placeholder={copy.questionPlaceholder}
              inputProps={{ 'aria-label': copy.questionPlaceholder }}
              autoFocus={autoFocus}
              sx={{ ...TITLE_INPUT_SX, fontSize: '0.875rem' }}
            />
          )}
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
                    color: hasAnswer ? '#3A2E4F' : 'var(--sommatic-text-disabled, #C4C9D1)',
                    backgroundColor: isOpen ? 'rgba(58, 46, 79, 0.08)' : 'transparent',
                  }}
                >
                  <NotesIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title={copy.expandAnswer} arrow>
                <IconButton size="small" onClick={openAnswerEditor} aria-label={copy.expandAnswer} sx={ICON_BUTTON_SX}>
                  <OpenInFullIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
              <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />
              <Tooltip title={copy.removeQuestion} arrow>
                <IconButton
                  size="small"
                  onClick={onDelete}
                  aria-label={copy.removeQuestion}
                  sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}
                >
                  <DeleteIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </>
          )}
        </HeaderRow>
        {!compact && (
          <Collapse in={isOpen} timeout={200} unmountOnExit>
            <SectionBody>
              <div>
                <FieldLabelRow>
                  <span>{copy.answerPlaceholder}</span>
                </FieldLabelRow>
                <DescriptionEditor
                  key={`${item.id}-${answerRevision}`}
                  id={`manual-faq-answer-${item.id}`}
                  value={item.answer}
                  onChange={(answer) => onChange({ ...item, answer })}
                />
              </div>
            </SectionBody>
          </Collapse>
        )}
      </div>
      {answerSession && (
        <DescriptionDialog
          key={`${item.id}-${answerSession}`}
          editorId={`manual-faq-answer-dialog-${item.id}`}
          name={question}
          initialValue={item.answer}
          copy={dialogCopy}
          format={format}
          onApply={applyAnswer}
          onClose={() => setAnswerSession(null)}
        />
      )}
    </SectionCard>
  );
}

export default ManualFaqItem;
