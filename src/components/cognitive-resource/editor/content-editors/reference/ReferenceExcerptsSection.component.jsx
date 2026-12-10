import React, { useState } from 'react';
import { AddOutlined as AddIcon } from '@mui/icons-material';
import { useSommaticLabels } from '../../../../../i18n/SommaticLocale.context.jsx';

import ReferenceInfoTip from './ReferenceInfoTip.component.jsx';
import ReferenceExcerptCard from './ReferenceExcerptCard.component.jsx';
import ReferenceExcerptDialog from './ReferenceExcerptDialog.component.jsx';
import { SortableList } from '../../../../shared/sortable/index.js';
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

function ReferenceExcerptsSection({ url, excerpts = [], onChange }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.referenceEditor || {};

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [editingId, setEditingId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const updateExcerpt = (id, patch) =>
    onChange(excerpts.map((excerpt) => (excerpt.id === id ? { ...excerpt, ...patch } : excerpt)));

  const removeExcerpt = (id) => {
    setEditingId((current) => (current === id ? null : current));
    onChange(excerpts.filter((excerpt) => excerpt.id !== id));
  };

  const addExcerpt = (excerpt) => {
    onChange([...excerpts, { id: blockId('excerpt'), ...excerpt }]);
    setDialogOpen(false);
  };

  const renderExcerpt = ({ item: excerpt, handleProps, isDragging, isOverlay }) => (
    <ReferenceExcerptCard
      excerpt={excerpt}
      editing={editingId === excerpt.id}
      compact={isDragging || isOverlay}
      handleProps={handleProps}
      onToggleEdit={() => setEditingId((current) => (current === excerpt.id ? null : excerpt.id))}
      onChange={(patch) => updateExcerpt(excerpt.id, patch)}
      onRemove={() => removeExcerpt(excerpt.id)}
    />
  );

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Section id={blockAnchor(REFERENCE_SECTION_IDS.excerpts)}>
      <SectionHeader>
        <SectionTitle>
          {copy.excerptsSection}
          <ReferenceInfoTip info={copy.excerptsInfo} />
        </SectionTitle>
        <SectionMeta>
          {excerpts.length === 1 ? copy.excerptCountOne : format(copy.excerptCountOther, { count: excerpts.length })}
        </SectionMeta>
      </SectionHeader>
      <SectionBody $gap={10}>
        {excerpts.length === 0 && <EmptyHint>{copy.excerptsEmpty}</EmptyHint>}
        <SortableList
          items={excerpts}
          nameOf={(excerpt) => excerpt.locator || excerpt.quote.slice(0, 60)}
          onReorder={(nextExcerpts) => onChange(nextExcerpts)}
          renderItem={renderExcerpt}
          labels={labels.sortable}
        />
        <DashedButton type="button" onClick={() => setDialogOpen(true)}>
          <AddIcon sx={{ fontSize: 16 }} />
          {copy.quoteFromSource}
        </DashedButton>
      </SectionBody>
      <ReferenceExcerptDialog open={dialogOpen} url={url} onClose={() => setDialogOpen(false)} onAdd={addExcerpt} />
    </Section>
  );
}

export default ReferenceExcerptsSection;
