import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

const MarkdownPreview = styled.section`
  font-size: 0.7rem;
  color: var(--sommatic-text-secondary, #4b5563);
  line-height: 1.4;
  max-height: 80px;
  overflow: hidden;
  & p { margin: 0 0 4px; }
  & h1, & h2, & h3, & h4, & h5, & h6 { font-size: 0.75rem; margin: 0 0 2px; }
  & ul, & ol { margin: 0; padding-left: 14px; }
  & li { margin-bottom: 1px; }
`;

const PanelContainer = styled.section`
  background: var(--sommatic-bg-muted, #f9fafb);
  border-left: 1px solid var(--sommatic-border, #e5e7eb);
  padding: 16px;
`;

const PanelTitle = styled.h6`
  font-weight: 600;
  font-size: 0.8rem;
  color: var(--sommatic-text-primary, #374151);
  margin: 0 0 12px 0;
`;

const PreviewCard = styled.article`
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 8px;
  padding: 14px;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #4b5563);
  line-height: 1.5;
`;

const EmptyState = styled.p`
  font-size: 0.8rem;
  color: var(--sommatic-text-tertiary, #9ca3af);
  font-style: italic;
  margin: 0;
`;

const ContentSnippet = styled.section`
  max-height: 200px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 0.75rem;
  font-family: monospace;
  color: var(--sommatic-text-primary, #374151);
  background: var(--sommatic-bg-muted, #f3f4f6);
  border-radius: 4px;
  padding: 10px;
  margin-top: 8px;
`;

function renderTextPreview(content, labels) {
  const text = content?.text || '';
  if (!text) {
    return <EmptyState>{labels.previewPanel?.noContent}</EmptyState>;
  }

  const preview = text.length > 500 ? text.substring(0, 500) + '...' : text;
  return <ContentSnippet>{preview}</ContentSnippet>;
}

function renderListPreview(content, labels, format) {
  const common = labels.common || {};
  const items = content?.structured_data?.items || [];
  if (items.length === 0) {
    return <EmptyState>{common.noItems}</EmptyState>;
  }

  return (
    <section>
      <span style={{ fontSize: '0.7rem', color: 'var(--sommatic-text-secondary, #6B7280)' }}>{format(common.itemCount, { count: items.length })}</span>
      <ul style={{ margin: '8px 0 0', paddingLeft: 16, fontSize: '0.75rem', color: 'var(--sommatic-text-primary, #374151)' }}>
        {items.slice(0, 5).map((item, index) => (
          <li key={index}>{item.value || item.key || format(common.itemFallback, { index: index + 1 })}</li>
        ))}
        {items.length > 5 && (
          <li style={{ color: 'var(--sommatic-text-tertiary, #9ca3af)' }}>{format(common.andMore, { count: items.length - 5 })}</li>
        )}
      </ul>
    </section>
  );
}

