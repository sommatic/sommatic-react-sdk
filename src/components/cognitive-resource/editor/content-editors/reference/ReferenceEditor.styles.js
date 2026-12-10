import styled from 'styled-components';

export const Intro = styled.p`
  margin: -8px 0 16px;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

export const Sections = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const Section = styled.section`
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 12px;
  scroll-margin-top: 16px;
`;

export const SectionHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-bottom: 1px solid var(--sommatic-border-subtle, #eef0f4);
`;

export const SectionTitle = styled.h6`
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--sommatic-text-primary, #1f2937);
`;

export const SectionMeta = styled.span`
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

export const SectionBody = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.$gap || 12}px;
  padding: 14px 16px;
`;

export const EmptyHint = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

export const DashedButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 10px;
  border: 1px dashed var(--sommatic-border-strong, #d1d5db);
  border-radius: 8px;
  background: transparent;
  color: #3a2e4f;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    border-color 120ms ease;

  &:hover {
    border-color: #3a2e4f;
    background: rgba(58, 46, 79, 0.06);
  }

  &:focus-visible {
    outline: 2px solid #3a2e4f;
    outline-offset: 1px;
  }
`;

export const StatusChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 500;
  background: #ecfdf5;
  color: #065f46;
`;

export const LocatorChip = styled.span`
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 500;
  background: rgba(58, 46, 79, 0.08);
  color: #3a2e4f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Quote = styled.blockquote`
  margin: 0;
  font-family: 'Source Serif 4', Georgia, serif;
  font-style: italic;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--sommatic-text-primary, #1f2937);
  ${(props) =>
    props.$singleLine &&
    `
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  `}
`;

// A field name with its info icon, for labels that stay above the field so the icon can be hovered.
export const FieldLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  pointer-events: auto;
`;
