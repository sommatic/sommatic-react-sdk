import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import AppSurfaceFrame from '../shared/AppSurfaceFrame.component.jsx';
import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { DATASET_SECTION_IDS } from '../models/dataset.model.js';
import { readSheetOutput, sheetInputOf, sheetSignatureOf } from './dataset.utils.js';
import { Section, SectionBody, SectionHeader, SectionMeta, SectionTitle } from './DatasetEditor.styles.js';

const SHEETS_SLUG = 'stoneos-sheets';
const SHEET_OPTIONS = {
  chrome: 'minimal',
  columns_editable: true,
  editable: true,
  exportable: true,
  allow_add_rows: true,
  allow_delete_rows: true,
};

const sheetPayloadOf = (columns, rows) => ({ ...sheetInputOf(columns, rows), options: SHEET_OPTIONS });

/**
 * The dataset, built in the embedded Sheets app: its columns and its rows both come from the sheet. The sheet opens
 * once and keeps its session while people work; it reopens only when the table changes from outside it (the code
 * view, an import or a restored version), never for a column's details.
 */
function DatasetDataSection({ columns, rows, renderAppSurface, onTableChange }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.datasetEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const signature = sheetSignatureOf(columns, rows);
  const [sheet, setSheet] = useState(() => ({ revision: 0, payload: sheetPayloadOf(columns, rows) }));

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const sheetSignatureRef = useRef(signature);
  const columnsRef = useRef(columns);
  columnsRef.current = columns;
  const tableHandlerRef = useRef(onTableChange);
  tableHandlerRef.current = onTableChange;
  const openedIdsRef = useRef([]);
  openedIdsRef.current = sheet.payload.columns.map((column) => column.key);
  const rowCount = rows.length === 1 ? copy.rowCountOne : format(copy.rowCountOther, { count: rows.length });

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const handleSheetOutput = useCallback((payload) => {
    if (!Array.isArray(payload?.data) && !Array.isArray(payload?.rows)) {
      return;
    }
    const table = readSheetOutput(payload, columnsRef.current, openedIdsRef.current);
    sheetSignatureRef.current = sheetSignatureOf(table.columns, table.rows);
    tableHandlerRef.current(table);
  }, []);

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    if (signature === sheetSignatureRef.current) {
      return;
    }
    sheetSignatureRef.current = signature;
    setSheet((current) => ({ revision: current.revision + 1, payload: sheetPayloadOf(columns, rows) }));
  }, [signature]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Section id={blockAnchor(DATASET_SECTION_IDS.data)}>
      <SectionHeader>
        <SectionTitle>{copy.data}</SectionTitle>
        <SectionMeta>{rowCount}</SectionMeta>
      </SectionHeader>
      <SectionBody>
        <AppSurfaceFrame
          key={sheet.revision}
          renderAppSurface={renderAppSurface}
          appSlug={SHEETS_SLUG}
          appName={copy.sheetName}
          launchMode="task"
          routePath="/"
          inputPayload={sheet.payload}
          onOutput={handleSheetOutput}
          onDraft={handleSheetOutput}
        />
      </SectionBody>
    </Section>
  );
}

export default DatasetDataSection;
