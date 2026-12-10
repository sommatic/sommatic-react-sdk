import React, { useMemo } from 'react';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import ContentHeader from './shared/ContentHeader.component.jsx';
import DatasetSchemaSection from './dataset/DatasetSchemaSection.component.jsx';
import DatasetDataSection from './dataset/DatasetDataSection.component.jsx';
import DatasetCustomShapeNotice from './dataset/DatasetCustomShapeNotice.component.jsx';
import datasetModel from './models/dataset.model.js';
import { isTableShape } from './dataset/dataset.utils.js';
import { Intro, Sections } from './dataset/DatasetEditor.styles.js';

// A dataset: its schema (columns and what they mean), then its rows in the embedded Sheets app. Data of another
// shape is never rewritten here; it is edited in the code view, or turned into a table on request.
function DatasetResourceEditor({ content = {}, onChange, modeToggle, renderAppSurface, ui = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels } = useSommaticLabels('cognitiveResource');
  const copy = labels.datasetEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const dataset = useMemo(() => datasetModel.normalize(content) || datasetModel.empty(), [content]);
  const data = dataset.structured_data;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const updateTable = (patch) => onChange?.({ ...dataset, structured_data: { ...data, ...patch } });

  const replaceData = (structuredData) => onChange?.({ ...dataset, structured_data: structuredData });

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  const header = <ContentHeader title={ui?.title || labels.tabs?.content} modeToggle={modeToggle} />;

  if (!isTableShape(data)) {
    return (
      <section>
        {header}
        <DatasetCustomShapeNotice data={data} onConvert={replaceData} />
      </section>
    );
  }

  return (
    <section>
      {header}
      <Intro>{copy.intro}</Intro>
      <Sections>
        <DatasetDataSection
          columns={data.columns}
          rows={data.rows}
          renderAppSurface={renderAppSurface}
          onTableChange={updateTable}
        />
        <DatasetSchemaSection columns={data.columns} rows={data.rows} onChange={updateTable} />
      </Sections>
    </section>
  );
}

export default DatasetResourceEditor;
