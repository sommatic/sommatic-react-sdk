import React from 'react';
import styled from 'styled-components';
import { TextEditor } from '@link-loom/react-sdk';

import { encodedHtmlOf } from './description.markdown.js';

const INLINE_TOOLBAR = ['heading', 'bold', 'italic', 'underline', 'strike', 'code', 'list', 'blockquote', 'codeBlock'];

const Frame = styled.section`
  border: 1px solid var(--sommatic-border-strong, #d1d5db);
  border-radius: 8px;
  background: var(--sommatic-bg-surface, #ffffff);
  padding: 4px 8px;
  min-height: 60px;
`;

const Hint = styled.span`
  display: block;
  margin-top: 4px;
  font-size: 0.7rem;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

// A description edited in place. The editor owns its text while it is open (`syncMode="uncontrolled"`), so typing never
// resets the cursor; it opens again from the stored markdown when it is remounted.
function DescriptionEditor({ id, value = '', onChange, hint, minRows = 2 }) {
  const handleModelChange = ({ model }) => {
    const nextValue = decodeURIComponent(model);
    if (nextValue === value) {
      return;
    }
    onChange(nextValue);
  };

  return (
    <div>
      <Frame>
        <TextEditor
          id={id}
          modelraw={encodedHtmlOf(value)}
          outputFormat="markdown"
          syncMode="uncontrolled"
          onModelChange={handleModelChange}
          minRows={minRows}
          maxRows={10}
          toolbarOptions={INLINE_TOOLBAR}
        />
      </Frame>
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}

export default DescriptionEditor;
