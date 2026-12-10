import React, { useLayoutEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
`;

const Title = styled.h6`
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--sommatic-text-primary, #1f2937);
`;

const Actions = styled.section`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

// On the title's line the actions sit next to the switch. When a long title row pushes them onto their own line, that
// line spans the full width: the actions start at the left and the switch keeps the far right.
const TrailingActions = styled(Actions)`
  margin-left: auto;
  ${(props) => (props.$ownLine ? 'flex: 1 1 100%;' : '')}
`;

const ModeToggle = styled.div`
  margin-left: auto;
`;

// The row above every content editor: its title and quick controls on the left, its actions and the visual/code
// switch on the right. Every editor renders it, so the switch is always in the same place.
function ContentHeader({ title, leading, actions, modeToggle }) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [ownLine, setOwnLine] = useState(false);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const leadingRef = useRef(null);
  const trailingRef = useRef(null);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  // Whether the actions would wrap below the title, measured with them at their natural width.
  const measure = () => {
    const leadingNode = leadingRef.current;
    const trailingNode = trailingRef.current;
    if (!leadingNode || !trailingNode) {
      return;
    }
    const header = leadingNode.parentElement;
    const naturalWidth = [...trailingNode.children].reduce((sum, child) => sum + child.offsetWidth, 0);
    const gaps = Math.max(0, trailingNode.children.length - 1) * 8;
    setOwnLine(leadingNode.offsetWidth + 12 + naturalWidth + gaps > header.clientWidth);
  };

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useLayoutEffect(() => {
    measure();
  });

  useLayoutEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Header>
      <Actions ref={leadingRef}>
        {title && <Title>{title}</Title>}
        {leading}
      </Actions>
      <TrailingActions ref={trailingRef} $ownLine={ownLine}>
        {actions}
        {modeToggle && <ModeToggle>{modeToggle}</ModeToggle>}
      </TrailingActions>
    </Header>
  );
}

export default ContentHeader;
