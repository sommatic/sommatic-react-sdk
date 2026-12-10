import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styled from 'styled-components';
import { DescriptionOutlined as FileIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';

import { textOf, typeNameOf } from './cognitiveResource.utils.js';
import { normalizeKnowledgeResourceContent, outlineOfKnowledgeResourceContent } from './knowledgeResourceContent.schemas.js';

const VISIBLE_ENTRIES = 6;
const VISIBLE_CHILDREN = 3;
const SNIPPET_LENGTH = 420;

const Empty = styled.p`
  margin: 0;
  font-size: 0.8rem;
  font-style: italic;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

// Markdown rendered small, as a reading preview: headings keep their rank without taking over the panel.
const Snippet = styled.section`
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--sommatic-text-secondary, #4b5563);
  word-break: break-word;

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 0 0 4px;
    color: var(--sommatic-text-primary, #1f2937);
    font-weight: 600;
    line-height: 1.3;
  }
  h1 {
    font-size: 0.95rem;
  }
  h2 {
    font-size: 0.88rem;
  }
  h3,
  h4,
  h5,
  h6 {
    font-size: 0.82rem;
  }
  p {
    margin: 0 0 6px;
  }
  ul,
  ol {
    margin: 0 0 6px;
    padding-left: 16px;
  }
  blockquote {
    margin: 0 0 6px;
    padding-left: 8px;
    border-left: 2px solid var(--sommatic-border-strong, #d1d5db);
  }
  code {
    font-size: 0.72rem;
    background: var(--sommatic-bg-muted, #f3f4f6);
    border-radius: 3px;
    padding: 0 3px;
  }
  a {
    color: var(--ll-color-link, #385dcf);
  }
`;

const Entries = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.78rem;
`;

const EntryName = styled.span`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-weight: 600;
  color: ${(props) => (props.$tone === 'warning' ? 'var(--ll-color-warning-dark, #92400E)' : 'var(--sommatic-text-primary, #374151)')};

  small {
    font-weight: 400;
    color: var(--sommatic-text-tertiary, #9ca3af);
  }
`;

const Children = styled.span`
  display: block;
  color: var(--sommatic-text-secondary, #6b7280);
  line-height: 1.4;
`;

const More = styled.li`
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

const FileLine = styled.p`
  display: flex;
  gap: 8px;
  align-items: flex-start;
  margin: 0;
  font-size: 0.8rem;
  color: var(--sommatic-text-primary, #374151);

  small {
    display: block;
    color: var(--sommatic-text-secondary, #6b7280);
  }
`;

const sizeOf = (bytes, locale) => {
  const value = Number(bytes);
  if (!value) {
    return '';
  }
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  return `${(value / 1024 ** exponent).toLocaleString(locale, { maximumFractionDigits: 1 })} ${units[exponent]}`;
};

/**
 * What a knowledge resource holds, at a glance: an excerpt for free text, the attached file for a document, and for
 * every structured type the same outline the editor's navigation shows (groups, counts, first entries).
 */
function KnowledgeContentDigest({ resource = {} }) {
  const { labels, format, intlLocale } = useSommaticLabels('cognitiveResource');
  const common = labels.common || {};
  const type = typeNameOf(resource.resource_type);
  const content = normalizeKnowledgeResourceContent(type, resource.content || {}, labels) || resource.content || {};

  if (!type) {
    return <Empty>{labels.previewPanel?.selectType}</Empty>;
  }

  if (type === 'text') {
    const text = textOf(content.text);
    if (!text) {
      return <Empty>{labels.previewPanel?.noContent}</Empty>;
    }
    return (
      <Snippet>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {text.length > SNIPPET_LENGTH ? `${text.slice(0, SNIPPET_LENGTH)}…` : text}
        </ReactMarkdown>
      </Snippet>
    );
  }

  if (type === 'document') {
    const fileRef = content.file_ref || {};
    if (!fileRef.file_name) {
      return <Empty>{common.noFile}</Empty>;
    }
    const details = [
      textOf(fileRef.mime_type || fileRef.file_type) || common.unknownType,
      sizeOf(fileRef.size_bytes ?? fileRef.file_size, intlLocale),
    ]
      .filter(Boolean)
      .join(' · ');
    return (
      <FileLine>
        <FileIcon sx={{ fontSize: 18, color: 'var(--sommatic-text-tertiary, #9ca3af)' }} />
        <span>
          {textOf(fileRef.file_name)}
          <small>{details}</small>
        </span>
      </FileLine>
    );
  }

  const outline = outlineOfKnowledgeResourceContent(type, content, labels);
  const ownKeys =
    content.structured_data && typeof content.structured_data === 'object' ? Object.keys(content.structured_data) : [];
  if (!outline.length && ownKeys.length) {
    return (
      <Entries>
        <li>
          <EntryName>{labels.contentShell?.customStructureTitle}</EntryName>
          <Children>{ownKeys.join(' · ')}</Children>
        </li>
      </Entries>
    );
  }
  if (!outline.length) {
    return <Empty>{labels.previewPanel?.noContent}</Empty>;
  }

  return (
    <Entries>
      {outline.slice(0, VISIBLE_ENTRIES).map((entry) => {
        const children = entry.children || [];
        const shown = children.slice(0, VISIBLE_CHILDREN).map((child) => child.label);
        const hidden = children.length - shown.length;
        return (
          <li key={entry.id}>
            <EntryName $tone={entry.tone}>
              {entry.label}
              {entry.count !== undefined && <small>{entry.count}</small>}
            </EntryName>
            {shown.length > 0 && (
              <Children>
                {shown.join(' · ')}
                {hidden > 0 ? ` · ${format(common.andMore, { count: hidden })}` : ''}
              </Children>
            )}
          </li>
        );
      })}
      {outline.length > VISIBLE_ENTRIES && <More>{format(common.andMore, { count: outline.length - VISIBLE_ENTRIES })}</More>}
    </Entries>
  );
}

export default KnowledgeContentDigest;
