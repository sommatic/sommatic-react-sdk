import React, { useState } from 'react';
import styled from 'styled-components';
import { IconButton, TextField } from '@mui/material';
import { AddOutlined as AddIcon, DeleteOutlineOutlined as RemoveIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import ReferenceInfoTip from './ReferenceInfoTip.component.jsx';
import { DragHandle, SortableList } from '../../../../shared/sortable/index.js';
import { blockAnchor, blockId } from '../../../cognitiveResource.utils.js';
import { REFERENCE_SECTION_IDS } from '../models/reference.model.js';
import {
  DashedButton,
  EmptyHint,
  Section,
  SectionBody,
  SectionHeader,
  SectionMeta,
  SectionTitle,
} from './ReferenceEditor.styles.js';

const FactRow = styled.article`
  display: grid;
  grid-template-columns: 20px minmax(0, 2fr) minmax(0, 3fr) 32px;
  gap: 8px;
  align-items: center;
  padding: 4px 0;
`;

const CompactFact = styled.article`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 10px 0 4px;
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 8px;
  background: var(--sommatic-bg-surface, #ffffff);
  font-size: 0.8rem;
  color: var(--sommatic-text-primary, #1f2937);

  span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const FactValue = styled.span`
  color: var(--sommatic-text-secondary, #6b7280);
`;

function ReferenceFactsSection({ facts = [], onChange }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [addedId, setAddedId] = useState(null);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const updateFact = (id, patch) => onChange(facts.map((fact) => (fact.id === id ? { ...fact, ...patch } : fact)));

  const addFact = () => {
    const fact = { id: blockId('fact'), label: '', value: '' };
    setAddedId(fact.id);
    onChange([...facts, fact]);
  };

  const removeFact = (id) => onChange(facts.filter((fact) => fact.id !== id));

  const renderFact = ({ item: fact, handleProps, isDragging, isOverlay }) => {
    if (isDragging || isOverlay) {
      return (
        <CompactFact>
          <DragHandle label={labels.sortable?.grip} handleProps={handleProps} alwaysVisible />
          <span>{fact.label || fact.value}</span>
          {fact.label && <FactValue>{fact.value}</FactValue>}
        </CompactFact>
      );
    }

    return (
      <FactRow id={blockAnchor(fact.id)}>
        <DragHandle label={labels.sortable?.grip} handleProps={handleProps} />
        <TextField
          size="small"
          placeholder={copy.factLabelPlaceholder}
          inputProps={{ 'aria-label': copy.factLabel }}
          value={fact.label}
          autoFocus={fact.id === addedId}
          onChange={(event) => updateFact(fact.id, { label: event.target.value })}
        />
        <TextField
          size="small"
          placeholder={copy.factValuePlaceholder}
          inputProps={{ 'aria-label': copy.factValue }}
          value={fact.value}
          onChange={(event) => updateFact(fact.id, { value: event.target.value })}
        />
        <IconButton size="small" aria-label={copy.removeFact} title={copy.removeFact} onClick={() => removeFact(fact.id)}>
          <RemoveIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </FactRow>
    );
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Section id={blockAnchor(REFERENCE_SECTION_IDS.facts)}>
      <SectionHeader>
        <SectionTitle>
          {copy.factsSection}
          <ReferenceInfoTip info={copy.factsInfo} />
        </SectionTitle>
        <SectionMeta>{facts.length === 1 ? copy.factCountOne : format(copy.factCountOther, { count: facts.length })}</SectionMeta>
      </SectionHeader>
      <SectionBody $gap={8}>
        {facts.length === 0 && <EmptyHint>{copy.factsEmpty}</EmptyHint>}
        <SortableList
          items={facts}
          nameOf={(fact) => fact.label || fact.value}
          onReorder={(nextFacts) => onChange(nextFacts)}
          renderItem={renderFact}
          labels={labels.sortable}
        />
        <DashedButton type="button" onClick={addFact}>
          <AddIcon sx={{ fontSize: 16 }} />
          {copy.addFact}
        </DashedButton>
      </SectionBody>
    </Section>
  );
}

export default ReferenceFactsSection;
