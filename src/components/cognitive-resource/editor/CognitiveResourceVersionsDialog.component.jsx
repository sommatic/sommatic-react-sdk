import React, { useEffect, useState } from 'react';
import { Button, Chip, Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { Close as CloseIcon, Restore as RestoreIcon } from '@mui/icons-material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

import CognitiveResourcePreviewPanel from './CognitiveResourcePreviewPanel.component.jsx';
import { formatVersionDate } from './cognitiveResourceVersions.utils.js';

const Layout = styled.section`
  display: flex;
  min-height: 420px;
  border-top: 1px solid var(--sommatic-border, #e5e7eb);

  @media (max-width: 720px) {
    flex-direction: column;
  }
`;

const VersionList = styled.nav`
  width: 280px;
  flex-shrink: 0;
  overflow-y: auto;
  max-height: 60vh;
  border-right: 1px solid var(--sommatic-border, #e5e7eb);

  @media (max-width: 720px) {
    width: 100%;
    max-height: 200px;
    border-right: none;
    border-bottom: 1px solid var(--sommatic-border, #e5e7eb);
  }
`;

const VersionRow = styled.button`
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding: 10px 16px;
  border: none;
  text-align: left;
  cursor: pointer;
  background: ${(props) => (props.$selected ? 'var(--ll-color-selected, #eceff5)' : 'transparent')};
  color: var(--sommatic-text-primary, #1f2937);
  font-size: 0.8rem;

  &:hover {
    background: var(--ll-color-hover, #f2f4f8);
  }
`;

const RowMeta = styled.span`
  color: var(--sommatic-text-secondary, #6b7280);
  font-size: 0.75rem;
`;

const PreviewPane = styled.section`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const PreviewHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--sommatic-border, #e5e7eb);
`;

const Empty = styled.p`
  margin: 0;
  padding: 48px 16px;
  text-align: center;
  color: var(--sommatic-text-secondary, #6b7280);
  font-size: 0.85rem;
`;

const VERSION_CHIP_SX = {
  height: 20,
  fontSize: '0.7rem',
  fontWeight: 600,
  backgroundColor: 'rgba(58, 46, 79, 0.08)',
  color: '#3A2E4F',
  alignSelf: 'flex-start',
};

// Every published version of a knowledge resource: pick one to read it, then restore it into the editor.
function CognitiveResourceVersionsDialog({ open, onClose, versions = [], resource = {}, onRestore, ui = {} }) {
  const { labels, format, intlLocale } = useSommaticLabels('cognitiveResource');
  const copy = labels.versionsDialog || {};

  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (open) {
      setSelectedId(versions[0]?.id || null);
    }
  }, [open, versions]);

  const selected = versions.find((version) => version.id === selectedId);
  const previewResource = selected
    ? { ...resource, content: selected.content, resource_type: selected.resource_type || resource.resource_type }
    : null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '12px' } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 600 }}>
        {copy.title}
        <IconButton onClick={onClose} size="small" aria-label={labels.common?.cancel}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0 }}>
        {!versions.length && <Empty>{copy.empty}</Empty>}
        {versions.length > 0 && (
          <Layout>
            <VersionList aria-label={copy.title}>
              {versions.map((version) => (
                <VersionRow
                  key={version.id}
                  type="button"
                  $selected={version.id === selectedId}
                  onClick={() => setSelectedId(version.id)}
                >
                  <Chip label={format(copy.versionLabel, { version: version.version })} size="small" sx={VERSION_CHIP_SX} />
                  <RowMeta>{formatVersionDate(version, intlLocale)}</RowMeta>
                  {version.description && <span>{version.description}</span>}
                </VersionRow>
              ))}
            </VersionList>
            <PreviewPane>
              {selected && (
                <PreviewHeader>
                  <RowMeta>{copy.restoreHint}</RowMeta>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RestoreIcon sx={{ fontSize: 16 }} />}
                    onClick={() => onRestore(selected)}
                    sx={{ textTransform: 'none', flexShrink: 0, borderColor: '#3A2E4F', color: '#3A2E4F' }}
                  >
                    {format(copy.restore, { version: selected.version })}
                  </Button>
                </PreviewHeader>
              )}
              {previewResource && <CognitiveResourcePreviewPanel resource={previewResource} ui={ui} />}
            </PreviewPane>
          </Layout>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default CognitiveResourceVersionsDialog;
