import React, { useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import { KeyboardDoubleArrowLeft as ArrowLeftIcon, KeyboardDoubleArrowRight as ArrowRightIcon } from '@mui/icons-material';

import ResizeHandle from './ResizeHandle.component.jsx';
import { readStoredFlag, readStoredWidth, storeFlag, storeWidth } from './resizablePanel.utils.js';

const RAIL_WIDTH = 44;

const sideBorder = css`
  ${(props) => (props.$side === 'left' ? 'border-right' : 'border-left')}: 1px solid var(--sommatic-border, #e5e7eb);
`;

const Panel = styled.aside`
  position: relative;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: ${(props) => props.$width}px;
  min-height: 0;
  background: var(--sommatic-bg-muted, #f9fafb);
  ${sideBorder}
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  height: 44px;
  padding: 0 6px 0 16px;
  border-bottom: 1px solid var(--sommatic-border, #e5e7eb);
`;

const Title = styled.h2`
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--sommatic-text-primary, #1f2937);
  font-size: 0.8rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const iconButton = css`
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--sommatic-text-secondary, #6b7280);
  cursor: pointer;

  &:hover {
    background: var(--sommatic-bg-hover, #f3f4f6);
    color: var(--sommatic-text-primary, #1f2937);
  }

  &:focus-visible {
    outline: 2px solid var(--sommatic-brand, #3a2e4f);
    outline-offset: 2px;
  }
`;

const CollapseButton = styled.button.attrs({ type: 'button' })`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  ${iconButton}
`;

const Body = styled.section`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
`;

const Rail = styled.aside`
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  width: ${RAIL_WIDTH}px;
  padding-top: 8px;
  background: var(--sommatic-bg-muted, #f9fafb);
  ${sideBorder}
`;

const RailButton = styled.button.attrs({ type: 'button' })`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 32px;
  padding: 8px 0 12px;
  ${iconButton}
`;

const RailLabel = styled.span`
  writing-mode: vertical-rl;
  transform: ${(props) => (props.$side === 'left' ? 'rotate(180deg)' : 'none')};
  font-size: 0.75rem;
  font-weight: 600;
  user-select: none;
`;

/**
 * A side column of an editor: resizable from its inner edge and collapsible to a narrow rail that shows its title.
 * Width and collapse state are remembered per browser (`limits.storageKey`, `collapsedKey`). `labels` names the
 * collapse, expand and resize controls for assistive technology.
 */
function ResizableSidePanel({ side = 'left', title, limits, collapsedKey, labels = {}, children }) {
  const [width, setWidth] = useState(() => readStoredWidth(limits));
  const [collapsed, setCollapsed] = useState(() => readStoredFlag(collapsedKey, false));
  const widthRef = useRef(width);

  const isLeft = side === 'left';
  const CollapseIcon = isLeft ? ArrowLeftIcon : ArrowRightIcon;
  const ExpandIcon = isLeft ? ArrowRightIcon : ArrowLeftIcon;

  const toggleCollapsed = () => {
    storeFlag(collapsedKey, !collapsed);
    setCollapsed(!collapsed);
  };

  const handleResize = (nextWidth) => {
    widthRef.current = nextWidth;
    setWidth(nextWidth);
  };

  if (collapsed) {
    return (
      <Rail $side={side} aria-label={title}>
        <RailButton aria-label={labels.expand} title={labels.expand} onClick={toggleCollapsed}>
          <ExpandIcon sx={{ fontSize: 18 }} />
          <RailLabel $side={side}>{title}</RailLabel>
        </RailButton>
      </Rail>
    );
  }

  return (
    <Panel $side={side} $width={width} aria-label={title}>
      <ResizeHandle
        edge={isLeft ? 'right' : 'left'}
        direction={isLeft ? 1 : -1}
        width={width}
        limits={limits}
        onResize={handleResize}
        onResizeEnd={() => storeWidth(limits, widthRef.current)}
        label={labels.resize}
      />
      <Header>
        <Title>{title}</Title>
        <CollapseButton aria-label={labels.collapse} title={labels.collapse} onClick={toggleCollapsed}>
          <CollapseIcon sx={{ fontSize: 18 }} />
        </CollapseButton>
      </Header>
      <Body>{children}</Body>
    </Panel>
  );
}

export default ResizableSidePanel;
