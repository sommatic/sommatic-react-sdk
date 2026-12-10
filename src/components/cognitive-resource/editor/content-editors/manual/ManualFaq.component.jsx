import React, { useState } from 'react';

import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { SortableList } from '../../../../shared/sortable/index.js';
import { FAQ_BLOCK_ID } from '../models/manual.model.js';
import ContentGroupCard from '../shared/ContentGroupCard.component.jsx';
import ManualFaqItem from './ManualFaqItem.component.jsx';
import { countLabel, newQuestion, replaceById, withoutId } from './manualEditor.helpers.js';

// The questions at the end of the manual, in a fixed block like a policy's exceptions. Each one opens its answer inline
// with its notes button; they reorder by dragging their grip. While searching, only `visibleFaq` shows and nothing drags.
function ManualFaq({ faq, visibleFaq, isSearching, expanded, copy, sortableLabels, format, onToggle, onChange }) {
  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [openIds, setOpenIds] = useState(() => new Set());
  const [focusId, setFocusId] = useState(null);

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const toggle = (id) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });

  const addQuestion = () => {
    const question = newQuestion();
    setOpenIds((current) => new Set(current).add(question.id));
    setFocusId(question.id);
    onChange([...faq, question]);
    if (!expanded) {
      onToggle();
    }
  };

  const renderQuestion = ({ item, handleProps, isDragging, isOverlay }) => (
    <ManualFaqItem
      item={item}
      open={openIds.has(item.id)}
      copy={copy}
      sortableLabels={sortableLabels}
      format={format}
      handleProps={handleProps}
      compact={isDragging || isOverlay}
      isOverlay={isOverlay}
      autoFocus={item.id === focusId}
      onToggle={() => toggle(item.id)}
      onChange={(next) => onChange(replaceById(faq, item.id, next))}
      onDelete={() => onChange(withoutId(faq, item.id))}
    />
  );

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <ContentGroupCard
      anchorId={blockAnchor(FAQ_BLOCK_ID)}
      name={copy.faqTitle}
      countLabel={countLabel(format, copy.questionCount, faq.length)}
      hasRules={faq.length > 0}
      expanded={expanded}
      toggleLabels={{
        show: format(copy.expandBlock, { name: copy.faqTitle }),
        hide: format(copy.collapseBlock, { name: copy.faqTitle }),
      }}
      nameLabel={copy.faqTitle}
      addLabel={copy.addQuestion}
      emptyLabel={copy.faqEmpty}
      onToggle={onToggle}
      onAdd={addQuestion}
    >
      <SortableList
        items={visibleFaq}
        nameOf={(entry) => entry?.question || copy.untitledQuestion}
        onReorder={onChange}
        renderItem={renderQuestion}
        labels={sortableLabels}
        disabled={isSearching}
      />
    </ContentGroupCard>
  );
}

export default ManualFaq;
