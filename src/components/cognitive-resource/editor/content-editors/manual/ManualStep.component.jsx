import React from 'react';
import { IconButton, InputBase } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { PersonField } from '@link-loom/react-sdk';
import { DeleteOutlineOutlined as DeleteIcon } from '@mui/icons-material';

import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';
import { DragHandle } from '../../../../shared/sortable/index.js';
import { BOXED_INPUT_SX, CompactText, ICON_BUTTON_SX, PERSON_FIELD_SX, StepNumber, StepRow } from './ManualEditor.styles.js';

// One numbered step of a procedure: what to do, who does it (a person of the organization, picked from the directory
// the host injects) and what it should produce. The step keeps the person's name, so the manual reads the same to
// someone who cannot look people up, and their identity. An older step whose responsible was typed still shows it.
// The person picker opens its list as wide as the field, which in the step's column cuts the names. PersonField does
// not take popper props, so the theme around it gives every autocomplete list inside a readable minimum width.
const PERSON_MENU_MIN_WIDTH = 260;
const withReadablePersonMenu = (outerTheme) => ({
  ...outerTheme,
  components: {
    ...outerTheme.components,
    MuiAutocomplete: {
      ...outerTheme.components?.MuiAutocomplete,
      defaultProps: {
        ...outerTheme.components?.MuiAutocomplete?.defaultProps,
        slotProps: { popper: { placement: 'bottom-start', sx: { minWidth: PERSON_MENU_MIN_WIDTH } } },
      },
    },
  },
});

function ManualStep({
  step,
  number,
  format,
  directory = {},
  copy,
  gripLabel,
  handleProps,
  compact,
  isOverlay,
  autoFocus,
  onChange,
  onDelete,
}) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { locale } = useSommaticLabels();

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const ownerValue = step.owner_identity || step.owner || null;
  const ownerSnapshot = step.owner ? { identity: ownerValue, display_name: step.owner } : null;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const change = (field, value) => onChange({ ...step, [field]: value });

  // A cleared field leaves an empty identity, which the model drops when it reads the content again.
  const changeOwner = (identity, person) =>
    onChange({ ...step, owner: identity ? person?.display_name || '' : '', owner_identity: identity || '' });

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  if (compact) {
    return (
      <StepRow $compact>
        <DragHandle label={gripLabel} handleProps={handleProps} alwaysVisible={isOverlay} />
        <StepNumber>{number}</StepNumber>
        <CompactText>{step.text || copy.stepPlaceholder}</CompactText>
      </StepRow>
    );
  }

  return (
    <StepRow>
      <DragHandle label={gripLabel} handleProps={handleProps} />
      <StepNumber>{number}</StepNumber>
      <InputBase
        value={step.text}
        onChange={(event) => change('text', event.target.value)}
        placeholder={copy.stepPlaceholder}
        inputProps={{ 'aria-label': format(copy.stepLabel, { number }) }}
        autoFocus={autoFocus}
        sx={BOXED_INPUT_SX}
      />
      <ThemeProvider theme={withReadablePersonMenu}>
        <PersonField
          quiet
          label={format(copy.ownerLabel, { number })}
          placeholder={copy.ownerPlaceholder}
          value={ownerValue}
          valueSnapshot={ownerSnapshot}
          people={directory.people || []}
          me={directory.me || null}
          loading={Boolean(directory.loading)}
          meShortcut={false}
          locale={locale}
          onChange={changeOwner}
          sx={PERSON_FIELD_SX}
        />
      </ThemeProvider>
      <InputBase
        value={step.expected}
        onChange={(event) => change('expected', event.target.value)}
        placeholder={copy.expectedPlaceholder}
        inputProps={{ 'aria-label': format(copy.expectedLabel, { number }) }}
        sx={BOXED_INPUT_SX}
      />
      <IconButton
        size="small"
        aria-label={format(copy.removeStep, { number })}
        title={format(copy.removeStep, { number })}
        onClick={onDelete}
        sx={ICON_BUTTON_SX}
      >
        <DeleteIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </StepRow>
  );
}

export default ManualStep;
