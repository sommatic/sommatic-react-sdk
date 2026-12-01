import React, { useState } from 'react';
import styled from 'styled-components';
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  OpenInFull as EscalatedIcon,
} from '@mui/icons-material';
import { useSommaticLabels } from '../../i18n/SommaticLocale.context.jsx';

const Container = styled.section`
  background: linear-gradient(135deg, var(--sommatic-bg-muted, #f5f5f5) 0%, var(--sommatic-bg-muted, #ebebeb) 100%);
  border-radius: 12px;
  border: 1px dashed var(--sommatic-border-strong, #bdbdbd);
  margin-bottom: 12px;
  font-family: inherit;
  opacity: 0.7;
`;

const Header = styled.header`
  padding: 10px 16px;
  cursor: pointer;
  user-select: none;
  background-color: color-mix(in srgb, var(--sommatic-bg-surface, #fff) 40%, transparent);
  border-radius: 12px;
  transition: background-color 0.2s;

  &:hover {
    background-color: color-mix(in srgb, var(--sommatic-bg-surface, #fff) 60%, transparent);
  }
`;

const IconWrapper = styled.div`
  color: var(--sommatic-text-tertiary, #9e9e9e);
`;

const Title = styled.h3`
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--sommatic-text-secondary, #757575);
  margin: 0;
`;

const Badge = styled.span`
  font-size: 0.7rem;
  font-weight: 500;
  color: #6c5ce7;
  background-color: rgba(108, 92, 231, 0.1);
  border-radius: 4px;
  padding: 2px 6px;
`;

const Content = styled.div`
  padding: 0 16px 16px 16px;
  border-top: 1px solid var(--sommatic-border, rgba(0, 0, 0, 0.05));
`;

const StateBlock = styled.pre`
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #636e72);
  background-color: rgba(0, 0, 0, 0.03);
  border-radius: 8px;
  padding: 10px 12px;
  margin: 10px 0 0 0;
  max-height: 200px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: 'Roboto Mono', monospace;

  scrollbar-width: thin;
  scrollbar-color: var(--sommatic-border-strong, #bdbdbd) transparent;
`;

const AppEscalatedCard = ({ appSlug, viewState, escalatedTo }) => {
  const { labels, format } = useSommaticLabels('commandCenter');
  const copy = labels.escalatedCard;

  const [isExpanded, setIsExpanded] = useState(false);

  const modeLabel = escalatedTo === 'fullscreen' ? copy.fullscreen : copy.modal;

  return (
    <Container>
      <Header
        className="d-flex align-items-center justify-content-between"
        onClick={() => setIsExpanded((prev) => !prev)}
        role="button"
        aria-expanded={isExpanded}
      >
        <div className="d-flex align-items-center" style={{ gap: '8px' }}>
          <IconWrapper>
            <EscalatedIcon style={{ fontSize: '1.1rem' }} />
          </IconWrapper>
          <Title>{appSlug || copy.appFallback}</Title>
          <Badge>{format(copy.escalatedTo, { mode: modeLabel })}</Badge>
        </div>
        <IconWrapper>
          {isExpanded ? (
            <KeyboardArrowUp style={{ fontSize: '1.2rem' }} />
          ) : (
            <KeyboardArrowDown style={{ fontSize: '1.2rem' }} />
          )}
        </IconWrapper>
      </Header>

      {isExpanded && viewState && (
        <Content>
          <StateBlock>{JSON.stringify(viewState, null, 2)}</StateBlock>
        </Content>
      )}
    </Container>
  );
};

export default AppEscalatedCard;
