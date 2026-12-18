import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Chip,
  IconButton,
  TextField,
  Popover,
  Button,
} from '@mui/material';
import { styled, ThemeProvider } from '@mui/material/styles';
import { PersonField } from '@link-loom/react-sdk';
import {
  CheckCircle as CheckCircleIcon,
  PauseCircle as PauseCircleIcon,
  Drafts as DraftsIcon,
  Archive as ArchiveIcon,
  Add as AddIcon,
  Folder as FolderIcon,
} from '@mui/icons-material';
import * as MuiIcons from '@mui/icons-material';

import KnowledgeResourceTypeBadge from '../KnowledgeResourceTypeBadge.component.jsx';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';
import { STATUS_TONES, ownerNameOf, statusNameOf, textOf, withReadablePersonMenu } from '../cognitiveResource.utils.js';

const StyledCard = styled(Card)(() => ({
  borderRadius: '12px',
  height: '100%',
  boxShadow: 'none',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
}));

const StyledAddTagButton = styled(IconButton)(() => ({
  padding: '2px',
  border: '1px dashed var(--sommatic-border-strong, #D1D5DB)',
  '&:hover': {
    backgroundColor: 'var(--sommatic-bg-hover, rgba(0, 0, 0, 0.05))',
    borderColor: 'var(--sommatic-text-tertiary, #9CA3AF)',
  },
}));

const StyledPopoverContent = styled('div')(() => ({
  padding: '16px',
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  backgroundColor: 'var(--sommatic-bg-surface, #FFFFFF)',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
  borderRadius: '8px',
}));

function getStatusChipProps(status, statusLabels = {}) {
  const name = statusNameOf(status) || 'draft';
  const chipStyle = {
    height: 24,
    fontWeight: 600,
    fontSize: '12px',
    border: 'none',
  };

  if (name === 'deployed' || name === 'active') {
    const tone = STATUS_TONES.active;
    return {
      label: statusLabels.active,
      icon: <CheckCircleIcon style={{ fontSize: 14, color: tone.color }} />,
      sx: { ...chipStyle, bgcolor: tone.bg, color: tone.color },
    };
  }

  if (name === 'paused' || name === 'inactive') {
    const tone = STATUS_TONES.paused;
    return {
      label: statusLabels.paused,
      icon: <PauseCircleIcon style={{ fontSize: 14, color: tone.color }} />,
      sx: { ...chipStyle, bgcolor: tone.bg, color: tone.color },
    };
  }

  if (name === 'archived') {
    const tone = STATUS_TONES.archived;
    return {
      label: statusLabels.archived,
      icon: <ArchiveIcon style={{ fontSize: 14, color: tone.color }} />,
      sx: { ...chipStyle, bgcolor: tone.bg, color: tone.color },
    };
  }

  const tone = STATUS_TONES.draft;
  return {
    label: statusLabels.draft,
    icon: <DraftsIcon style={{ fontSize: 14, color: tone.color }} />,
    sx: { ...chipStyle, bgcolor: tone.bg, color: tone.color },
  };
}

