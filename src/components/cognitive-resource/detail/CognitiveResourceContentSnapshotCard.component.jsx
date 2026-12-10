import React from 'react';
import { Card, CardContent } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

import KnowledgeContentDigest from '../KnowledgeContentDigest.component.jsx';

const StyledCard = styled(Card)(() => ({
  borderRadius: '12px',
  height: '100%',
  boxShadow: 'none',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
}));

const DigestFrame = styled('section')(() => ({
  background: 'var(--sommatic-bg-muted, #f9fafb)',
  border: '1px solid var(--sommatic-border, #e5e7eb)',
  borderRadius: '6px',
  padding: '14px',
  height: '240px',
  overflowY: 'auto',
}));

function CognitiveResourceContentSnapshotCard({ resource = {}, ui = {} }) {
  const { labels } = useSommaticLabels('cognitiveResource');

  return (
    <StyledCard>
      <CardContent>
        <h5 className="fw-bold mb-2">{ui?.contentSnapshotTitle || labels.contentSnapshot?.title}</h5>
        <DigestFrame>
          <KnowledgeContentDigest resource={resource} />
        </DigestFrame>
      </CardContent>
    </StyledCard>
  );
}

export default CognitiveResourceContentSnapshotCard;
