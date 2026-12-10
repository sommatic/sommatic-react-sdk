import React from 'react';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

import KnowledgeContentDigest from '../KnowledgeContentDigest.component.jsx';

const PanelContainer = styled.section`
  padding: 16px;
`;

const PanelTitle = styled.h6`
  font-weight: 600;
  font-size: 0.8rem;
  color: var(--sommatic-text-primary, #374151);
  margin: 0 0 12px 0;
`;

// A fixed height: typing in the editor never pushes the rest of the details panel around.
const PreviewCard = styled.article`
  height: 220px;
  overflow-y: auto;
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 8px;
  padding: 14px;
`;

function CognitiveResourcePreviewPanel({ resource = {}, ui = {} }) {
  const { labels } = useSommaticLabels('cognitiveResource');

  return (
    <PanelContainer>
      <PanelTitle>{ui?.previewTitle || labels.previewPanel?.title}</PanelTitle>
      <PreviewCard>
        <KnowledgeContentDigest resource={resource} />
      </PreviewCard>
    </PanelContainer>
  );
}

export default CognitiveResourcePreviewPanel;