function CognitiveResourcePropertiesCard({ resource = {}, onEvent, ui = {} }) {
  const { intlLocale, locale, labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.propertiesCard || {};

  const [newTag, setNewTag] = useState('');
  const [tagAnchorEl, setTagAnchorEl] = useState(null);
  const openTagPopover = Boolean(tagAnchorEl);

  if (!resource) {
    return null;
  }

  const chipProps = getStatusChipProps(resource.status, labels.statuses);
  const tags = (Array.isArray(resource.tags) ? resource.tags : []).map((tag) => textOf(tag)).filter(Boolean);

  const updatedAt = resource.modified?.timestamp
    ? new Date(+resource.modified.timestamp).toLocaleString(intlLocale)
    : resource.updated_at
      ? new Date(resource.updated_at).toLocaleString(intlLocale)
      : '—';

  const handleTagClick = (event) => setTagAnchorEl(event.currentTarget);
  const handleTagClose = () => {
    setTagAnchorEl(null);
    setNewTag('');
  };

  const handleAddTag = () => {
    if (!newTag.trim()) {
      return;
    }

    if (!tags.includes(newTag.trim()) && onEvent) {
      onEvent({
        action: 'cognitive-resource-detail::tag-added',
        namespace: 'sommatic',
        payload: { tag: newTag.trim() },
      });
    }

    handleTagClose();
  };

  const directory = ui.directory || null;
  const ownerId = textOf(resource.governance?.owner_user_id) || null;
  const ownerSnapshot = resource.created?.user?.identity === ownerId ? resource.created.user : null;

  const handleOwnerChange = (identity) => {
    if (!onEvent || (identity || null) === ownerId) {
      return;
    }

    onEvent({
      action: 'cognitive-resource-detail::owner-changed',
      namespace: 'sommatic',
      payload: { owner_user_id: identity || null },
    });
  };

  const handleRemoveTag = (tagToRemove) => {
    if (!onEvent) {
      return;
    }

    onEvent({
      action: 'cognitive-resource-detail::tag-removed',
      namespace: 'sommatic',
      payload: { tag: tagToRemove },
    });
  };

  return (
    <StyledCard>
      <CardContent>
        <h5 className="fw-bold mb-3">{ui?.propertiesTitle || copy.title}</h5>
        <section className="row g-3 align-items-start">
          <article className="col-md-2 col-sm-6 mt-0">
            <h6 className="text-muted small mb-1">{copy.status}</h6>
            <Chip
              label={chipProps.label}
              size="small"
              icon={chipProps.icon}
              sx={chipProps.sx}
            />
          </article>

          <article className="col-md-2 col-sm-6 mt-0">
            <h6 className="text-muted small mb-1">{copy.type}</h6>
            <KnowledgeResourceTypeBadge type={resource.resource_type} ui={ui} />
          </article>

          <article className="col-md-2 col-sm-6 mt-0">
            <h6 className="text-muted small mb-1">{copy.lastUpdated}</h6>
            <time className="small fw-medium text-body d-block">{updatedAt}</time>
          </article>

          <article className="col-md-3 col-sm-6 mt-0">
            <h6 className="text-muted small mb-1">{copy.owner}</h6>
            {directory ? (
              <ThemeProvider theme={withReadablePersonMenu}>
                <PersonField
                  quiet
                  label={copy.owner}
                  placeholder={copy.ownerFallback}
                  value={ownerId}
                  valueSnapshot={ownerSnapshot}
                  people={directory.people || []}
                  me={directory.me || null}
                  loading={Boolean(directory.loading)}
                  locale={locale}
                  disabled={!onEvent}
                  labels={{ me: copy.makeMeOwner }}
                  onChange={handleOwnerChange}
                />
              </ThemeProvider>
            ) : (
              <p className="small fw-medium text-body m-0">{ownerNameOf(resource) || copy.ownerFallback}</p>
            )}
          </article>

          <article className="col-md-2 col-sm-6 mt-0">
            <h6 className="text-muted small mb-1">{copy.project}</h6>
            {(() => {
              const projectSnap = resource.context?.project;
              const emojiName = projectSnap?.ui?.emoji?.icon;
              const ResolvedIcon = emojiName && MuiIcons[emojiName] ? MuiIcons[emojiName] : null;
              const label = textOf(projectSnap?.name) || textOf(projectSnap?.slug) || textOf(resource.project_id) || '—';
              return (
                <div className="d-flex align-items-center gap-1">
                  {ResolvedIcon ? (
                    <ResolvedIcon style={{ fontSize: 14, color: projectSnap?.ui?.emoji?.color || 'var(--sommatic-text-secondary, #6B7280)' }} />
                  ) : (
                    <FolderIcon style={{ fontSize: 14, color: 'var(--sommatic-text-tertiary, #9CA3AF)' }} />
                  )}
                  <p className="small fw-medium text-body m-0">{label}</p>
                </div>
              );
            })()}
          </article>

          <article className="col-12 mt-3">
            <h6 className="text-muted small mb-1">{labels.common?.tags}</h6>
            <div className="d-flex align-items-center flex-wrap gap-1">
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  size="small"
                  onDelete={() => handleRemoveTag(tag)}
                  sx={{
                    height: 24,
                    fontSize: '12px',
                    borderRadius: '12px',
                    bgcolor: 'var(--sommatic-bg-muted, #F9FAFB)',
                    color: 'var(--sommatic-text-secondary, #4B5563)',
                    border: '1px solid var(--sommatic-border, #E5E7EB)',
                  }}
                />
              ))}
              <StyledAddTagButton size="small" onClick={handleTagClick} title={copy.addTag}>
                <AddIcon style={{ fontSize: 16, color: 'var(--sommatic-text-tertiary, #9CA3AF)' }} />
              </StyledAddTagButton>
            </div>
          </article>
        </section>
      </CardContent>

      <Popover
        open={openTagPopover}
        anchorEl={tagAnchorEl}
        onClose={handleTagClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        disableScrollLock
      >
        <StyledPopoverContent>
          <TextField
            size="small"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder={copy.newTagPlaceholder}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTag();
            }}
            sx={{
              width: '200px',
              input: { color: 'var(--sommatic-text-primary, #374151)', fontSize: '13px' },
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'var(--sommatic-border-strong, #D1D5DB)' },
                '&:hover fieldset': { borderColor: 'var(--sommatic-text-tertiary, #9CA3AF)' },
              },
            }}
          />
          <Button
            variant="contained"
            size="small"
            onClick={handleAddTag}
            sx={{
              bgcolor: '#3A2E4F',
              '&:hover': { bgcolor: '#2D243E' },
              textTransform: 'none',
            }}
          >
            {labels.common?.add}
          </Button>
        </StyledPopoverContent>
      </Popover>
    </StyledCard>
  );
}

export default CognitiveResourcePropertiesCard;
