import React from 'react';
import styled from 'styled-components';
import { DataObjectOutlined as StructureIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

const Notice = styled.section`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px;
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 10px;
  background: var(--ll-color-surface-muted, #f5f7f9);
  font-size: 0.85rem;
  color: var(--sommatic-text-secondary, #4b5563);
  line-height: 1.5;

  strong {
    display: block;
    color: var(--sommatic-text-primary, #1f2937);
  }
`;

// Shown instead of the visual editor when the content keeps a structure of its own that workflows read: editing it
// visually could reshape it, so it is edited in the code view, where every key stays as written.
function CustomStructureNotice({ structuredData = {} }) {
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.contentShell || {};
  const keys = Object.keys(structuredData).join(', ');

  return (
    <Notice role="note">
      <StructureIcon sx={{ fontSize: 20, color: '#3A2E4F', flexShrink: 0 }} />
      <span>
        <strong>{copy.customStructureTitle}</strong>
        {format(copy.customStructureBody, { keys })}
      </span>
    </Notice>
  );
}

export default CustomStructureNotice;
