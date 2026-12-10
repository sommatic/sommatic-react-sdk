import React, { useCallback, useState } from 'react';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import { CONTENT_EDITORS } from '../content-editors/contentEditors.registry.js';
import ContentModeToggle from '../content-editors/shared/ContentModeToggle.component.jsx';
import ContentCodeView from '../content-editors/shared/ContentCodeView.component.jsx';
import { textOf, typeNameOf } from '../../cognitiveResource.utils.js';

const TabContainer = styled.section`
  padding: 24px 0;
`;

const VisualPane = styled.div`
  &[hidden] {
    display: none !important;
  }
`;

const EmptyState = styled.article`
  text-align: center;
  padding: 40px 20px;
  background: var(--sommatic-bg-muted, #f9fafb);
  border: 1px dashed var(--sommatic-border-strong, #d1d5db);
  border-radius: 8px;
  color: var(--sommatic-text-tertiary, #9ca3af);
  font-size: 0.85rem;
`;

function CognitiveResourceContentTab({ resource = {}, onChange, renderAppSurface, directory, ui = {} }) {
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.contentTab || {};
  const typeName = typeNameOf(resource.resource_type);
  const typeLabel = labels.types?.[typeName] || textOf(resource.resource_type?.title) || typeName;
  const EditorComponent = CONTENT_EDITORS[typeName];

  const [mode, setMode] = useState('visual');

  const handleContentChange = useCallback(
    (nextContent) => {
      if (!onChange) {
        return;
      }

      onChange({ ...resource, content: nextContent });
    },
    [resource, onChange],
  );

  if (!EditorComponent) {
    return (
      <TabContainer>
        <EmptyState>{typeName ? format(copy.noEditor, { type: typeLabel }) : ui?.noTypeMessage || copy.noType}</EmptyState>
      </TabContainer>
    );
  }

  const modeToggle = <ContentModeToggle mode={mode} onChange={setMode} />;

  const isCodeMode = mode === 'code';

  // The visual editor stays mounted while the code view is open, so an embedded app is not loaded again on the way
  // back; it only resyncs when the code view changed the content.
  return (
    <TabContainer>
      {isCodeMode && (
        <ContentCodeView
          type={typeName}
          typeLabel={typeLabel}
          content={resource.content || {}}
          onChange={handleContentChange}
          title={labels.tabs?.content}
          modeToggle={modeToggle}
        />
      )}
      <VisualPane hidden={isCodeMode}>
        <EditorComponent
          resource={resource}
          content={resource.content || {}}
          onChange={handleContentChange}
          modeToggle={modeToggle}
          renderAppSurface={renderAppSurface}
          directory={directory}
          ui={ui}
        />
      </VisualPane>
    </TabContainer>
  );
}

export default CognitiveResourceContentTab;
