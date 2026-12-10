import React, { useState } from 'react';
import { Autocomplete, Button, Card, CardContent, Chip, CircularProgress, IconButton, Switch, TextField, Tooltip } from '@mui/material';
import { EditOutlined as EditIcon } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';
import { textOf } from '../cognitiveResource.utils.js';

const StyledCard = styled(Card)(() => ({
  borderRadius: '12px',
  height: '100%',
  boxShadow: 'none',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
}));

const VISIBILITY_SCOPES = ['organization', 'team', 'private'];
const LANGUAGES = ['es', 'en', 'zh', 'pt', 'fr'];

const TAG_CHIP_SX = {
  height: 22,
  fontSize: '11px',
  bgcolor: 'var(--sommatic-bg-muted, #F9FAFB)',
  color: 'var(--sommatic-text-secondary, #4B5563)',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
};

const tagsOf = (resource) => (Array.isArray(resource.tags) ? resource.tags : []).map((tag) => textOf(tag)).filter(Boolean);

const draftOf = (resource) => {
  const governance = resource.governance || {};
  return {
    description: textOf(resource.description),
    language: textOf(resource.language),
    tags: tagsOf(resource),
    visibility_scope: textOf(governance.visibility_scope) || 'organization',
    is_authoritative: Boolean(governance.is_authoritative),
  };
};

function CognitiveResourceSummaryCard({ resource = {}, onEvent, ui = {} }) {
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.summaryCard || {};
  const common = labels.common || {};
  const scopeLabels = copy.visibilityScopes || {};

  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!resource) {
    return null;
  }

  const governance = resource.governance || {};
  const tags = tagsOf(resource);
  const version = textOf(resource.version);
  const visibility = textOf(governance.visibility_scope);
  const updateDraft = (changes) => setDraft((current) => ({ ...current, ...changes }));

  const saveDraft = async () => {
    setIsSaving(true);
    try {
      const result = await onEvent?.({
        action: 'cognitive-resource-detail::update-requested',
        namespace: 'sommatic',
        payload: {
          changes: {
            description: draft.description.trim(),
            language: draft.language.trim(),
            tags: draft.tags,
            governance: {
              ...governance,
              visibility_scope: draft.visibility_scope,
              is_authoritative: draft.is_authoritative,
            },
          },
        },
      });
      if (result?.success !== false) {
        setDraft(null);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <StyledCard>
      <CardContent>
        <header className="d-flex align-items-center justify-content-between mb-2">
          <h5 className="fw-bold m-0">{ui?.summaryTitle || copy.title}</h5>
          {!draft && onEvent && (
            <Tooltip title={copy.edit}>
              <IconButton size="small" aria-label={copy.edit} onClick={() => setDraft(draftOf(resource))}>
                <EditIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          )}
        </header>

        {draft && (
          <section className="row g-3">
            <article className="col-12">
              <TextField
                fullWidth
                size="small"
                multiline
                minRows={2}
                label={common.description}
                value={draft.description}
                onChange={(event) => updateDraft({ description: event.target.value })}
              />
            </article>
            <article className="col-6">
              <Autocomplete
                freeSolo
                size="small"
                options={LANGUAGES}
                value={draft.language}
                onInputChange={(_, value) => updateDraft({ language: value })}
                renderInput={(params) => <TextField {...params} label={common.language} />}
              />
            </article>
            <article className="col-6">
              <Autocomplete
                size="small"
                disableClearable
                options={VISIBILITY_SCOPES}
                getOptionLabel={(scope) => scopeLabels[scope] || scope}
                value={draft.visibility_scope}
                onChange={(_, value) => updateDraft({ visibility_scope: value })}
                renderInput={(params) => <TextField {...params} label={copy.visibilityField} />}
              />
            </article>
            <article className="col-12">
              <Autocomplete
                multiple
                freeSolo
                size="small"
                options={[]}
                value={draft.tags}
                onChange={(_, value) => updateDraft({ tags: value.map((tag) => tag.trim()).filter(Boolean) })}
                renderTags={(value, getTagProps) =>
                  value.map((tag, index) => <Chip {...getTagProps({ index })} key={tag} label={tag} size="small" sx={TAG_CHIP_SX} />)
                }
                renderInput={(params) => <TextField {...params} label={common.tags} placeholder={common.addTagPlaceholder} />}
              />
            </article>
            <article className="col-12 d-flex align-items-center justify-content-between">
              <span className="small text-body">{copy.authoritativeField}</span>
              <Switch
                size="small"
                checked={draft.is_authoritative}
                onChange={(event) => updateDraft({ is_authoritative: event.target.checked })}
                inputProps={{ 'aria-label': copy.authoritativeField }}
              />
            </article>
            <article className="col-12 d-flex justify-content-end gap-2">
              <Button size="small" onClick={() => setDraft(null)} disabled={isSaving} sx={{ textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' }}>
                {common.cancel}
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={saveDraft}
                disabled={isSaving}
                startIcon={isSaving ? <CircularProgress size={14} color="inherit" /> : null}
                sx={{ textTransform: 'none', boxShadow: 'none', backgroundColor: '#3A2E4F', '&:hover': { backgroundColor: '#2D243E', boxShadow: 'none' } }}
              >
                {isSaving ? common.saving : common.save}
              </Button>
            </article>
          </section>
        )}

        {!draft && (
          <section className="row">
            <article className="col-12 mb-3">
              <h6 className="text-muted small m-0">{copy.description}</h6>
              <p className="m-0 text-body small">{textOf(resource.description) || copy.noDescription}</p>
            </article>
            <article className="col-6 mb-2">
              <h6 className="text-muted small m-0">{copy.language}</h6>
              <p className="text-body fw-medium small m-0">{textOf(resource.language) || '—'}</p>
            </article>
            <article className="col-6 mb-2">
              <h6 className="text-muted small m-0">{copy.authoritative}</h6>
              <p className="text-body fw-medium small m-0">{governance.is_authoritative ? copy.yes : copy.no}</p>
            </article>
            <article className="col-6 mb-2">
              <h6 className="text-muted small m-0">{copy.visibility}</h6>
              <p className="text-body fw-medium small m-0">{scopeLabels[visibility] || visibility || '—'}</p>
            </article>
            <article className="col-6 mb-2">
              <h6 className="text-muted small m-0">{copy.version}</h6>
              <p className="text-body fw-medium small m-0">{version ? format(copy.versionValue, { version }) : copy.notPublished}</p>
            </article>
            {tags.length > 0 && (
              <article className="col-12 mt-1">
                <h6 className="text-muted small m-0 mb-1">{copy.tags}</h6>
                <div className="d-flex flex-wrap gap-1">
                  {tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" sx={TAG_CHIP_SX} />
                  ))}
                </div>
              </article>
            )}
          </section>
        )}
      </CardContent>
    </StyledCard>
  );
}

export default CognitiveResourceSummaryCard;
