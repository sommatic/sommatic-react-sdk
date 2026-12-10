import React from 'react';
import styled from 'styled-components';

// The editor's description on the left and its counts on the right, on one line that wraps when it runs out of room.
export const ContentIntro = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px 20px;
  margin-top: -8px;

  & > p {
    margin: 0;
  }
`;

const Summary = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 14px;
  margin: 0;
  font-size: 0.8rem;
`;

const Figure = styled.span`
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  white-space: nowrap;
  color: ${(props) => (props.$tone === 'warning' ? '#92400E' : 'var(--sommatic-text-secondary, #6b7280)')};
`;

const FigureCount = styled.strong`
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: ${(props) => (props.$tone === 'warning' ? '#92400E' : 'var(--sommatic-text-primary, #1f2937)')};
`;

// The word that follows a count: `one` for exactly one, `other` for any other amount.
export const countWord = (count, one, other) => (count === 1 ? one : other);

// Counts of the content as short figures in a row, e.g. "6 items", "3 with key". Entries with `hideWhenZero` only
// show when they count something; `tone: 'warning'` marks a count that needs attention.
function ContentSummary({ entries = [] }) {
  const visible = entries.filter((entry) => !(entry.hideWhenZero && entry.count === 0));

  return (
    <Summary>
      {visible.map((entry) => (
        <Figure key={entry.key} $tone={entry.tone}>
          <FigureCount $tone={entry.tone}>{entry.count}</FigureCount>
          {entry.label}
        </Figure>
      ))}
    </Summary>
  );
}

export default ContentSummary;
