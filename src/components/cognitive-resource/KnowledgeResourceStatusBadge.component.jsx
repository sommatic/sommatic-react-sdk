import React from 'react';
import { Chip } from '@mui/material';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';
import { STATUS_TONES, statusNameOf, textOf } from './cognitiveResource.utils.js';

const DEFAULT_STYLE = { bg: 'var(--sommatic-bg-muted, #F3F4F6)', color: 'var(--sommatic-text-secondary, #6B7280)' };

function KnowledgeResourceStatusBadge({ status, ui = {}, size = 'small' }) {
  const { labels } = useSommaticLabels('cognitiveResource');

  if (!status) {
    return null;
  }

  const statusName = statusNameOf(status);
  const statusLabel =
    ui?.statusLabel || labels.statuses?.[statusName] || textOf(status?.title) || statusName.charAt(0).toUpperCase() + statusName.slice(1);
  const style = STATUS_TONES[statusName] || DEFAULT_STYLE;

  return (
    <Chip
      label={statusLabel}
      size={size}
      sx={{
        backgroundColor: style.bg,
        color: style.color,
        fontWeight: 500,
        fontSize: '0.75rem',
        height: size === 'small' ? 22 : 26,
      }}
    />
  );
}

export default KnowledgeResourceStatusBadge;
