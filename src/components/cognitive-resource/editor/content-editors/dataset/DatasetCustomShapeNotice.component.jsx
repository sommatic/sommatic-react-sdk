import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { TableChartOutlined as TableIcon, WarningAmberOutlined as WarningIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { DATASET_SECTION_IDS } from '../models/dataset.model.js';
import { inferTable } from './dataset.utils.js';
import { Section, SectionBody, SectionHeader, SectionTitle } from './DatasetEditor.styles.js';

const Message = styled.p`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  padding: 10px 12px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--ll-color-warning, #f59e0b) 12%, transparent);
  color: var(--ll-color-warning-dark, #92400e);
  font-size: 0.8rem;
  line-height: 1.45;
`;

const Summary = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: var(--sommatic-text-secondary, #6b7280);
  overflow-wrap: anywhere;
`;

const DialogText = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: var(--sommatic-text-secondary, #4b5563);

  & + & {
    margin-top: 8px;
    font-size: 0.8rem;
  }
`;

const CONVERT_SX = { alignSelf: 'flex-start', textTransform: 'none', color: '#3A2E4F', borderColor: 'rgba(58, 46, 79, 0.4)' };
const CANCEL_SX = { textTransform: 'none', color: 'var(--sommatic-text-secondary, #6B7280)' };
const CONFIRM_SX = { textTransform: 'none', backgroundColor: '#3A2E4F', '&:hover': { backgroundColor: '#2D243E' } };

/**
 * Data of a shape the table editor does not own (for example a registry a workflow reads) is left as written and
 * edited in the code view. When it holds records, it can be turned into a table, only after a confirmation.
 */
function DatasetCustomShapeNotice({ data, onConvert }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.datasetEditor || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const table = useMemo(() => inferTable(data), [data]);

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [confirming, setConfirming] = useState(false);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const summary = Array.isArray(data)
    ? format(copy.customListSummary, { count: data.length })
    : format(copy.customKeysSummary, { keys: Object.keys(data || {}).join(', ') });

  const warning = table?.containerKey ? format(copy.convertWarningKey, { key: table.containerKey }) : copy.convertWarningList;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const convert = () => {
    setConfirming(false);
    onConvert(table.structured_data);
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Section id={blockAnchor(DATASET_SECTION_IDS.custom)}>
      <SectionHeader>
        <SectionTitle>{copy.customStructureTitle}</SectionTitle>
      </SectionHeader>
      <SectionBody>
        <Message>
          <WarningIcon sx={{ fontSize: 16, mt: '1px' }} />
          {copy.customStructure}
        </Message>
        <Summary>{summary}</Summary>
        {table && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<TableIcon sx={{ fontSize: 16 }} />}
            sx={CONVERT_SX}
            onClick={() => setConfirming(true)}
          >
            {copy.convert}
          </Button>
        )}
      </SectionBody>

      {table && (
        <Dialog open={confirming} onClose={() => setConfirming(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
            <WarningIcon sx={{ fontSize: 20, color: '#F59E0B' }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{copy.convertTitle}</span>
          </DialogTitle>
          <DialogContent>
            <DialogText>{format(copy.convertMessage, { columns: table.columns.length, rows: table.rows.length })}</DialogText>
            <DialogText>{warning}</DialogText>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 1.5 }}>
            <Button size="small" sx={CANCEL_SX} onClick={() => setConfirming(false)}>
              {copy.cancel}
            </Button>
            <Button variant="contained" size="small" sx={CONFIRM_SX} onClick={convert}>
              {copy.confirmConvert}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Section>
  );
}

export default DatasetCustomShapeNotice;
