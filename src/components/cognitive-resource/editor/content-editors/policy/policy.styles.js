import styled, { css } from 'styled-components';

export const BRAND = 'var(--sommatic-brand, #3A2E4F)';

export const BRAND_TINT = '#F5F3F9';
export const BRAND_TINT_STRONG = '#EFEBF5';

const TONES = {
  critical: { background: '#FEF2F2', color: '#991B1B' },
  major: { background: '#FFF7ED', color: '#9A3412' },
  neutral: { background: 'var(--sommatic-bg-muted, #F3F4F6)', color: 'var(--sommatic-text-secondary, #374151)' },
};

// The first severity value reads as critical, the second as major and the rest as neutral, whatever their names.
export const severityToneOf = (severityValues = [], severity) => {
  const index = severityValues.indexOf(severity);
  if (index === 0) {
    return 'critical';
  }
  return index === 1 ? 'major' : 'neutral';
};

export const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  background: ${(props) => (TONES[props.$tone] || TONES.neutral).background};
  color: ${(props) => (TONES[props.$tone] || TONES.neutral).color};
`;

export const Card = styled.div`
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e4e8ef);
  border-radius: 12px;
  overflow: hidden;
  transition:
    box-shadow 160ms ease,
    border-color 160ms ease;

  ${(props) =>
    props.$receiving &&
    css`
      border-color: ${BRAND};
      box-shadow: 0 0 0 3px ${BRAND_TINT_STRONG};
    `}
`;

export const Tag = styled.span`
  flex-shrink: 0;
  font:
    500 11px ui-monospace,
    SFMono-Regular,
    Menlo,
    monospace;
  color: var(--sommatic-text-tertiary, #6b7280);
`;

export const AddButton = styled.button.attrs({ type: 'button', className: 'd-flex align-items-center' })`
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border: none;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  color: ${(props) => (props.$muted ? 'var(--sommatic-text-secondary, #4b5563)' : BRAND)};
  cursor: pointer;
  width: ${(props) => (props.$inline ? 'auto' : '100%')};

  &:hover {
    color: ${BRAND};
    background: ${(props) => (props.$inline ? 'transparent' : '#fafafc')};
  }

  &:focus-visible {
    outline: 2px solid ${BRAND};
    outline-offset: -2px;
  }
`;

export const EmptyHint = styled.p`
  margin: 0;
  padding: 14px 16px 4px;
  font-size: 13px;
  color: var(--sommatic-text-secondary, #4b5563);
`;

export const SectionLabel = styled.span`
  display: block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--sommatic-text-tertiary, #6b7280);
`;

export const Hint = styled.span`
  font-size: 12px;
  line-height: 1.45;
  color: var(--sommatic-text-secondary, #4b5563);
`;

export const DetailsToggle = styled.button.attrs({ type: 'button', className: 'd-flex align-items-center w-100' })`
  gap: 8px;
  padding: 10px 0;
  border: none;
  border-top: 1px solid #e4deee;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  color: var(--sommatic-text-primary, #1f2937);
  text-align: left;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${BRAND};
    outline-offset: 2px;
  }
`;

export const DetailsSummary = styled.span`
  margin-left: auto;
  min-width: 0;
  font-size: 12px;
  font-weight: 400;
  color: var(--sommatic-text-secondary, #4b5563);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

// MUI buttons in the policy editor's language: compact, sentence case, brand-colored primary.
export const primaryButtonSx = {
  height: 30,
  textTransform: 'none',
  fontWeight: 500,
  borderRadius: '8px',
  boxShadow: 'none',
  bgcolor: '#3A2E4F',
  '&:hover': { bgcolor: '#2D243E', boxShadow: 'none' },
};

export const secondaryButtonSx = {
  height: 30,
  textTransform: 'none',
  fontWeight: 500,
  borderRadius: '8px',
  color: 'var(--sommatic-text-primary, #1F2937)',
  borderColor: 'var(--sommatic-border-strong, #D1D5DB)',
  bgcolor: 'var(--sommatic-bg-surface, #ffffff)',
  '&:hover': { borderColor: '#3A2E4F', bgcolor: 'var(--sommatic-bg-surface, #ffffff)' },
};

export const menuPaperSx = {
  minWidth: 210,
  borderRadius: '10px',
  border: '1px solid var(--sommatic-border, #e4e8ef)',
  boxShadow: '0 16px 40px rgba(16, 24, 40, 0.18)',
  '& .MuiMenuItem-root': { minHeight: 34, fontSize: 13 },
  '& .MuiListItemText-primary': { fontSize: 13, fontWeight: 500 },
  '& .MuiListItemIcon-root': { minWidth: 30 },
};

// A segmented control (MUI ToggleButtonGroup) as the design draws it.
export const segmentedSx = {
  p: '3px',
  gap: '2px',
  bgcolor: 'var(--sommatic-bg-muted, #F3F4F6)',
  borderRadius: '8px',
  '& .MuiToggleButton-root': {
    height: 26,
    px: 1.25,
    border: 0,
    borderRadius: '6px !important',
    textTransform: 'none',
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--sommatic-text-secondary, #4B5563)',
  },
  '& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover': {
    bgcolor: 'var(--sommatic-bg-surface, #ffffff)',
    color: '#3A2E4F',
    boxShadow: '0 1px 2px rgba(16, 24, 40, 0.08)',
  },
};

export const brandSwitchSx = {
  '& .MuiSwitch-switchBase.Mui-checked': { color: '#ffffff' },
  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#3A2E4F', opacity: 1 },
};
