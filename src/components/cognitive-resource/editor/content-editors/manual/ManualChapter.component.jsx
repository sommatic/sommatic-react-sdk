import React from 'react';

import { blockAnchor } from '../../../cognitiveResource.utils.js';
import ContentGroupCard from '../shared/ContentGroupCard.component.jsx';
import { countLabel } from './manualEditor.helpers.js';

// A chapter, drawn like a policy group: its number, its title edited in place, its sections (`children`, sortable across
// chapters) and their add control.
function ManualChapter({
  chapter,
  number,
  copy,
  gripLabel,
  format,
  handleProps,
  compact,
  isOverlay,
  isReceiving,
  expanded,
  canReorder,
  autoFocus,
  onToggle,
  onChange,
  onAddSection,
  onDelete,
  children,
}) {
  const name = chapter.title.trim() || copy.untitledChapter;

  return (
    <ContentGroupCard
      anchorId={isOverlay ? undefined : blockAnchor(chapter.id)}
      ordinal={`${number}.`}
      name={chapter.title}
      placeholder={copy.chapterTitle}
      countLabel={countLabel(format, copy.sectionCount, chapter.sections.length)}
      hasRules={chapter.sections.length > 0}
      expanded={expanded}
      receiving={isReceiving}
      compact={compact}
      canReorder={canReorder}
      autoFocus={autoFocus}
      handleProps={handleProps}
      gripLabel={gripLabel}
      toggleLabels={{ show: format(copy.expandBlock, { name }), hide: format(copy.collapseBlock, { name }) }}
      removeLabel={copy.removeChapter}
      nameLabel={copy.chapterTitle}
      addLabel={copy.addSection}
      onToggle={onToggle}
      onRename={(title) => onChange({ ...chapter, title })}
      onDelete={onDelete}
      onAdd={onAddSection}
    >
      {children}
    </ContentGroupCard>
  );
}

export default ManualChapter;
