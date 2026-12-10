import React, { useMemo } from 'react';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import ContentHeader from './shared/ContentHeader.component.jsx';
import ReferenceSourceSection from './reference/ReferenceSourceSection.component.jsx';
import ReferenceFactsSection from './reference/ReferenceFactsSection.component.jsx';
import ReferenceExcerptsSection from './reference/ReferenceExcerptsSection.component.jsx';
import referenceModel from './models/reference.model.js';
import { Intro, Sections } from './reference/ReferenceEditor.styles.js';

// A reference: the source (by URL, with a preview of the page), the excerpts the AI quotes from it and its key facts.
function ReferenceResourceEditor({ content = {}, onChange, modeToggle, ui = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const reference = useMemo(() => referenceModel.normalize(content) || referenceModel.empty(), [content]);
  const data = reference.structured_data;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const updateData = (patch) => onChange?.({ ...reference, structured_data: { ...data, ...patch } });

  const updateUrl = (url) => onChange?.({ ...reference, url });

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <section>
      <ContentHeader title={ui?.title || labels.tabs?.content} modeToggle={modeToggle} />
      <Intro>{copy.intro}</Intro>
      <Sections>
        <ReferenceSourceSection url={reference.url} data={data} onUrlChange={updateUrl} onDataChange={updateData} />
        <ReferenceExcerptsSection
          url={reference.url}
          excerpts={data.excerpts}
          onChange={(excerpts) => updateData({ excerpts })}
        />
        <ReferenceFactsSection facts={data.facts} onChange={(facts) => updateData({ facts })} />
      </Sections>
    </section>
  );
}

export default ReferenceResourceEditor;
