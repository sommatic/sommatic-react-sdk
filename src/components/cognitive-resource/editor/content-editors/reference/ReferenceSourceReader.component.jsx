import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { AddOutlined as AddIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import { cleanQuote, locatorOf, splitByQuery } from './reference.utils.js';

const Reader = styled.section`
  position: relative;
  flex: 1;
  max-height: 56vh;
  overflow-y: auto;
  padding: 6px 28px 20px;
  font-family: 'Source Serif 4', Georgia, serif;
  font-size: 1rem;
  line-height: 1.75;
  color: var(--sommatic-text-primary, #1f2937);

  ::selection {
    background: #dcd3ea;
  }

  mark {
    background: rgba(245, 158, 11, 0.28);
    color: inherit;
    padding: 0;
    border-radius: 2px;
  }
`;

const Heading = styled.h4`
  margin: 18px 0 6px;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  font-family: Inter, system-ui, sans-serif;
`;

const Paragraph = styled.p`
  margin: 0 0 10px;
`;

const QuoteButton = styled.button`
  position: absolute;
  z-index: 2;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: none;
  border-radius: 8px;
  background: #1f2937;
  color: #ffffff;
  font:
    500 0.8rem Inter,
    system-ui,
    sans-serif;
  box-shadow: 0 6px 16px rgba(16, 24, 40, 0.25);
  cursor: pointer;
  white-space: nowrap;
  animation: sommaticQuoteIn 140ms cubic-bezier(0.2, 0, 0, 1);

  @keyframes sommaticQuoteIn {
    from {
      opacity: 0;
      transform: translate(-50%, 4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  &:focus-visible {
    outline: 2px solid #3a2e4f;
    outline-offset: 2px;
  }
`;

const BUTTON_OFFSET_PX = 40;

// The source as readable text. Selecting a passage offers to quote it, with the location of the nearest heading.
function ReferenceSourceReader({ blocks, query, onQuote }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [selection, setSelection] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const readerRef = useRef(null);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const captureSelection = () => {
    const reader = readerRef.current;
    const current = window.getSelection();
    const text = cleanQuote(current?.toString());
    if (!reader || !text || !current.rangeCount) {
      setSelection(null);
      return;
    }

    const range = current.getRangeAt(0);
    if (!reader.contains(range.commonAncestorContainer)) {
      setSelection(null);
      return;
    }

    const startElement = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    const blockIndex = Number(startElement?.closest('[data-block-index]')?.dataset.blockIndex);
    const rect = range.getBoundingClientRect();
    const box = reader.getBoundingClientRect();

    setSelection({
      text,
      locator: Number.isNaN(blockIndex) ? '' : locatorOf(blocks, blockIndex),
      top: Math.max(4, rect.top - box.top + reader.scrollTop - BUTTON_OFFSET_PX),
      left: Math.min(Math.max(rect.left - box.left + rect.width / 2, 80), box.width - 80),
    });
  };

  const quoteSelection = () => {
    onQuote({ quote: selection.text, locator: selection.locator });
    window.getSelection()?.removeAllRanges();
    setSelection(null);
  };

  const renderText = (text) =>
    splitByQuery(text, query).map((part, index) => (part.match ? <mark key={index}>{part.text}</mark> : part.text));

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Reader ref={readerRef} onMouseUp={captureSelection} onKeyUp={captureSelection}>
      {blocks.map((block, index) =>
        block.kind === 'heading' ? (
          <Heading key={block.id} data-block-index={index}>
            {renderText(block.text)}
          </Heading>
        ) : (
          <Paragraph key={block.id} data-block-index={index}>
            {renderText(block.text)}
          </Paragraph>
        ),
      )}
      {selection && (
        <QuoteButton
          type="button"
          style={{ top: selection.top, left: selection.left }}
          onMouseDown={(event) => event.preventDefault()}
          onClick={quoteSelection}
        >
          <AddIcon sx={{ fontSize: 16 }} />
          {copy.quoteSelection}
        </QuoteButton>
      )}
    </Reader>
  );
}

export default ReferenceSourceReader;
