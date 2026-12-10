import React, { useState } from 'react';
import { Collapse } from '@mui/material';
import { ExpandMoreOutlined as ExpandIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import DatasetColumnRow from './DatasetColumnRow.component.jsx';
import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { DATASET_SECTION_IDS } from '../models/dataset.model.js';
import { recastColumn, renameRowKey } from './dataset.utils.js';
import { EmptyHint, Section, SectionBody, SectionMeta, SectionTitle, SectionToggle } from './DatasetEditor.styles.js';

const EXPAND_SX = { fontSize: 20, color: 'var(--sommatic-text-secondary, #6B7280)', transition: 'transform 160ms ease' };

/**
 * What each column means: its key, type, rules and description for the AI. The columns themselves come from the
 * sheet, so this section only describes them, folded by default. `onChange({ columns, rows? })` also carries the rows
 * when a key or a type changes, so the data follows its column.
 */
function DatasetSchemaSection({ columns, rows, onChange }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.datasetEditor || {};

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const keys = columns.map((column) => column.key);
  const columnCount = columns.length === 1 ? copy.columnCountOne : format(copy.columnCountOther, { count: columns.length });
  const toggleLabel = open ? copy.hideSchema : copy.showSchema;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const withColumn = (id, patch) => columns.map((column) => (column.id === id ? { ...column, ...patch } : column));

  const updateColumn = (id, patch) => onChange({ columns: withColumn(id, patch) });

  const commitKey = (column, nextKey) =>
    onChange({ columns: withColumn(column.id, { key: nextKey }), rows: renameRowKey(rows, column.key, nextKey) });

  const changeType = (column, type) =>
    onChange({ columns: withColumn(column.id, { type, type_source: 'manual' }), rows: recastColumn(rows, column.key, type) });

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Section id={blockAnchor(DATASET_SECTION_IDS.schema)}>
      <SectionToggle
        type="button"
        aria-expanded={open}
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={() => setOpen(!open)}
      >
        <SectionTitle>{copy.schema}</SectionTitle>
        <span className="d-flex align-items-center gap-2">
          <SectionMeta>{columnCount}</SectionMeta>
          <ExpandIcon sx={{ ...EXPAND_SX, transform: open ? 'rotate(180deg)' : 'none' }} />
        </span>
      </SectionToggle>
      <Collapse in={open}>
        <SectionBody>
          {columns.length === 0 && <EmptyHint>{copy.schemaEmpty}</EmptyHint>}
          {columns.map((column) => (
            <DatasetColumnRow
              key={column.id}
              column={column}
              rows={rows}
              takenKeys={keys.filter((key) => key !== column.key)}
              expanded={expandedId === column.id}
              onToggle={() => setExpandedId((current) => (current === column.id ? null : column.id))}
              onChange={(patch) => updateColumn(column.id, patch)}
              onTypeChange={(type) => changeType(column, type)}
              onKeyCommit={(nextKey) => commitKey(column, nextKey)}
            />
          ))}
        </SectionBody>
      </Collapse>
    </Section>
  );
}

export default DatasetSchemaSection;
