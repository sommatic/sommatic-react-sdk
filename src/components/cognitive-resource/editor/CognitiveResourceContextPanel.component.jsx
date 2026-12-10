import React, { useEffect, useMemo, useState } from 'react';
import { Chip } from '@mui/material';
import {
  ArticleOutlined as ContentIcon,
  InfoOutlined as OverviewIcon,
  AdminPanelSettingsOutlined as GovernanceIcon,
  TuneOutlined as UsageIcon,
  HubOutlined as BindingsIcon,
} from '@mui/icons-material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';
import { blockAnchor, scrollToBlock, textOf, typeNameOf } from '../cognitiveResource.utils.js';
import { outlineOfKnowledgeResourceContent } from '../knowledgeResourceContent.schemas.js';

const PanelContainer = styled.nav`
  padding: 12px;
`;

const NavItem = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 6px;
  background: ${(props) => (props.$active ? '#3A2E4F' : 'transparent')};
  color: ${(props) => (props.$active ? '#ffffff' : 'var(--sommatic-text-secondary, #4B5563)')};
  font-size: 0.8rem;
  font-weight: ${(props) => (props.$active ? 600 : 400)};
  cursor: pointer;
  text-align: left;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: ${(props) => (props.$active ? '#2D243E' : 'var(--sommatic-bg-hover, #f3f4f6)')};
  }
`;

const OutlineList = styled.ul`
  list-style: none;
  margin: 2px 0 6px;
  padding: 0 0 0 18px;
  border-left: 1px solid var(--sommatic-border, #e5e7eb);
  margin-left: 17px;
`;

const OutlineLink = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  background: ${(props) => (props.$active ? 'rgba(58, 46, 79, 0.08)' : 'transparent')};
  color: ${(props) =>
    props.$tone === 'warning'
      ? 'var(--ll-color-warning-dark, #92400E)'
      : props.$active
        ? '#3A2E4F'
        : 'var(--sommatic-text-secondary, #4B5563)'};
  font-size: 0.75rem;
  font-weight: ${(props) => (props.$active ? 600 : 400)};
  text-align: left;
  cursor: pointer;

  span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover {
    background: var(--sommatic-bg-hover, #f3f4f6);
  }
`;

const OutlineCount = styled.span`
  flex-shrink: 0;
  font-size: 0.65rem;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

const SectionLabel = styled.span`
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--sommatic-text-tertiary, #9ca3af);
  font-weight: 600;
  display: block;
  margin: 16px 0 6px 10px;
`;

const SummaryItem = styled.section`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 10px;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6B7280);
`;

const TABS = [
  { key: 'content', icon: ContentIcon },
  { key: 'overview', icon: OverviewIcon },
  { key: 'governance', icon: GovernanceIcon },
  { key: 'usage', icon: UsageIcon },
  { key: 'bindings', icon: BindingsIcon },
];

const flattenOutline = (entries = []) => entries.flatMap((entry) => [entry, ...flattenOutline(entry.children)]);

// The block of the outline that is on screen: the one nearest the top of the content area.
function useVisibleBlock(entries) {
  const [visibleId, setVisibleId] = useState(null);
  const ids = flattenOutline(entries).map((entry) => entry.id).join('|');

  useEffect(() => {
    if (!ids || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const elements = ids
      .split('|')
      .map((id) => document.getElementById(blockAnchor(id)))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (observed) => {
        const topmost = observed
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top)[0];
        if (topmost) {
          setVisibleId(topmost.target.id.replace(blockAnchor(''), ''));
        }
      },
      { rootMargin: '0px 0px -60% 0px' }
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [ids]);

  return visibleId;
}

function OutlineEntries({ entries, activeId, onSelect, goToLabel }) {
  if (!entries?.length) {
    return null;
  }

  return (
    <OutlineList>
      {entries.map((entry) => (
        <li key={entry.id}>
          <OutlineLink
            type="button"
            $active={entry.id === activeId}
            $tone={entry.tone}
            aria-label={goToLabel(entry.label)}
            aria-current={entry.id === activeId ? 'location' : undefined}
            onClick={() => onSelect(entry.id)}
          >
            <span>{entry.label}</span>
            {entry.count !== undefined && <OutlineCount>{entry.count}</OutlineCount>}
          </OutlineLink>
          <OutlineEntries entries={entry.children} activeId={activeId} onSelect={onSelect} goToLabel={goToLabel} />
        </li>
      ))}
    </OutlineList>
  );
}

function CognitiveResourceContextPanel({
  resource = {},
  bindings = [],
  activeTab = 'content',
  onTabChange,
  ui = {},
}) {
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const common = labels.common || {};
  const copy = labels.contextPanel || {};

  const outline = useMemo(
    () => outlineOfKnowledgeResourceContent(typeNameOf(resource.resource_type), resource.content, labels),
    [resource.resource_type, resource.content, labels]
  );
  const visibleId = useVisibleBlock(activeTab === 'content' ? outline : []);

  // Choosing a block opens the content and brings the block into view.
  const goToBlock = (id) => {
    onTabChange?.('content');
    requestAnimationFrame(() => scrollToBlock(id));
  };

  const bindingCount = Array.isArray(bindings) ? bindings.length : 0;
  const tagCount = Array.isArray(resource.tags) ? resource.tags.length : 0;

  return (
    <PanelContainer aria-label={ui?.navigationLabel || copy.navigation}>
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const label = ui?.[`${tab.key}TabLabel`] || labels.tabs?.[tab.key];

        return (
          <React.Fragment key={tab.key}>
            <NavItem $active={activeTab === tab.key} onClick={() => onTabChange && onTabChange(tab.key)}>
              <Icon sx={{ fontSize: 16 }} />
              {label}
            </NavItem>
            {tab.key === 'content' && (
              <OutlineEntries
                entries={outline}
                activeId={activeTab === 'content' ? visibleId : null}
                onSelect={goToBlock}
                goToLabel={(item) => format(labels.outline?.goTo, { item })}
              />
            )}
          </React.Fragment>
        );
      })}

      <SectionLabel>{ui?.summaryLabel || copy.summary}</SectionLabel>
      <SummaryItem>
        <span>{common.tags}</span>
        <Chip label={tagCount} size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
      </SummaryItem>
      <SummaryItem>
        <span>{common.bindings}</span>
        <Chip label={bindingCount} size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
      </SummaryItem>
      {resource.language && (
        <SummaryItem>
          <span>{common.language}</span>
          <span style={{ fontWeight: 500 }}>{textOf(resource.language)}</span>
        </SummaryItem>
      )}
    </PanelContainer>
  );
}

export default CognitiveResourceContextPanel;