function renderTaxonomyPreview(content, labels, format) {
  const common = labels.common || {};
  const categories = content?.structured_data?.categories || [];
  if (categories.length === 0) {
    return <EmptyState>{common.noCategories}</EmptyState>;
  }

  const subcategoryCount = categories.reduce(
    (sum, cat) => sum + (Array.isArray(cat.subcategories) ? cat.subcategories.length : 0),
    0
  );

  return (
    <section>
      <span style={{ fontSize: '0.7rem', color: 'var(--sommatic-text-secondary, #6B7280)' }}>
        {format(common.taxonomyCount, { categories: categories.length, subcategories: subcategoryCount })}
      </span>
      <section style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--sommatic-text-primary, #374151)' }}>
        {categories.map((cat, index) => (
          <section key={index} style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 600 }}>
              {cat.name || format(common.categoryFallback, { index: index + 1 })}
            </div>
            {cat.description && (
              <MarkdownPreview>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {cat.description.length > 200 ? cat.description.substring(0, 200) + '...' : cat.description}
                </ReactMarkdown>
              </MarkdownPreview>
            )}
            {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 && (
              <ul style={{ margin: '4px 0 0', paddingLeft: 16, color: 'var(--sommatic-text-secondary, #6B7280)', fontSize: '0.7rem' }}>
                {cat.subcategories.map((sub, subIndex) => {
                  // sub may be a plain string (legacy/imported taxonomies) or an
                  // object { name, description }. The previous `sub.name || sub`
                  // fallback rendered the OBJECT directly when name was an empty
                  // string (which is the initial value for a newly-added
                  // subcategory), throwing the React "Objects are not valid as a
                  // React child" error on every "Add subcategory" click.
                  const label =
                    typeof sub === 'string' ? sub : sub?.name;
                  return (
                    <li key={subIndex}>
                      {label || format(common.subcategoryFallback, { index: subIndex + 1 })}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ))}
      </section>
    </section>
  );
}

function renderDocumentPreview(content, labels) {
  const common = labels.common || {};
  const fileRef = content?.file_ref || {};
  if (!fileRef.file_name) {
    return <EmptyState>{common.noFile}</EmptyState>;
  }

  const sizeKB = fileRef.file_size ? (fileRef.file_size / 1024).toFixed(1) : '—';

  return (
    <section style={{ fontSize: '0.75rem', color: 'var(--sommatic-text-primary, #374151)' }}>
      <strong>{fileRef.file_name}</strong>
      <br />
      <span style={{ color: 'var(--sommatic-text-secondary, #6B7280)' }}>
        {fileRef.file_type || common.unknownType} &middot; {sizeKB} KB
      </span>
    </section>
  );
}

function renderReferencePreview(content, labels) {
  const url = content?.url || '';
  const structuredData = content?.structured_data || {};
  const hasData = Object.keys(structuredData).length > 0;

  if (!url && !hasData) {
    return <EmptyState>{labels.common?.noReferenceData}</EmptyState>;
  }

  return (
    <section style={{ fontSize: '0.75rem', color: 'var(--sommatic-text-primary, #374151)' }}>
      {url && (
        <section style={{ marginBottom: hasData ? 8 : 0 }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--sommatic-text-secondary, #6B7280)', fontWeight: 600, marginBottom: 2 }}>URL</div>
          <div style={{ wordBreak: 'break-all' }}>{url}</div>
        </section>
      )}
      {hasData && (
        <section>
          <div style={{ fontSize: '0.7rem', color: 'var(--sommatic-text-secondary, #6B7280)', fontWeight: 600, marginBottom: 2 }}>
            {labels.previewPanel?.structuredData}
          </div>
          <ContentSnippet>{JSON.stringify(structuredData, null, 2).substring(0, 500)}</ContentSnippet>
        </section>
      )}
    </section>
  );
}

function renderDatasetPreview(content, labels, format) {
  const data = content?.structured_data || {};
  const keys = Object.keys(data);

  if (keys.length === 0) {
    return <EmptyState>{labels.common?.noDatasetStructure}</EmptyState>;
  }

  return (
    <section style={{ fontSize: '0.75rem', color: 'var(--sommatic-text-primary, #374151)' }}>
      <span style={{ color: 'var(--sommatic-text-secondary, #6B7280)' }}>{format(labels.common?.topLevelKeys, { count: keys.length })}</span>
      <ContentSnippet>{JSON.stringify(data, null, 2).substring(0, 300)}</ContentSnippet>
    </section>
  );
}

const PREVIEW_RENDERERS = {
  text: renderTextPreview,
  manual: renderTextPreview,
  policy: renderTextPreview,
  list: renderListPreview,
  taxonomy: renderTaxonomyPreview,
  document: renderDocumentPreview,
  reference: renderReferencePreview,
  dataset: renderDatasetPreview,
};

function CognitiveResourcePreviewPanel({ resource = {}, ui = {} }) {
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.previewPanel || {};

  const rawType = resource.resource_type || '';
  const resourceType = typeof rawType === 'string' ? rawType : rawType.name || '';
  const renderer = PREVIEW_RENDERERS[resourceType];

  return (
    <PanelContainer>
      <PanelTitle>{ui?.previewTitle || copy.title}</PanelTitle>
      <PreviewCard>
        {renderer ? renderer(resource.content || {}, labels, format) : <EmptyState>{copy.selectType}</EmptyState>}
      </PreviewCard>
    </PanelContainer>
  );
}

export default CognitiveResourcePreviewPanel;
