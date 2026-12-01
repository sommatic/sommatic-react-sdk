import React from 'react';
import { Card, CardContent } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

const StyledCard = styled(Card)(() => ({
  borderRadius: '12px',
  height: '100%',
  boxShadow: 'none',
  border: '1px solid var(--sommatic-border, #E5E7EB)',
}));

const ContentPreview = styled('section')(() => ({
  background: 'var(--sommatic-bg-muted, #f9fafb)',
  border: '1px solid var(--sommatic-border, #e5e7eb)',
  borderRadius: '6px',
  padding: '14px',
  fontSize: '0.8rem',
  color: 'var(--sommatic-text-secondary, #4b5563)',
  lineHeight: 1.5,
  maxHeight: '200px',
  overflowY: 'auto',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
}));

function renderSnapshot(resource, labels, format) {
  const common = labels.common || {};
  const copy = labels.contentSnapshot || {};
  const content = resource.content || {};
  const rawType = resource.resource_type || '';
  const resourceType = typeof rawType === 'string' ? rawType : rawType.name || '';

  if (['text', 'manual', 'policy'].includes(resourceType)) {
    const text = content.text || '';
    if (!text) {
      return <p className="text-muted small fst-italic m-0">{copy.noText}</p>;
    }

    const preview = text.length > 300 ? text.substring(0, 300) + '...' : text;
    return (
      <section>
        <ContentPreview>{preview}</ContentPreview>
        <span className="d-block small text-muted mt-1">
          {format(copy.textMeta, { format: content.format || 'markdown', count: text.length })}
        </span>
      </section>
    );
  }

  if (resourceType === 'list') {
    const items = content.structured_data?.items || [];
    if (items.length === 0) {
      return <p className="text-muted small fst-italic m-0">{common.noItems}</p>;
    }

    return (
      <section>
        <ContentPreview>
          {items.slice(0, 5).map((item, i) => (
            <div key={i}>{item.value || item.key || format(common.itemFallback, { index: i + 1 })}</div>
          ))}
          {items.length > 5 && (
            <div style={{ color: 'var(--sommatic-text-tertiary, #9ca3af)' }}>
              {format(common.andMore, { count: items.length - 5 })}
            </div>
          )}
        </ContentPreview>
        <span className="d-block small text-muted mt-1">{format(common.itemCount, { count: items.length })}</span>
      </section>
    );
  }

  if (resourceType === 'taxonomy') {
    const categories = content.structured_data?.categories || [];
    if (categories.length === 0) {
      return <p className="text-muted small fst-italic m-0">{common.noCategories}</p>;
    }

    const subcategoryCount = categories.reduce(
      (sum, cat) => sum + (Array.isArray(cat.subcategories) ? cat.subcategories.length : 0),
      0
    );

    return (
      <section>
        <ContentPreview>
          {categories.slice(0, 6).map((cat, i) => (
            <div key={i} style={{ marginBottom: i < categories.length - 1 ? 6 : 0 }}>
              <strong>{cat.name || format(common.categoryFallback, { index: i + 1 })}</strong>
              {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 && (
                <div style={{ paddingLeft: 12, color: 'var(--sommatic-text-secondary, #6B7280)', fontSize: '0.75rem' }}>
                  {cat.subcategories
                    .map((sub, subIndex) => {
                      // Same dual-shape support as the editor preview: a sub
                      // may be a plain string (legacy) or an object
                      // { name, description }. Avoid the `sub.name || sub`
                      // fallback because an empty-string name would coerce
                      // the object into the join() output as "[object Object]".
                      const label =
                        typeof sub === 'string' ? sub : sub?.name;
                      return label || format(common.subcategoryFallback, { index: subIndex + 1 });
                    })
                    .join(', ')}
                </div>
              )}
            </div>
          ))}
          {categories.length > 6 && (
            <div style={{ color: 'var(--sommatic-text-tertiary, #9ca3af)', marginTop: 4 }}>
              {format(common.andMore, { count: categories.length - 6 })}
            </div>
          )}
        </ContentPreview>
        <span className="d-block small text-muted mt-1">
          {format(common.taxonomyCount, { categories: categories.length, subcategories: subcategoryCount })}
        </span>
      </section>
    );
  }

  if (resourceType === 'document') {
    const fileRef = content.file_ref || {};
    if (!fileRef.file_name) {
      return <p className="text-muted small fst-italic m-0">{common.noFile}</p>;
    }

    const sizeKB = fileRef.file_size ? (fileRef.file_size / 1024).toFixed(1) : '—';
    return (
      <ContentPreview>
        <strong>{fileRef.file_name}</strong>
        <br />
        <span style={{ color: 'var(--sommatic-text-secondary, #6B7280)' }}>
          {fileRef.file_type || copy.unknown} &middot; {sizeKB} KB
        </span>
      </ContentPreview>
    );
  }

  if (resourceType === 'reference') {
    const url = content.url || '';
    const structuredData = content.structured_data || {};
    const hasData = Object.keys(structuredData).length > 0;
    if (!url && !hasData) {
      return <p className="text-muted small fst-italic m-0">{common.noReferenceData}</p>;
    }

    return (
      <ContentPreview>
        {url && (
          <div style={{ marginBottom: hasData ? 6 : 0 }}>
            <span style={{ color: 'var(--sommatic-text-secondary, #6B7280)', fontWeight: 600, fontSize: '0.7rem' }}>{copy.urlLabel}</span>
            <span style={{ wordBreak: 'break-all' }}>{url}</span>
          </div>
        )}
        {hasData && (
          <div>
            <span style={{ color: 'var(--sommatic-text-secondary, #6B7280)', fontWeight: 600, fontSize: '0.7rem' }}>
              {copy.structuredDataLabel}
            </span>
            <span>{Object.keys(structuredData).join(', ')}</span>
          </div>
        )}
      </ContentPreview>
    );
  }

  if (resourceType === 'dataset') {
    const data = content.structured_data || {};
    const keys = Object.keys(data);
    if (keys.length === 0) {
      return <p className="text-muted small fst-italic m-0">{common.noDatasetStructure}</p>;
    }

    return (
      <section>
        <ContentPreview>{JSON.stringify(data, null, 2).substring(0, 300)}</ContentPreview>
        <span className="d-block small text-muted mt-1">{format(common.topLevelKeys, { count: keys.length })}</span>
      </section>
    );
  }

  return <p className="text-muted small fst-italic m-0">{copy.noContent}</p>;
}

function CognitiveResourceContentSnapshotCard({ resource = {}, ui = {} }) {
  const { labels, format } = useSommaticLabels('cognitiveResource');

  return (
    <StyledCard>
      <CardContent>
        <h5 className="fw-bold mb-2">{ui?.contentSnapshotTitle || labels.contentSnapshot?.title}</h5>
        {renderSnapshot(resource, labels, format)}
      </CardContent>
    </StyledCard>
  );
}

export default CognitiveResourceContentSnapshotCard;
