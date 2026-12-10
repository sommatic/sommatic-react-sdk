import React from 'react';

import { blockAnchor } from '../../../cognitiveResource.utils.js';
import { SortableList } from '../../../../shared/sortable/index.js';
import { EXCEPTIONS_BLOCK_ID } from '../models/policy.model.js';
import ContentGroupCard from '../shared/ContentGroupCard.component.jsx';
import PolicyRuleForm from './PolicyRuleForm.component.jsx';
import PolicyRuleRow from './PolicyRuleRow.component.jsx';

// The cases where the rules do not apply: a fixed block of exceptions, each a row edited in place like a rule.
function PolicyExceptions({
  exceptions,
  visibleExceptions,
  isSearching,
  copy,
  format,
  sortableLabels,
  expanded,
  expandedRows,
  focusId,
  onToggle,
  onToggleRow,
  onChange,
  onAdd,
  onOpenEditor,
  onRequestDelete,
}) {
  const count = exceptions.length;
  const toggleLabels = {
    show: format(copy.expandGroup, { name: copy.exceptions }),
    hide: format(copy.collapseGroup, { name: copy.exceptions }),
  };

  const changeException = (id, patch) => onChange(exceptions.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));

  return (
    <ContentGroupCard
      anchorId={blockAnchor(EXCEPTIONS_BLOCK_ID)}
      name={copy.exceptions}
      countLabel={format(count === 1 ? copy.exceptionCountOne : copy.exceptionCountOther, { count })}
      hasRules={count > 0}
      expanded={expanded}
      toggleLabels={toggleLabels}
      nameLabel={copy.exceptions}
      addLabel={copy.addException}
      emptyLabel={copy.emptyExceptions}
      onToggle={onToggle}
      onAdd={onAdd}
    >
      <SortableList
        items={visibleExceptions}
        nameOf={(exception) => exception.name || copy.untitledException}
        onReorder={onChange}
        labels={sortableLabels}
        disabled={isSearching}
        renderItem={({ item, handleProps, isDragging, isOverlay }) => (
          <PolicyRuleRow
            rule={item}
            anchorId={isOverlay ? undefined : blockAnchor(item.id)}
            expanded={Boolean(expandedRows[item.id])}
            compact={isDragging || isOverlay}
            autoFocus={focusId === item.id}
            handleProps={handleProps}
            gripLabel={sortableLabels?.grip}
            nameLabel={copy.exceptionName}
            placeholder={copy.untitledException}
            copy={copy}
            onToggle={() => onToggleRow(item.id)}
            onRename={(name) => changeException(item.id, { name })}
            onOpenEditor={() => onOpenEditor(item)}
            onDelete={() => onRequestDelete(item)}
          >
            <PolicyRuleForm
              draft={item}
              onChange={(next) => changeException(item.id, { statement: next.statement })}
              fieldLabels={copy.exceptionFields}
              copy={copy}
            />
          </PolicyRuleRow>
        )}
      />
    </ContentGroupCard>
  );
}

export default PolicyExceptions;
