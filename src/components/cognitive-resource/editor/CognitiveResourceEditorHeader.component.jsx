import React, { useState } from 'react';
import { Button, Chip, CircularProgress, Divider, IconButton, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import {
  SaveOutlined as SaveOutlinedIcon,
  PublishOutlined as PublishOutlinedIcon,
  ArrowBack as ArrowBackIcon,
  HistoryOutlined as HistoryIcon,
} from '@mui/icons-material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';
import { formatVersionDate } from './cognitiveResourceVersions.utils.js';
import { STATUS_TONES, textOf } from '../cognitiveResource.utils.js';

import KnowledgeResourceTypeBadge from '../KnowledgeResourceTypeBadge.component.jsx';
import KnowledgeResourceStatusBadge from '../KnowledgeResourceStatusBadge.component.jsx';

const HeaderContainer = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--sommatic-border, #e5e7eb);
  background: var(--sommatic-bg-surface, #ffffff);
  min-height: 56px;
`;

const HeaderLeft = styled.section`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
`;

const HeaderRight = styled.section`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const ResourceName = styled.h5`
  margin: 0;
  font-weight: 600;
  font-size: 1rem;
  color: var(--sommatic-text-primary, #1f2937);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const RECENT_VERSIONS = 5;

function CognitiveResourceEditorHeader({
  resource = {},
  isDirty = false,
  isSaving = false,
  isPublishing = false,
  canPublish = false,
  versions = [],
  onSave,
  onPublish,
  onRestoreVersion,
  onOpenHistory,
  onBack,
  ui = {},
}) {
  const { labels, format, intlLocale } = useSommaticLabels('cognitiveResource');
  const common = labels.common || {};
  const headerCopy = labels.editorHeader || {};
  const versionsCopy = labels.versionsDialog || {};

  const [historyAnchor, setHistoryAnchor] = useState(null);

  if (!resource) {
    return null;
  }

  const resourceName = textOf(resource.name) || ui?.defaultName || common.untitledResource;
  const isBusy = isSaving || isPublishing;
  const recentVersions = versions.slice(0, RECENT_VERSIONS);

  const restoreFromMenu = (version) => {
    setHistoryAnchor(null);
    onRestoreVersion?.(version);
  };

  const openFullHistory = () => {
    setHistoryAnchor(null);
    onOpenHistory?.();
  };

  return (
    <HeaderContainer>
      <HeaderLeft>
        {onBack && (
          <Button
            startIcon={<ArrowBackIcon sx={{ fontSize: 18 }} />}
            onClick={onBack}
            size="small"
            sx={{
              color: 'var(--sommatic-text-secondary, #6B7280)',
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '0.85rem',
              minWidth: 'auto',
            }}
          >
            {ui?.backLabel || common.back}
          </Button>
        )}

        <ResourceName>{resourceName}</ResourceName>

        <KnowledgeResourceTypeBadge type={resource.resource_type} ui={ui} />
        <KnowledgeResourceStatusBadge status={resource.status} ui={ui} />

        {isDirty && (
          <Chip
            label={ui?.unsavedLabel || labels.editorHeader?.unsaved}
            size="small"
            sx={{
              backgroundColor: STATUS_TONES.draft.bg,
              color: STATUS_TONES.draft.color,
              fontWeight: 500,
              fontSize: '0.7rem',
              height: 22,
            }}
          />
        )}
      </HeaderLeft>

      <HeaderRight>
        {onOpenHistory && (
          <>
            <Tooltip title={headerCopy.history}>
              <IconButton
                size="small"
                aria-label={headerCopy.history}
                aria-haspopup="menu"
                onClick={(event) => setHistoryAnchor(event.currentTarget)}
                sx={{ color: 'var(--sommatic-text-secondary, #6B7280)' }}
              >
                <HistoryIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={historyAnchor}
              open={Boolean(historyAnchor)}
              onClose={() => setHistoryAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              PaperProps={{ sx: { minWidth: 260 } }}
            >
              {!recentVersions.length && (
                <MenuItem disabled sx={{ fontSize: '0.8rem' }}>
                  {versionsCopy.empty}
                </MenuItem>
              )}
              {recentVersions.map((version) => (
                <MenuItem key={version.id} onClick={() => restoreFromMenu(version)} disabled={isBusy}>
                  <ListItemText
                    primary={format(versionsCopy.versionLabel, { version: version.version })}
                    secondary={version.description || formatVersionDate(version, intlLocale)}
                    primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500 }}
                    secondaryTypographyProps={{ fontSize: '0.75rem', noWrap: true }}
                  />
                </MenuItem>
              ))}
              <Divider />
              <MenuItem onClick={openFullHistory} sx={{ fontSize: '0.85rem' }}>
                {headerCopy.viewAllHistory}
              </MenuItem>
            </Menu>
          </>
        )}

        {onSave && (
          <Button
            variant="outlined"
            size="small"
            startIcon={isSaving ? <CircularProgress size={14} /> : <SaveOutlinedIcon sx={{ fontSize: 16 }} />}
            onClick={onSave}
            disabled={isBusy || !isDirty}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '0.85rem',
              borderColor: '#3A2E4F',
              color: '#3A2E4F',
              '&:hover': {
                borderColor: '#2D243E',
                backgroundColor: 'rgba(58, 46, 79, 0.04)',
              },
            }}
          >
            {isSaving ? ui?.savingLabel || common.saving : ui?.saveLabel || common.save}
          </Button>
        )}

        {onPublish && (
          <Button
            variant="contained"
            size="small"
            startIcon={isPublishing ? <CircularProgress size={14} color="inherit" /> : <PublishOutlinedIcon sx={{ fontSize: 16 }} />}
            onClick={onPublish}
            disabled={isBusy || isDirty || !canPublish}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '0.85rem',
              backgroundColor: '#3A2E4F',
              '&:hover': {
                backgroundColor: '#2D243E',
              },
            }}
          >
            {isPublishing ? ui?.publishingLabel || common.publishing : ui?.publishLabel || common.publish}
          </Button>
        )}
      </HeaderRight>
    </HeaderContainer>
  );
}

export default CognitiveResourceEditorHeader;
