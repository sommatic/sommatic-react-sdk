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

// A section header that folds its section: the whole bar is the button.
export const SectionToggle = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  cursor: pointer;

  &[aria-expanded='true'] {
    border-bottom: 1px solid var(--sommatic-border-subtle, #eef0f4);
    border-radius: 12px 12px 0 0;
  }

  &:hover {
    background: var(--sommatic-bg-muted, #f8f7fb);
  }

  &:focus-visible {
    outline: 2px solid #3a2e4f;
    outline-offset: -2px;
  }
`;

export const SectionTitle = styled.h6`
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--sommatic-text-primary, #1f2937);
`;

export const SectionMeta = styled.span`
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6b7280);
  font-variant-numeric: tabular-nums;
`;

export const SectionBody = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px 14px;
`;

export const EmptyHint = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

export const KeyText = styled.code`
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6b7280);
  background: none;
  padding: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const TypeChip = styled.span`
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  background: var(--sommatic-bg-muted, #f3f4f6);
  color: var(--sommatic-text-primary, #374151);
`;
