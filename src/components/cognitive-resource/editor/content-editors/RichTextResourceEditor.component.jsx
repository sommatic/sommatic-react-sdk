import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TextEditor } from '@link-loom/react-sdk';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import ContentHeader from './shared/ContentHeader.component.jsx';
import { blockAnchor, textOf } from '../../cognitiveResource.utils.js';
import { headingIdOf, markdownToHtml, textStatsOf } from './models/text.model.js';

// Only what survives a round trip through markdown: underline, highlight and images have no markdown form here.
const TOOLBAR_OPTIONS = ['undo', 'heading', 'bold', 'italic', 'strike', 'code', 'list', 'blockquote', 'codeBlock', 'link'];
const OUTLINE_HEADINGS = 'h1, h2, h3';

const Canvas = styled.section`
  display: flex;
  flex-direction: column;
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e4e8ef);
  border-radius: 12px;
  overflow: hidden;

  && .simple-editor .tiptap-toolbar {
    border-bottom: 1px solid var(--sommatic-border, #e4e8ef);
  }

  /* The toolbar opens with a spacer that centers it; the design keeps it on the left. */
  && .simple-editor .tiptap-toolbar > :first-child:not(.tiptap-toolbar-group) {
    display: none;
  }

  && .simple-editor .simple-editor-content .tiptap.ProseMirror {
    max-width: 760px;
    padding: 28px 40px 36px;
    font-size: 15px;
    line-height: 1.7;
    color: var(--sommatic-text-primary, #1f2937);
  }

  && .tiptap.ProseMirror h1 {
    font-size: 24px;
    margin: 24px 0 8px;
  }

  && .tiptap.ProseMirror h2 {
    font-size: 20px;
    margin: 22px 0 8px;
  }

  && .tiptap.ProseMirror h3 {
    font-size: 17px;
    margin: 20px 0 6px;
  }

  && .tiptap.ProseMirror > :first-child {
    margin-top: 0;
  }

  && .tiptap.ProseMirror blockquote {
    margin: 0 0 14px;
    padding: 10px 16px;
    border-left: 3px solid #cfc7dd;
    background: #f8f7fb;
    border-radius: 0 8px 8px 0;
    color: var(--sommatic-text-secondary, #374151);
  }

  && .tiptap.ProseMirror blockquote::before {
    display: none;
  }

  && .tiptap.ProseMirror blockquote > p:last-child {
    margin-bottom: 0;
  }

  @media (max-width: 600px) {
    && .simple-editor .simple-editor-content .tiptap.ProseMirror {
      padding: 20px 16px 28px;
    }
  }
`;

const Footer = styled.footer`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-top: 1px solid var(--sommatic-border, #e4e8ef);
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #4b5563);
  font-variant-numeric: tabular-nums;
`;

const Hint = styled.span`
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #4b5563);
`;

// The headings the outline lists, in the order the markdown has them: not inside lists or quotes, and not empty.
const outlineHeadingsOf = (root) =>
  Array.from(root.querySelectorAll(OUTLINE_HEADINGS)).filter(
    (heading) => !heading.closest('li, blockquote') && heading.textContent.trim(),
  );

/**
 * A markdown document edited as rich text on a focused canvas, with its length and reading time below. Every heading
 * on the canvas carries the anchor of its outline entry, so the navigation can scroll to it.
 */
function RichTextResourceEditor({ resource = {}, content = {}, onChange, modeToggle, ui = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format, intlLocale } = useSommaticLabels('cognitiveResource');
  const copy = labels.textEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const text = typeof content?.text === 'string' ? content.text : '';
  const [session, setSession] = useState(0);

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [editor, setEditor] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const emittedRef = useRef(text);
  const seed = useMemo(() => encodeURIComponent(markdownToHtml(text)), [session]);
  const toolbarOptions = (ui?.toolbarOptions || TOOLBAR_OPTIONS).filter((option) => option !== 'image');
  const stats = useMemo(() => textStatsOf(text), [text]);
  const language = textOf(resource?.language);
  const wordForms = copy.words || {};
  const wordCount = format(stats.words === 1 ? wordForms.one : wordForms.other, {
    count: stats.words.toLocaleString(intlLocale),
  });

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const handleModelChange = ({ model }) => {
    const markdown = decodeURIComponent(model);
    if (!onChange || markdown === emittedRef.current) {
      return;
    }
    emittedRef.current = markdown;
    onChange({ ...content, format: 'markdown', text: markdown });
  };

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  // Tiptap owns the text while someone types; a change from elsewhere (code view, restored version) reseeds it.
  useEffect(() => {
    if (text === emittedRef.current) {
      return;
    }
    emittedRef.current = text;
    setSession((current) => current + 1);
  }, [text]);

  // After every render, the n-th outline heading on the canvas gets the anchor of the n-th outline entry. The editor's
  // DOM observer pauses meanwhile, so setting the ids is not read back as an edit.
  useEffect(() => {
    if (!editor || editor.isDestroyed || !editor.view?.dom) {
      return;
    }

    const observer = editor.view.domObserver;
    observer?.stop?.();
    outlineHeadingsOf(editor.view.dom).forEach((heading, index) => {
      const anchor = blockAnchor(headingIdOf(index));
      if (heading.id !== anchor) {
        heading.id = anchor;
      }
    });
    observer?.start?.();
  });

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <section>
      <ContentHeader title={ui?.title || labels.tabs?.content} leading={<Hint>{copy.hint}</Hint>} modeToggle={modeToggle} />
      <Canvas aria-label={copy.canvas}>
        <TextEditor
          key={session}
          id={`knowledge-resource-text-${session}`}
          modelraw={seed}
          onModelChange={handleModelChange}
          onEditorReady={setEditor}
          outputFormat="markdown"
          syncMode="uncontrolled"
          toolbarOptions={toolbarOptions}
          minRows={15}
          autoGrow
        />
        <Footer>
          <span>
            {wordCount}
            {stats.minutes > 0 && ` · ${format(copy.readingTime, { minutes: stats.minutes })}`}
          </span>
          <span>{[copy.format, language].filter(Boolean).join(' · ')}</span>
        </Footer>
      </Canvas>
    </section>
  );
}

export default RichTextResourceEditor;
