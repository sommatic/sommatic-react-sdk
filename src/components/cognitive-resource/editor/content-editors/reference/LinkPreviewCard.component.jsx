import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Button, CircularProgress } from '@mui/material';
import { BlockOutlined as NoPreviewIcon, ImageOutlined as ImageIcon, TitleOutlined as UseTitleIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

const Card = styled.article`
  display: flex;
  gap: 14px;
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 10px;
  overflow: hidden;
  background: var(--sommatic-bg-surface, #ffffff);
`;

const Thumbnail = styled.figure`
  flex: 0 0 168px;
  min-height: 96px;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(58, 46, 79, 0.06);
  color: #5b4d73;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (max-width: 520px) {
    display: none;
  }
`;

const Details = styled.section`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 10px 14px 10px 0;

  @media (max-width: 520px) {
    padding-left: 14px;
  }
`;

const Site = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6b7280);

  img {
    width: 16px;
    height: 16px;
    border-radius: 4px;
  }
`;

const Headline = styled.strong`
  font-size: 0.875rem;
  color: var(--sommatic-text-primary, #1f2937);
`;

const Summary = styled.span`
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--sommatic-text-secondary, #374151);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const StateRow = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 8px 10px;
  border: 1px dashed var(--sommatic-border-strong, #d1d5db);
  border-radius: 8px;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #374151);
`;

const USE_TITLE_SX = {
  alignSelf: 'flex-start',
  textTransform: 'none',
  fontSize: '0.75rem',
  color: '#3A2E4F',
  px: 0.5,
  minWidth: 0,
};

function LinkPreviewCard({ status, preview, canUseTitle, onUseTitle }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [imageFailed, setImageFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    setImageFailed(false);
    setIconFailed(false);
  }, [preview]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  if (status === 'checking') {
    return (
      <StateRow role="status">
        <CircularProgress size={14} sx={{ color: '#3A2E4F' }} />
        {copy.previewChecking}
      </StateRow>
    );
  }

  if (status === 'empty' || status === 'failed') {
    return (
      <StateRow role="status">
        <NoPreviewIcon sx={{ fontSize: 16 }} />
        {status === 'failed' ? copy.previewFailed : copy.previewEmpty}
      </StateRow>
    );
  }

  if (status !== 'ready' || !preview) {
    return null;
  }

  const site = [preview.site_name, preview.domain].filter(Boolean).join(' · ');

  return (
    <Card aria-label={copy.previewLabel}>
      <Thumbnail>
        {preview.image && !imageFailed ? (
          <img src={preview.image} alt="" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
        ) : (
          <ImageIcon sx={{ fontSize: 22 }} />
        )}
      </Thumbnail>
      <Details>
        {site && (
          <Site>
            {preview.icon && !iconFailed && (
              <img src={preview.icon} alt="" referrerPolicy="no-referrer" onError={() => setIconFailed(true)} />
            )}
            {site}
          </Site>
        )}
        {preview.title && <Headline>{preview.title}</Headline>}
        {preview.description && <Summary>{preview.description}</Summary>}
        {canUseTitle && preview.title && (
          <Button
            size="small"
            startIcon={<UseTitleIcon sx={{ fontSize: 16 }} />}
            sx={USE_TITLE_SX}
            onClick={() => onUseTitle(preview.title)}
          >
            {copy.useTitle}
          </Button>
        )}
      </Details>
    </Card>
  );
}

export default LinkPreviewCard;
