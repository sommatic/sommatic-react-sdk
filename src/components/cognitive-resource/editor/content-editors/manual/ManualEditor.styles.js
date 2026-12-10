import styled from 'styled-components';

export const BRAND = '#3A2E4F';
export const BRAND_TINT = '#EFEBF5';
const EASING = 'cubic-bezier(0.2, 0, 0, 1)';

// Every reorderable block is a two-column grid: the drag grip in the gutter, the block's content beside it. The grip
// must be a direct child of the block, so it shows when the block is hovered.
export const BlockGrid = styled.article`
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  column-gap: 4px;
  align-items: start;
`;

export const HeaderRow = styled.header`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  min-width: 0;
  cursor: ${(props) => (props.$clickable ? 'pointer' : 'auto')};
`;

export const Ordinal = styled.span`
  flex-shrink: 0;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--sommatic-text-tertiary, #9ca3af);
  font-variant-numeric: tabular-nums;
`;

export const Meta = styled.span`
  flex-shrink: 0;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #4b5563);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

export const WarningMeta = styled(Meta)`
  color: var(--ll-color-warning-dark, #92400e);
`;

// A section (or a question) is a list item: a plain line that opens on the muted surface a list item opens on.
export const SectionCard = styled(BlockGrid)`
  border-radius: 8px;
  background: ${(props) => (props.$open ? 'var(--sommatic-bg-muted, #FAFAFC)' : 'transparent')};
  padding: 2px 6px 2px 0;
  scroll-margin-top: 16px;
  transition: background-color 160ms ${EASING};

  &:hover {
    background: ${(props) => (props.$open ? 'var(--sommatic-bg-muted, #FAFAFC)' : 'var(--ll-color-hover, #F3F1F7)')};
  }

  > button:first-child {
    margin-top: 6px;
  }
`;

export const SectionBody = styled.section`
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: ${(props) => (props.$flush ? '12px 0 4px' : '6px 4px 14px 28px')};
`;

export const FieldLabel = styled.span`
  display: block;
  margin-bottom: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--sommatic-text-secondary, #4b5563);
`;

// A prerequisite drawn as a taxonomy subcategory line: a row with its text and its delete button, on the surface
// colour so it stands out on the section's muted panel.
export const PrerequisiteRow = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  min-height: 38px;
  padding: 0 4px 0 6px;
  border-radius: 8px;
  border: 1px solid var(--sommatic-border, #e4e8ef);
  background: var(--sommatic-bg-surface, #ffffff);
  transition: background-color 160ms ease;

  &:hover {
    background: var(--ll-color-hover, #f3f1f7);
  }
`;

// The label of a group inside a section (before you start, procedures, callouts), set like a taxonomy's
// "Subcategories (n)" with an info icon that explains the group.
export const GroupLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--sommatic-text-secondary, #6b7280);

  svg {
    font-size: 14px;
    color: var(--sommatic-text-tertiary, #9ca3af);
    cursor: help;
  }
`;

// The label over a field with the button that opens it in a larger editor, as a list item's details show it.
export const FieldLabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #4b5563);
`;

export const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const PrerequisiteList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 4px;
`;

// A procedure is a framed white card on the section's muted panel, like a field in a list item's details.
export const ProcedureCard = styled(BlockGrid)`
  border-radius: 8px;
  padding: 6px 12px 10px 2px;
  margin-bottom: 6px;
  border: 1px solid var(--sommatic-border, #e4e8ef);
  background: var(--sommatic-bg-surface, #ffffff);

  > button:first-child {
    margin-top: 6px;
  }
`;

const STEP_COLUMNS = '24px minmax(0, 2.6fr) minmax(0, 1.8fr) minmax(0, 2fr) 28px';

export const StepHeader = styled.div`
  display: grid;
  grid-template-columns: 20px ${STEP_COLUMNS};
  gap: 8px;
  margin: 8px 0 4px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--sommatic-text-secondary, #4b5563);

  @media (max-width: 720px) {
    display: none;
  }
`;

export const StepRow = styled.div`
  display: grid;
  grid-template-columns: 20px ${(props) => (props.$compact ? '24px minmax(0, 1fr)' : STEP_COLUMNS)};
  gap: 8px;
  align-items: center;
  padding: 3px 0;

  > button:last-child {
    opacity: 0;
    transition: opacity 120ms ease;
  }

  &:hover > button:last-child,
  &:focus-within > button:last-child {
    opacity: 1;
  }

  @media (max-width: 720px) {
    grid-template-columns: 20px 24px minmax(0, 1fr) 28px;

    > :nth-child(4),
    > :nth-child(5) {
      grid-column: 3;
    }
  }
`;

export const StepNumber = styled.span`
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: ${BRAND_TINT};
  color: ${BRAND};
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
`;

export const CompactText = styled.span`
  flex: ${(props) => (props.$grow ? 1 : '0 1 auto')};
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-top: ${(props) => (props.$inherit ? '3px' : '0')};
  font-size: ${(props) => (props.$inherit ? 'inherit' : '0.85rem')};
  font-weight: ${(props) => (props.$strong ? 600 : 400)};
  color: ${(props) => (props.$inherit ? 'inherit' : 'var(--sommatic-text-primary, #1f2937)')};
`;

export const CalloutLead = styled.strong`
  padding-top: 3px;
  white-space: nowrap;
`;

export const CALLOUT_TONES = {
  note: { background: '#F5F3F9', border: '#E4DEEE', color: BRAND },
  caution: { background: '#FFFBEB', border: '#FDE68A', color: 'var(--ll-color-warning-dark, #92400E)' },
  important: { background: '#FEF2F2', border: '#FECACA', color: 'var(--ll-color-error-dark, #991B1B)' },
};

export const CalloutBox = styled(BlockGrid)`
  grid-template-columns: 20px 20px minmax(0, 1fr) auto;
  column-gap: 8px;
  padding: 8px 6px 8px 2px;
  margin-bottom: 8px;
  border-radius: 8px;
  background: ${(props) => CALLOUT_TONES[props.$kind].background};
  color: ${(props) => CALLOUT_TONES[props.$kind].color};
  font-size: 0.85rem;
  line-height: 1.5;
  transition:
    background-color 160ms ${EASING},
    color 160ms ${EASING};

  > svg {
    margin-top: 4px;
  }
`;

export const Hint = styled.span`
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #4b5563);
`;

// MUI styling shared by the manual's controls.
export const TITLE_INPUT_SX = {
  flex: 1,
  minWidth: 0,
  fontSize: '0.95rem',
  fontWeight: 600,
  color: 'var(--sommatic-text-primary, #1f2937)',
  '& input': {
    height: 20,
    padding: '4px 8px',
    border: '1px solid transparent',
    borderRadius: '6px',
    transition: 'border-color 120ms ease, background-color 120ms ease',
  },
  '& input:hover': { borderColor: 'var(--sommatic-border, #e5e7eb)' },
  '& input:focus': { borderColor: '#3a2e4f', backgroundColor: 'var(--sommatic-bg-surface, #ffffff)' },
};

export const PLAIN_INPUT_SX = {
  flex: 1,
  minWidth: 0,
  fontSize: '0.85rem',
  color: 'var(--sommatic-text-primary, #1f2937)',
  '& input, & textarea': { padding: '3px 6px', borderRadius: '6px' },
  '& input:focus, & textarea:focus': { backgroundColor: 'rgba(255, 255, 255, 0.7)' },
};

export const BOXED_INPUT_SX = {
  width: '100%',
  fontSize: '0.85rem',
  color: 'var(--sommatic-text-primary, #1f2937)',
  border: '1px solid var(--sommatic-border-strong, #d1d5db)',
  borderRadius: '6px',
  backgroundColor: 'var(--sommatic-bg-surface, #ffffff)',
  transition: 'border-color 120ms ease, box-shadow 120ms ease',
  '& input': { padding: '6px 10px' },
  '&.Mui-focused': { borderColor: BRAND, boxShadow: '0 0 0 3px rgba(58, 46, 79, 0.12)' },
};

// The person picker of a step, boxed like the inputs beside it. Its quiet field hides the frame at rest; `&&` restores
// it so the row reads as one set of fields.
export const PERSON_FIELD_SX = {
  minWidth: 0,
  '&& .MuiOutlinedInput-root': {
    minHeight: '32px',
    padding: '0 32px 0 4px',
    fontSize: '0.85rem',
    borderRadius: '6px',
    backgroundColor: 'var(--sommatic-bg-surface, #ffffff)',
  },
  '&& .MuiOutlinedInput-root .MuiOutlinedInput-input': { padding: '6px 6px' },
  '&& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--sommatic-border-strong, #d1d5db)' },
  '&& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: BRAND, borderWidth: '1px' },
  '&& .Mui-focused': { boxShadow: '0 0 0 3px rgba(58, 46, 79, 0.12)' },
};

export const TEXT_BUTTON_SX = {
  textTransform: 'none',
  fontSize: '0.8rem',
  fontWeight: 500,
  color: BRAND,
  alignSelf: 'flex-start',
  px: 1,
  minWidth: 0,
  '&:hover': { backgroundColor: 'rgba(58, 46, 79, 0.06)' },
};

export const ICON_BUTTON_SX = {
  padding: '4px',
  color: 'var(--sommatic-text-secondary, #6b7280)',
  '&:hover': { color: BRAND, backgroundColor: 'rgba(58, 46, 79, 0.06)' },
};
