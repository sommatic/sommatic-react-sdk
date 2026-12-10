import React from 'react';
import styled from 'styled-components';
import { MemoryOutlined as AiIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { DOCUMENT_SECTION_IDS } from '../models/document.model.js';
import { formatBytes, hasFile, typeLabelOf } from './document.utils.js';

const Card = styled.section`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px 16px;
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 12px;
  scroll-margin-top: 16px;
`;

const IconTile = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(58, 46, 79, 0.08);
  color: #3a2e4f;
`;

const Text = styled.section`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;

  strong {
    font-size: 0.875rem;
    color: var(--sommatic-text-primary, #1f2937);
  }

  p {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.55;
    color: var(--sommatic-text-secondary, #374151);
  }
`;

const FileLine = styled.span`
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6b7280);
  overflow-wrap: anywhere;
`;

// In plain words, what the AI gets from this resource: a reference to the stored file, not its content.
function DocumentAiCard({ fileRef = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, intlLocale } = useSommaticLabels('cognitiveResource');
  const copy = labels.documentEditor || {};

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const isStored = hasFile(fileRef);
  const fileLine = [fileRef.file_name || copy.unnamedFile, typeLabelOf(fileRef), formatBytes(fileRef.size_bytes, intlLocale)]
    .filter(Boolean)
    .join(', ');

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Card id={blockAnchor(DOCUMENT_SECTION_IDS.ai)}>
      <IconTile>
        <AiIcon sx={{ fontSize: 18 }} />
      </IconTile>
      <Text>
        <strong>{copy.aiSection}</strong>
        {isStored && <FileLine>{fileLine}</FileLine>}
        <p>{isStored ? copy.aiReference : copy.aiNone}</p>
      </Text>
    </Card>
  );
}

export default DocumentAiCard;
