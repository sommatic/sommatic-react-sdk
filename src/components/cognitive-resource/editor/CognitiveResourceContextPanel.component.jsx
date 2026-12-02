import React from 'react';
import { Chip } from '@mui/material';
import { InfoOutlined as InfoOutlinedIcon } from '@mui/icons-material';
import { EditNoteOutlined as EditNoteOutlinedIcon } from '@mui/icons-material';
import { GavelOutlined as GavelOutlinedIcon } from '@mui/icons-material';
import { SettingsOutlined as SettingsOutlinedIcon } from '@mui/icons-material';
import { LinkOutlined as LinkOutlinedIcon } from '@mui/icons-material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../i18n/SommaticLocale.context.jsx';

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
  { key: 'content', icon: EditNoteOutlinedIcon },
  { key: 'overview', icon: InfoOutlinedIcon },
  { key: 'governance', icon: GavelOutlinedIcon },
  { key: 'usage', icon: SettingsOutlinedIcon },
  { key: 'bindings', icon: LinkOutlinedIcon },
];

function CognitiveResourceContextPanel({
  resource = {},
  bindings = [],
  activeTab = 'content',
  onTabChange,
  ui = {},
}) {
  const { labels } = useSommaticLabels('cognitiveResource');
  const common = labels.common || {};
  const copy = labels.contextPanel || {};

  const bindingCount = Array.isArray(bindings) ? bindings.length : 0;
  const tagCount = Array.isArray(resource.tags) ? resource.tags.length : 0;

  return (
    <PanelContainer aria-label={ui?.navigationLabel || copy.navigation}>
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const label = ui?.[`${tab.key}TabLabel`] || labels.tabs?.[tab.key];

        return (
          <NavItem key={tab.key} $active={activeTab === tab.key} onClick={() => onTabChange && onTabChange(tab.key)}>
            <Icon sx={{ fontSize: 16 }} />
            {label}
          </NavItem>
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
          <span style={{ fontWeight: 500 }}>{resource.language}</span>
        </SummaryItem>
      )}
    </PanelContainer>
  );
}

export default CognitiveResourceContextPanel;
