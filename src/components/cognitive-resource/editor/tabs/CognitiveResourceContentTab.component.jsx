import React, { useCallback, useEffect } from 'react';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import RichTextResourceEditor from '../content-editors/RichTextResourceEditor.component.jsx';
import ListResourceEditor from '../content-editors/ListResourceEditor.component.jsx';
import TaxonomyResourceEditor from '../content-editors/TaxonomyResourceEditor.component.jsx';
import DocumentResourceEditor from '../content-editors/DocumentResourceEditor.component.jsx';
import ReferenceResourceEditor from '../content-editors/ReferenceResourceEditor.component.jsx';
import DatasetResourceEditor from '../content-editors/DatasetResourceEditor.component.jsx';

const TabContainer = styled.section`
  padding: 24px 0;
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

const EDITOR_MAP = {
  text: RichTextResourceEditor,
  manual: RichTextResourceEditor,
  policy: RichTextResourceEditor,
  list: ListResourceEditor,
  taxonomy: TaxonomyResourceEditor,
  document: DocumentResourceEditor,
  reference: ReferenceResourceEditor,
  dataset: DatasetResourceEditor,
};

function CognitiveResourceContentTab({ resource = {}, onChange, ui = {} }) {
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.contentTab || {};
  const resourceType = resource.resource_type || '';
  const EditorComponent = EDITOR_MAP[resourceType.name];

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
        <EmptyState>
          {resourceType
            ? format(copy.noEditor, { type: labels.types?.[resourceType.name] || resourceType.title })
            : ui?.noTypeMessage || copy.noType}
        </EmptyState>
      </TabContainer>
    );
  }

  return (
    <TabContainer>
      <EditorComponent content={resource.content || {}} onChange={handleContentChange} ui={ui} />
    </TabContainer>
  );
}

export default CognitiveResourceContentTab;
