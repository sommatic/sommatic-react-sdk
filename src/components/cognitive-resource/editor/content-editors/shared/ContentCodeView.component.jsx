import React, { useState } from 'react';
import styled from 'styled-components';
import { useTheme } from '@mui/material';
import { CheckCircleOutline as ValidIcon, ErrorOutline as InvalidIcon } from '@mui/icons-material';
import { CodeEditor } from '@link-loom/react-sdk';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import ContentHeader from './ContentHeader.component.jsx';
import { parseKnowledgeResourceJson } from '../../../knowledgeResourceContent.schemas.js';

const Hint = styled.p`
  margin: 0 0 12px;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #6b7280);
`;

const Status = styled.p`
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  font-size: 0.8rem;
  color: ${(props) => (props.$valid ? '#299E9C' : 'var(--ll-color-error-dark, #9F1239)')};
`;

const statusOf = (result, copy, format, typeLabel) => {
  if (result.success) {
    return copy.validJson;
  }
  if (result.reason === 'invalid-shape') {
    return format(copy.invalidShape, { type: typeLabel });
  }
  return result.line ? format(copy.invalidJson, { line: result.line, column: result.column }) : copy.invalidJsonGeneric;
};

/**
 * The whole content as JSON. The text opens once from the current content and is never rewritten while typing, so
 * the cursor stays put; each valid edit is applied, and an invalid one is explained instead of being dropped.
 */
function ContentCodeView({ type, typeLabel, content = {}, onChange, title, modeToggle }) {
  const theme = useTheme();
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.contentShell || {};

  const [initialText] = useState(() => JSON.stringify(content, null, 2));
  const [result, setResult] = useState({ success: true });

  const handleChange = (text) => {
    const parsed = parseKnowledgeResourceJson(type, text ?? '', labels);
    setResult(parsed);
    if (parsed.success) {
      onChange(parsed.content);
    }
  };

  return (
    <section>
      <ContentHeader title={title} modeToggle={modeToggle} />
      <Hint>{copy.codeHint}</Hint>
      <CodeEditor
        language="json"
        defaultValue={initialText}
        onChange={handleChange}
        height="480px"
        theme={theme.palette.mode === 'dark' ? 'vs-dark' : 'vs-light'}
        options={{ minimap: { enabled: false } }}
      />
      <Status $valid={result.success} role="status">
        {result.success ? <ValidIcon sx={{ fontSize: 16 }} /> : <InvalidIcon sx={{ fontSize: 16 }} />}
        {statusOf(result, copy, format, typeLabel)}
      </Status>
    </section>
  );
}

export default ContentCodeView;
