import React, { useCallback } from 'react';
import { CodeEditor } from '@link-loom/react-sdk';
import { TextField, useTheme } from '@mui/material';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

const EditorContainer = styled.section`
  background: var(--sommatic-bg-surface, #ffffff);
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 8px;
  padding: 16px;
`;

function ReferenceResourceEditor({ content = {}, onChange, ui = {} }) {
  const theme = useTheme();
  const { labels } = useSommaticLabels('cognitiveResource');

  const editorTheme = theme?.palette?.mode === 'dark' ? 'vs-dark' : 'vs-light';

  const handleUrlChange = useCallback(
    (value) => {
      if (!onChange) {
        return;
      }

      onChange({
        ...content,
        url: value,
      });
    },
    [content, onChange]
  );

  const handleJsonChange = useCallback(
    (jsonString) => {
      try {
        const parsed = JSON.parse(jsonString);

        onChange({
          ...content,
          format: 'json',
          structured_data: parsed,
        });
      } catch {
        // Invalid JSON
      }
    },
    [content, onChange]
  );

  return (
    <EditorContainer>
      <h6 className="mb-3" style={{ color: 'var(--sommatic-text-primary, #374151)', fontWeight: 600 }}>
        {ui?.title || labels.types?.reference}
      </h6>

      <div className="mb-3">
        <TextField
          label="URL"
          value={content?.url || ''}
          onChange={(e) => handleUrlChange(e.target.value)}
          size="small"
          fullWidth
          placeholder="https://example.com/resource"
        />
      </div>

      <h6 className="mb-2" style={{ fontSize: '0.8rem', color: 'var(--sommatic-text-secondary, #6B7280)', fontWeight: 600 }}>
        {labels.referenceEditor?.structuredData}
      </h6>
      <CodeEditor
        language="json"
        defaultValue={JSON.stringify(content?.structured_data || {}, null, 2)}
        theme={editorTheme}
        height="300px"
        onChange={handleJsonChange}
      />
    </EditorContainer>
  );
}

export default ReferenceResourceEditor;
