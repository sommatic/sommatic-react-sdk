import React from 'react';
import { Card, CardContent, Chip } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

const StyledCard = styled(Card)(() => ({
  borderRadius: '12px',
  height: '100%',
  boxShadow: 'none',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
}));

function CognitiveResourceSummaryCard({ resource = {}, ui = {} }) {
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.summaryCard || {};

  if (!resource) {
    return null;
  }

  const governance = resource.governance || {};
  const tags = resource.tags || [];

  return (
    <StyledCard>
      <CardContent>
        <h5 className="fw-bold mb-2">{ui?.summaryTitle || copy.title}</h5>
        <section className="row">
          <article className="col-12 mb-3">
            <h6 className="text-muted small m-0">{copy.description}</h6>
            <p className="m-0 text-body small">
              {resource.description || copy.noDescription}
            </p>
          </article>
          <article className="col-6 mb-2">
            <h6 className="text-muted small m-0">{copy.language}</h6>
            <p className="text-body fw-medium small m-0">{resource.language || '—'}</p>
          </article>
          <article className="col-6 mb-2">
            <h6 className="text-muted small m-0">{copy.authoritative}</h6>
            <p className="text-body fw-medium small m-0">{governance.is_authoritative ? copy.yes : copy.no}</p>
          </article>
          <article className="col-6 mb-2">
            <h6 className="text-muted small m-0">{copy.visibility}</h6>
            <p className="text-body fw-medium small m-0">{governance.visibility_scope || '—'}</p>
          </article>
          <article className="col-6 mb-2">
            <h6 className="text-muted small m-0">{copy.version}</h6>
            <p className="text-body fw-medium small m-0">{resource.version || '—'}</p>
          </article>
          {tags.length > 0 && (
            <article className="col-12 mt-1">
              <h6 className="text-muted small m-0 mb-1">{copy.tags}</h6>
              <div className="d-flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '11px',
                      bgcolor: 'var(--sommatic-bg-muted, #F9FAFB)',
                      color: 'var(--sommatic-text-secondary, #4B5563)',
                      border: '1px solid var(--sommatic-border, #E5E7EB)',
                    }}
                  />
                ))}
              </div>
            </article>
          )}
        </section>
      </CardContent>
    </StyledCard>
  );
}

export default CognitiveResourceSummaryCard;
