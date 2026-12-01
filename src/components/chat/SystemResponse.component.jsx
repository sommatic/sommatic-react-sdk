import React, { useState, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';

import { mdxComponents } from '@prose-ui/react';
import { ContentCopyRounded, Check } from '@mui/icons-material';
import MessageActions from './MessageActions.component';
import StreamingIndicator from './StreamingIndicator.component';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';
import '@prose-ui/style/prose-ui.css';
import 'katex/dist/katex.min.css';

const SystemResponseWrapper = styled.article`
  max-width: 100%;
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  box-shadow: none;

  color: var(--sommatic-text-primary, #000) !important;

  word-break: break-word;

  &.prose-ui {
    /* Compact, page-matching typography (override prose-ui defaults: base was
       16px / 28px line-height with 1.5rem block gaps — far larger than the
       app's 14.4px body, making responses oversized and overly long).
       NOTE: prose-ui resolves --p-body-font-size from --p-font-size at :root,
       so overriding --p-font-size alone does NOT shrink body text — the already
       substituted 1rem inherits down. Set the real font-size/line-height and
       the --p-body-* vars directly so paragraphs/lists actually match. */
    font-family: var(
      --bs-font-sans-serif,
      system-ui,
      -apple-system,
      'Segoe UI',
      Roboto,
      'Helvetica Neue',
      Arial,
      sans-serif
    ) !important;
    font-size: 0.8rem !important;
    line-height: 1.5 !important;
    --p-body-font-size: 0.8rem !important;
    --p-body-font-height: 1.25rem !important;
    --p-font-size: 0.8rem !important;
    --p-font-height: 1.25rem !important;
    --p-content-gap: 0.65rem !important;
    --p-content-gap-heading: 1.1rem !important;
    --p-content-gap-cluster: 0.35rem !important;
    --p-h1-font-size: 1.05rem !important;
    --p-h1-line-height: 1.4rem !important;
    --p-h2-font-size: 0.95rem !important;
    --p-h2-line-height: 1.3rem !important;
    --p-h3-font-size: 0.875rem !important;
    --p-h3-line-height: 1.25rem !important;
    --p-h4-font-size: 0.8rem !important;
    --p-h4-line-height: 1.2rem !important;

    /* Base Colors */
    --p-color-bg: transparent;
    --p-color-bg-surface1: transparent;
    --p-color-bg-surface2: transparent;
    --p-color-bg-surface1hover: var(--sommatic-bg-hover, rgba(0, 0, 0, 0.05));
    --p-color-bg-surface2hover: var(--sommatic-bg-hover, rgba(0, 0, 0, 0.05));

    /* Text Colors */
    --p-color-text-strong: var(--sommatic-text-primary, #000);
    --p-color-text: var(--sommatic-text-primary, #000);
    --p-color-text-muted: var(--sommatic-text-secondary, #555);
    --p-color-text-xmuted: var(--sommatic-text-tertiary, #777);
    --p-color-text-disabled: var(--sommatic-text-disabled, #999);
    --p-color-text-accent: #5e1c9d; /* Main accent color */

    --p-color-text-note: var(--sommatic-text-primary, #000);
    --p-color-text-info: #004085;
    --p-color-text-warning: #856404;
    --p-color-text-success: #155724;
    --p-color-text-danger: #721c24;

    /* Syntax Highlighting (Light Theme Variables) */
    --p-color-text-syntax1: #d73a49;
    --p-color-text-syntax2: #6f42c1;
    --p-color-text-syntax3: #22863a;
    --p-color-text-syntax4: #005cc5;

    /* Font overrides */
    --p-font-family-mono: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace;

    /* Borders */
    --p-color-border: var(--sommatic-border, rgba(0, 0, 0, 0.1));
    --p-color-border-subtle: var(--sommatic-border, rgba(0, 0, 0, 0.05));

    /* Body Specifics */
    --p-body-color-bg: transparent !important;
    color: var(--p-color-text);

    /* Component Overrides - Colors Only */
    --p-code-block-color-bg: var(--sommatic-bg-muted, #f6f8fa);
    --p-code-block-color-text: var(--p-color-text);
    --p-callout-note-color-bg: var(--sommatic-bg-muted, #f6f8fa);

    /* Inline Code specific overrides (pale chip, not a heavy gray block) */
    --p-inline-code-color-bg: rgba(0, 0, 0, 0.055);

    /* Table Header Overrides (Black) */
    --p-table-th-color-text: var(--sommatic-text-primary, #000);

    pre,
    code,
    .prose-ui-code-block-wrapper {
      font-family: var(--p-font-family-mono) !important;
    }

    /* prose-ui otherwise renders body text with its own font var (Roboto). Force
       every text element to inherit the system stack set above; code/pre keep
       the mono stack from the rule above. */
    p,
    li,
    ul,
    ol,
    h1,
    h2,
    h3,
    h4,
    h5,
    h6,
    blockquote,
    table,
    td,
    th,
    a,
    strong,
    em {
      font-family: inherit !important;
    }

    :not(pre) > code {
      color: var(--sommatic-text-primary, #0d0d0d) !important;
      font-size: 0.82em !important;
      padding: 1px 5px !important;
    }

    pre,
    pre code {
      font-size: 0.75rem !important;
      line-height: 1.45 !important;
    }

    table {
      width: 100% !important;
      margin: 0 !important;
      border-collapse: collapse !important;
      background: transparent !important;
      font-size: 0.75rem !important;
    }

    th,
    td {
      font-size: 0.75rem !important;
      padding: 7px 10px !important;
      border: none !important;
      text-align: left;
      word-break: normal !important;
      overflow-wrap: normal !important;
      vertical-align: top;
    }

    thead th {
      background: rgba(0, 0, 0, 0.035) !important;
      font-weight: 600 !important;
      color: var(--sommatic-text-primary, #374151) !important;
      border-bottom: 1px solid var(--sommatic-border, rgba(0, 0, 0, 0.06)) !important;
      white-space: nowrap;
    }

    tbody tr:nth-child(even) td {
      background: rgba(0, 0, 0, 0.022) !important;
    }

    tbody tr:hover td {
      background: rgba(0, 0, 0, 0.032) !important;
    }

    td {
      max-width: 240px;
    }

    /* Headings Colors (H1-H6) - Map to strong text */
    --p-h1-color: var(--p-color-text-strong);
    --p-h2-color: var(--p-color-text-strong);
    --p-h3-color: var(--p-color-text-strong);
    --p-h4-color: var(--p-color-text-strong);
    --p-h5-color: var(--p-color-text-strong);
    --p-h6-color: var(--p-color-text-strong);

    .hljs-comment,
    .hljs-quote {
      color: var(--p-color-text-muted);
      font-style: italic;
    }
    .hljs-doctag,
    .hljs-keyword,
    .hljs-formula {
      color: var(--p-color-text-syntax3);
    }
    .hljs-section,
    .hljs-name,
    .hljs-selector-tag,
    .hljs-deletion,
    .hljs-subst {
      color: var(--p-color-text-syntax1);
    }
    .hljs-literal {
      color: var(--p-color-text-syntax2);
    }
    .hljs-string,
    .hljs-regexp,
    .hljs-addition,
    .hljs-attribute,
    .hljs-meta-string {
      color: var(--p-color-text-syntax2);
    }
    .hljs-built_in,
    .hljs-class .hljs-title {
      color: var(--p-color-text-syntax4);
    }
    .hljs-attr,
    .hljs-variable,
    .hljs-template-variable,
    .hljs-type,
    .hljs-selector-class,
    .hljs-selector-attr,
    .hljs-selector-pseudo,
    .hljs-number {
      color: var(--p-color-text-syntax1);
    }
    .hljs-symbol,
    .hljs-bullet,
    .hljs-link,
    .hljs-meta,
    .hljs-selector-id,
    .hljs-title {
      color: var(--p-color-text-syntax4);
    }
    .hljs-emphasis {
      font-style: italic;
    }
    .hljs-strong {
      font-weight: bold;
    }

    code[class*='language-'],
    pre[class*='language-'],
    code.hljs {
      text-align: left;
      white-space: pre;
      word-spacing: normal;
      word-break: normal;
      word-wrap: normal;
      tab-size: 4;
      -webkit-hyphens: none;
      hyphens: none;
      background: 0 0;
      line-height: 1.5;
    }

    /* Fix Selectable Text */
    user-select: text !important;
    -webkit-user-select: text !important;
    * {
      user-select: text !important;
      -webkit-user-select: text !important;
    }
  }

  /* Dark mode: the light accent, status and syntax inks and the black-alpha table tints are unreadable on a dark
     surface, so swap them for light counterparts. */
  html[data-bs-theme='dark'] &.prose-ui {
    --p-color-text-accent: #c4b5fd;
    --p-color-text-info: #93c5fd;
    --p-color-text-warning: #fcd34d;
    --p-color-text-success: #86efac;
    --p-color-text-danger: #fca5a5;
    --p-color-text-syntax1: #ff7b72;
    --p-color-text-syntax2: #d2a8ff;
    --p-color-text-syntax3: #7ee787;
    --p-color-text-syntax4: #79c0ff;
    --p-inline-code-color-bg: rgba(255, 255, 255, 0.08);

    thead th {
      background: rgba(255, 255, 255, 0.05) !important;
    }

    tbody tr:nth-child(even) td {
      background: rgba(255, 255, 255, 0.03) !important;
    }

    tbody tr:hover td {
      background: rgba(255, 255, 255, 0.06) !important;
    }
  }

  &&.prose-ui ol:where(:not(.not-prose, .not-prose *)) > li::before,
  &&.prose-ui ul:where(:not(.not-prose, .not-prose *)) > li::before,
  &&.prose-ui li::before {
    content: none !important;
    display: none !important;
    width: 0 !important;
    height: 0 !important;
    border: none !important;
  }
`;

const CodeBlockWrapper = styled.div`
  border-radius: var(--p-border-radius);

  border: 1px solid var(--p-color-border);
  margin-bottom: 1.5em;
  margin-top: 1.5em;
`;

const CodeHeader = styled.div`
  padding: 0.5rem 1rem;
  background: var(--sommatic-bg-muted, rgb(246 248 250));
  font-size: 0.8rem;
  color: var(--p-color-text-muted);
  font-family: var(--p-font-family-mono);

  span {
    font-weight: 600;
  }
`;

const CopyButtonWrapper = styled.button`
  gap: 0.25rem;
`;

// Markdown tables in a 400px panel collapse to unreadable letter-by-letter
// columns. A rounded frame clips the corners (needs overflow:hidden) while an
// inner scroller lets wide tables slide sideways (needs overflow-x:auto).
const TableFrame = styled.div`
  margin: 0.9em 0;
  border: 1px solid var(--sommatic-border, rgba(0, 0, 0, 0.07));
  border-radius: 10px;
  overflow: hidden;
`;

const TableScroll = styled.div`
  width: 100%;
  overflow-x: auto;
`;

const MarkdownTable = ({ node, ...props }) => (
  <TableFrame>
    <TableScroll>
      <table {...props} />
    </TableScroll>
  </TableFrame>
);

const PreContent = styled.pre`
  padding: 0.5rem 1rem;

  background: var(--p-code-block-color-bg);
`;

const blink = keyframes`
  0% {
    opacity: 0.2;
  }
  20% {
    opacity: 1;
  }
  100% {
    opacity: 0.2;
  }
`;

const LoadingDots = styled.span`
  & span {
    animation-name: ${blink};
    animation-duration: 1.4s;
    animation-iteration-count: infinite;
    animation-fill-mode: both;
  }

  & span:nth-child(2) {
    animation-delay: 0.2s;
  }

  & span:nth-child(3) {
    animation-delay: 0.4s;
  }
`;

const StyledCheck = styled(Check)`
  font-size: 16px !important;
`;

const StyledCopyIcon = styled(ContentCopyRounded)`
  font-size: 16px !important;
`;

const preprocessLaTeX = (content) => {
  if (typeof content !== 'string') {
    return content;
  }
  return content
    .replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$') // Replace display math delimiters \[...\] with $$...$$
    .replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$'); // Replace inline math delimiters \(...\) with $...$
};

const CustomPreBlock = ({ children }) => {
  const { labels } = useSommaticLabels('chat');
  const copy = labels.systemResponse;

  const preRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const codeElement = React.Children.toArray(children)[0];
  const className = codeElement?.props?.className || '';
  const match = /language-(\w+)/.exec(className);
  const language = match ? match[1] : 'text';

  const handleCopy = () => {
    if (preRef.current) {
      const text = preRef.current.innerText || '';
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <CodeBlockWrapper className="prose-ui-code-block-wrapper position-relative overflow-hidden">
      <CodeHeader className="code-header d-flex justify-content-between align-items-center">
        <span>{language}</span>
        <CopyButtonWrapper className="d-flex align-items-center bg-transparent border-0 p-0 text-reset" onClick={handleCopy}>
          {copied ? <StyledCheck /> : <StyledCopyIcon />}
          {copied ? copy.copied : copy.copy}
        </CopyButtonWrapper>
      </CodeHeader>
      <div ref={preRef}>
        <PreContent className="m-0 border-0 rounded-0">{children}</PreContent>
      </div>
    </CodeBlockWrapper>
  );
};

function SystemResponse({ children, variant = 'bubble', isSynthesizing = false, isStreaming = false, createdAt }) {
  const { labels } = useSommaticLabels('chat');
  const copy = labels.systemResponse;

  const isString = typeof children === 'string';
  const content = isString ? preprocessLaTeX(children) : children;

  return (
    <section className="d-flex flex-column w-100 justify-content-start">
      <SystemResponseWrapper className="prose-ui w-100 me-auto ms-0 d-block" $variant={variant}>
        {isSynthesizing ? (
          <div className="py-2">
            <LoadingDots>
              {copy.thinking}
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </LoadingDots>
          </div>
        ) : isString ? (
          <ReactMarkdown
            components={{
              ...mdxComponents,
              pre: CustomPreBlock,
              table: MarkdownTable,
            }}
            remarkPlugins={[remarkMath, remarkGfm]}
            rehypePlugins={[rehypeKatex, rehypeHighlight]}
          >
            {content}
          </ReactMarkdown>
        ) : (
          children
        )}
      </SystemResponseWrapper>
      {isStreaming ? (
        <StreamingIndicator startedAt={createdAt} />
      ) : (
        <MessageActions getText={() => (typeof children === 'string' ? children : '')} createdAt={createdAt} align="left" />
      )}
    </section>
  );
}

export default SystemResponse;
