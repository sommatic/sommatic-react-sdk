import React from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { DataObjectOutlined as CodeIcon, EditNoteOutlined as VisualIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

const BUTTON_SX = {
  textTransform: 'none',
  fontSize: '0.75rem',
  fontWeight: 500,
  gap: '4px',
  px: 1.25,
  py: 0.25,
  color: 'var(--sommatic-text-secondary, #6B7280)',
  borderColor: 'var(--sommatic-border, #E5E7EB)',
  '&.Mui-selected': { backgroundColor: 'rgba(58, 46, 79, 0.08)', color: '#3A2E4F' },
  '&.Mui-selected:hover': { backgroundColor: 'rgba(58, 46, 79, 0.12)' },
};

// Visual editing for everyone; the code view for advanced configuration of the same content.
function ContentModeToggle({ mode = 'visual', onChange }) {
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.contentShell || {};

  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={mode}
      onChange={(_, next) => next && onChange(next)}
      aria-label={copy.modeLabel}
    >
      <ToggleButton value="visual" sx={BUTTON_SX}>
        <VisualIcon sx={{ fontSize: 16 }} />
        {copy.visual}
      </ToggleButton>
      <ToggleButton value="code" sx={BUTTON_SX}>
        <CodeIcon sx={{ fontSize: 16 }} />
        {copy.code}
      </ToggleButton>
    </ToggleButtonGroup>
  );
}

export default ContentModeToggle;
