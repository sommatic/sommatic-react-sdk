import React, { useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import ContentHeader from './shared/ContentHeader.component.jsx';
import CustomStructureNotice from './shared/CustomStructureNotice.component.jsx';
import ListItemRow from './list/ListItemRow.component.jsx';
import ListAddInput from './list/ListAddInput.component.jsx';
import ContentSummary, { ContentIntro, countWord } from './shared/ContentSummary.component.jsx';
import ContentToolbar from './shared/ContentToolbar.component.jsx';
import DescriptionDialog from './shared/DescriptionDialog.component.jsx';
import ConfirmDeleteDialog from './shared/ConfirmDeleteDialog.component.jsx';
import { SortableList } from '../../../shared/sortable/index.js';
import { isCustomListContent, listDuplicatesOf, listItemsOf, withListItems } from './models/list.model.js';
import { blockAnchor, blockId } from '../../cognitiveResource.utils.js';

const Editor = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Hint = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: var(--sommatic-text-secondary, #4b5563);
`;

const Items = styled.section`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px;
  border: 1px solid var(--sommatic-border, #e5e7eb);
  border-radius: 12px;
  background: var(--sommatic-bg-surface, #ffffff);
`;

const Empty = styled.p`
  margin: 0;
  padding: 14px 12px;
  font-size: 0.8rem;
  font-style: italic;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

const searchable = (text) => (text || '').trim().toLocaleLowerCase();

// While searching, an item shows when its value, key or description contains the query.
const matchesQuery = (item, query) => [item.value, item.key, item.description].some((field) => searchable(field).includes(query));

function ListResourceEditor({ content = {}, onChange, modeToggle, ui = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.listEditor || {};
  const common = labels.common || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const items = useMemo(() => listItemsOf(content), [content]);
  const duplicates = useMemo(() => listDuplicatesOf(items), [items]);
  const [query, setQuery] = useState('');
  const searchQuery = searchable(query);
  const isSearching = Boolean(searchQuery);
  const visibleItems = useMemo(
    () => (isSearching ? items.filter((item) => matchesQuery(item, searchQuery)) : items),
    [items, isSearching, searchQuery],
  );

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [expanded, setExpanded] = useState({});
  const [descriptionSession, setDescriptionSession] = useState(null);
  const [descriptionRevisions, setDescriptionRevisions] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const sessionCounter = useRef(0);
  const addInputRef = useRef(null);
  const withKeyCount = items.filter((item) => item.key.trim()).length;
  const withDescriptionCount = items.filter((item) => item.description.trim()).length;
  const repeatedCount = Object.keys(duplicates).length;
  const anyExpanded = items.some((item) => expanded[item.id]);
  const anyCollapsed = items.some((item) => !expanded[item.id]);
  const dialogCopy = { ...copy, cancel: common.cancel };

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const nameOf = (item) => item.value.trim() || format(common.itemFallback, { index: items.indexOf(item) + 1 });

  const writeItems = (nextItems) => {
    if (!onChange) {
      return;
    }
    onChange(withListItems(content, nextItems));
  };

  const changeItem = (id, field, value) => {
    writeItems(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const addValues = (values) => {
    const added = values.map((value) => ({ id: blockId('it'), key: '', value, description: '' }));
    writeItems([...items, ...added]);
  };

  const deleteItem = () => {
    if (!pendingDelete) {
      return;
    }
    writeItems(items.filter((item) => item.id !== pendingDelete.id));
    setPendingDelete(null);
  };

  const toggleDetails = (id) => {
    setExpanded((previous) => ({ ...previous, [id]: !previous[id] }));
  };

  const setAllExpanded = (isExpanded) => {
    setExpanded(isExpanded ? Object.fromEntries(items.map((item) => [item.id, true])) : {});
  };

  const openDescription = (item) => {
    sessionCounter.current += 1;
    setDescriptionSession({
      key: `${item.id}-${sessionCounter.current}`,
      id: item.id,
      name: nameOf(item),
      initialValue: item.description,
    });
  };

  const applyDescription = (value) => {
    if (!descriptionSession) {
      return;
    }
    const { id } = descriptionSession;
    changeItem(id, 'description', value);
    setDescriptionRevisions((previous) => ({ ...previous, [id]: (previous[id] || 0) + 1 }));
    setExpanded((previous) => ({ ...previous, [id]: true }));
    setDescriptionSession(null);
  };

  const renderItem = ({ item, handleProps, isDragging, isOverlay }) => (
    <ListItemRow
      item={item}
      index={items.indexOf(item)}
      anchorId={isOverlay ? undefined : blockAnchor(item.id)}
      repeatsIndex={duplicates[item.id]}
      expanded={Boolean(expanded[item.id])}
      compact={isDragging || isOverlay}
      descriptionRevision={descriptionRevisions[item.id] || 0}
      handleProps={handleProps}
      copy={copy}
      sortableLabels={labels.sortable}
      format={format}
      onToggle={() => toggleDetails(item.id)}
      onChange={(field, value) => changeItem(item.id, field, value)}
      onCommit={() => addInputRef.current?.focus()}
      onOpenDescription={() => openDescription(item)}
      onDelete={() => setPendingDelete({ id: item.id, name: nameOf(item) })}
    />
  );

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  if (isCustomListContent(content)) {
    return (
      <Editor>
        <ContentHeader title={ui?.title || labels.tabs?.content} modeToggle={modeToggle} />
        <CustomStructureNotice structuredData={content.structured_data} />
      </Editor>
    );
  }

  return (
    <Editor>
      <ContentHeader title={ui?.title || labels.tabs?.content} modeToggle={modeToggle} />
      <ContentIntro>
        <Hint>{copy.hint}</Hint>
        <ContentSummary
          entries={[
            { key: 'items', count: items.length, label: countWord(items.length, copy.summary?.itemOne, copy.summary?.itemOther) },
            { key: 'keys', count: withKeyCount, label: copy.summary?.withKey },
            { key: 'descriptions', count: withDescriptionCount, label: copy.summary?.withDescription },
            {
              key: 'repeated',
              count: repeatedCount,
              label: countWord(repeatedCount, copy.summary?.repeatedOne, copy.summary?.repeatedOther),
              tone: 'warning',
              hideWhenZero: true,
            },
          ]}
        />
      </ContentIntro>

      {items.length > 0 && (
        <ContentToolbar
          query={query}
          onQueryChange={setQuery}
          canExpand={anyCollapsed}
          canCollapse={anyExpanded}
          onExpandAll={() => setAllExpanded(true)}
          onCollapseAll={() => setAllExpanded(false)}
          copy={copy}
        />
      )}

      <Items aria-label={copy.itemsLabel}>
        {items.length === 0 && <Empty>{copy.empty}</Empty>}
        {isSearching && visibleItems.length === 0 && <Empty>{format(copy.noMatches, { query: query.trim() })}</Empty>}
        <SortableList
          items={visibleItems}
          nameOf={nameOf}
          onReorder={writeItems}
          renderItem={renderItem}
          labels={labels.sortable}
          disabled={isSearching}
        />
      </Items>

      <ListAddInput onAdd={addValues} copy={copy} inputRef={addInputRef} />

      {descriptionSession && (
        <DescriptionDialog
          key={descriptionSession.key}
          editorId="list-description-editor"
          name={descriptionSession.name}
          initialValue={descriptionSession.initialValue}
          copy={dialogCopy}
          format={format}
          onApply={applyDescription}
          onClose={() => setDescriptionSession(null)}
        />
      )}

      {pendingDelete && (
        <ConfirmDeleteDialog
          title={copy.deleteTitle}
          message={copy.deleteConfirm}
          name={pendingDelete.name}
          cancelLabel={common.cancel}
          confirmLabel={copy.delete}
          onCancel={() => setPendingDelete(null)}
          onConfirm={deleteItem}
        />
      )}
    </Editor>
  );
}

export default ListResourceEditor;
