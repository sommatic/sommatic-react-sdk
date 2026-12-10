import React from 'react';
import styled from 'styled-components';
import { AppsOutlined as AppIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

const Frame = styled.section`
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 10px;
  overflow: hidden;
  background: var(--sommatic-bg-surface, #ffffff);
  /* A grid row gives the app host a definite height to fill (its height: 100%), and still grows with the app. */
  display: grid;
  grid-template-rows: minmax(${(props) => props.$minHeight}px, auto);
`;

const Unavailable = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 20px;
  color: var(--sommatic-text-secondary, #6b7280);
  font-size: 0.85rem;
`;

/**
 * A Link Loom app rendered inside the editor, scoped to this resource. The host decides how apps run
 * (`renderAppSurface`); without one, the editor says so and the code view stays available.
 */
function AppSurfaceFrame({
  renderAppSurface,
  appSlug,
  appName,
  launchMode = 'task',
  routePath = '/',
  inputPayload,
  onOutput,
  onDraft,
  minHeight = 420,
}) {
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.appSurface || {};

  if (!renderAppSurface) {
    return (
      <Frame $minHeight={0}>
        <Unavailable>
          <AppIcon sx={{ fontSize: 18 }} />
          {format(copy.unavailable, { app: appName || appSlug })}
        </Unavailable>
      </Frame>
    );
  }

  return (
    <Frame $minHeight={minHeight}>{renderAppSurface({ appSlug, launchMode, routePath, inputPayload, onOutput, onDraft })}</Frame>
  );
}

export default AppSurfaceFrame;
