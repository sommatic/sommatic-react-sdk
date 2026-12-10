import React, { useState } from 'react';
import { Button, IconButton, InputBase, Tooltip } from '@mui/material';
import { AddOutlined as AddIcon, DeleteOutlined as DeleteIcon } from '@mui/icons-material';

import { DragHandle, SortableList } from '../../../../shared/sortable/index.js';
import ManualStep from './ManualStep.component.jsx';
import { countLabel, newStep, replaceById, withoutId } from './manualEditor.helpers.js';
import {
  CompactText,
  HeaderRow,
  ICON_BUTTON_SX,
  Meta,
  ProcedureCard,
  StepHeader,
  TEXT_BUTTON_SX,
  TITLE_INPUT_SX,
} from './ManualEditor.styles.js';

// A procedure: a title and its numbered steps, each with who does it and what it should produce. Steps reorder by
// dragging their grip.
function ManualProcedure({
  procedure,
  directory,
  copy,
  sortableLabels,
  format,
  handleProps,
  compact,
  isOverlay,
  autoFocus,
  onChange,
  onDelete,
}) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [focusStepId, setFocusStepId] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const { steps } = procedure;
  const title = procedure.title.trim() || copy.untitledProcedure;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const changeSteps = (nextSteps) => onChange({ ...procedure, steps: nextSteps });

  const addStep = () => {
    const step = newStep();
    setFocusStepId(step.id);
    changeSteps([...steps, step]);
  };

  const renderStep = ({ item, index, handleProps: stepHandleProps, isDragging, isOverlay: stepIsOverlay }) => (
    <ManualStep
      step={item}
      number={index + 1}
      format={format}
      directory={directory}
      copy={copy}
      gripLabel={sortableLabels.grip}
      handleProps={stepHandleProps}
      compact={isDragging || stepIsOverlay}
      isOverlay={stepIsOverlay}
      autoFocus={item.id === focusStepId}
      onChange={(nextStep) => changeSteps(replaceById(steps, item.id, nextStep))}
      onDelete={() => changeSteps(withoutId(steps, item.id))}
    />
  );

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <ProcedureCard>
      <DragHandle label={sortableLabels.grip} handleProps={handleProps} alwaysVisible={isOverlay} />
      <div>
        <HeaderRow>
          {compact ? (
            <CompactText $grow $strong>
              {title}
            </CompactText>
          ) : (
            <InputBase
              value={procedure.title}
              onChange={(event) => onChange({ ...procedure, title: event.target.value })}
              placeholder={copy.procedureTitle}
              inputProps={{ 'aria-label': copy.procedureTitle }}
              autoFocus={autoFocus}
              sx={{ ...TITLE_INPUT_SX, fontSize: '0.875rem' }}
            />
          )}
          <Meta>{countLabel(format, copy.stepCount, steps.length)}</Meta>
          {!compact && (
            <Tooltip title={copy.removeProcedure} arrow>
              <IconButton
                size="small"
                onClick={onDelete}
                aria-label={copy.removeProcedure}
                sx={{ ...ICON_BUTTON_SX, color: '#FB7185' }}
              >
                <DeleteIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}
        </HeaderRow>
        {!compact && (
          <>
            {steps.length > 0 && (
              <StepHeader aria-hidden="true">
                <span />
                <span />
                <span>{copy.stepColumn}</span>
                <span>{copy.ownerColumn}</span>
                <span>{copy.expectedColumn}</span>
                <span />
              </StepHeader>
            )}
            <SortableList
              items={steps}
              nameOf={(step) => step?.text || copy.stepPlaceholder}
              onReorder={changeSteps}
              renderItem={renderStep}
              labels={sortableLabels}
            />
            <Button
              size="small"
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={addStep}
              sx={{ ...TEXT_BUTTON_SX, mt: 0.5 }}
            >
              {copy.addStep}
            </Button>
          </>
        )}
      </div>
    </ProcedureCard>
  );
}

export default ManualProcedure;
