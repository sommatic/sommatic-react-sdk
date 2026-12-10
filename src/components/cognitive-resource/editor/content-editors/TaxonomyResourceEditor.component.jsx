import React, { useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import ContentHeader from './shared/ContentHeader.component.jsx';
import CustomStructureNotice from './shared/CustomStructureNotice.component.jsx';
import ContentToolbar from './shared/ContentToolbar.component.jsx';
import TaxonomyCategory from './taxonomy/TaxonomyCategory.component.jsx';
import TaxonomySubcategoryRow from './taxonomy/TaxonomySubcategoryRow.component.jsx';
import ContentSummary, { ContentIntro, countWord } from './shared/ContentSummary.component.jsx';
import DescriptionDialog from './shared/DescriptionDialog.component.jsx';
import DescriptionPlaceholder from './shared/DescriptionPlaceholder.component.jsx';
import ConfirmDeleteDialog from './shared/ConfirmDeleteDialog.component.jsx';
import { SortableGroups } from '../../../shared/sortable/index.js';
import {
  isCustomTaxonomyContent,
  taxonomyCategoriesOf,
  taxonomyDuplicatesOf,
  withTaxonomyCategories,
} from './models/taxonomy.model.js';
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

const Categories = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Empty = styled.p`
  margin: 0;
  padding: 14px 12px;
  font-size: 0.8rem;
  font-style: italic;
  color: var(--sommatic-text-tertiary, #9ca3af);
`;

const subcategoriesOf = (category) => category.subcategories;
const withSubcategories = (category, subcategories) => ({ ...category, subcategories });
const searchable = (text) => text.trim().toLocaleLowerCase();

// While searching, a category shows when its name matches (with all its subcategories) or when some of its
// subcategories match (with only those).
const filterCategories = (categories, query) => {
  if (!query) {
    return categories;
  }
  return categories.flatMap((category) => {
    if (searchable(category.name).includes(query)) {
      return [category];
    }
    const subcategories = category.subcategories.filter((sub) => searchable(sub.name).includes(query));
    return subcategories.length ? [withSubcategories(category, subcategories)] : [];
  });
};

function TaxonomyResourceEditor({ content = {}, onChange, modeToggle, ui = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.taxonomyEditor || {};
  const common = labels.common || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const categories = useMemo(() => taxonomyCategoriesOf(content), [content]);
  const duplicates = useMemo(() => taxonomyDuplicatesOf(categories), [categories]);

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState({});
  const [shownDescriptions, setShownDescriptions] = useState({});
  const [focusId, setFocusId] = useState(null);
  const [descriptionSession, setDescriptionSession] = useState(null);
  const [descriptionRevisions, setDescriptionRevisions] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const sessionCounter = useRef(0);
  const searchQuery = searchable(query);
  const isSearching = Boolean(searchQuery);
  const visibleCategories = useMemo(() => filterCategories(categories, searchQuery), [categories, searchQuery]);
  const categoryById = new Map(categories.map((category, index) => [category.id, { category, index }]));
  const ownerOf = new Map(
    categories.flatMap((category) => category.subcategories.map((sub, index) => [sub.id, { category, index }])),
  );
  const subcategoryCount = categories.reduce((total, category) => total + category.subcategories.length, 0);
  const withoutDescriptionCount = categories.filter((category) => !category.description.trim()).length;
  const repeatedCount = Object.keys(duplicates).length;
  const anyExpanded = categories.some((category) => expanded[category.id]);
  const anyCollapsed = categories.some((category) => !expanded[category.id]);
  const dialogCopy = { ...copy, cancel: common.cancel };

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const categoryNameOf = (category) =>
    category.name.trim() || format(common.categoryFallback, { index: (categoryById.get(category.id)?.index ?? 0) + 1 });

  const subcategoryNameOf = (sub) =>
    sub.name.trim() || format(common.subcategoryFallback, { index: (ownerOf.get(sub.id)?.index ?? 0) + 1 });

  const entryNameOf = (entry) => (categoryById.has(entry.id) ? categoryNameOf(entry) : subcategoryNameOf(entry));

  const writeCategories = (nextCategories) => {
    if (!onChange) {
      return;
    }
    onChange(withTaxonomyCategories(content, nextCategories));
  };

  const updateCategory = (categoryId, patch) => {
    writeCategories(categories.map((category) => (category.id === categoryId ? { ...category, ...patch } : category)));
  };

  const updateSubcategory = (categoryId, subcategoryId, patch) => {
    writeCategories(
      categories.map((category) => {
        if (category.id !== categoryId) {
          return category;
        }
        const subcategories = category.subcategories.map((sub) => (sub.id === subcategoryId ? { ...sub, ...patch } : sub));
        return withSubcategories(category, subcategories);
      }),
    );
  };

  const addCategory = () => {
    const category = { id: blockId('cat'), name: '', description: '', subcategories: [] };
    writeCategories([...categories, category]);
    setQuery('');
    setExpanded((previous) => ({ ...previous, [category.id]: true }));
    setFocusId(category.id);
  };

  const addSubcategory = (categoryId) => {
    const subcategory = { id: blockId('sub'), name: '', description: '' };
    writeCategories(
      categories.map((category) =>
        category.id === categoryId ? withSubcategories(category, [...category.subcategories, subcategory]) : category,
      ),
    );
    setFocusId(subcategory.id);
  };

  const confirmDelete = () => {
    if (!pendingDelete) {
      return;
    }
    const { categoryId, subcategoryId } = pendingDelete;
    setPendingDelete(null);
    if (!subcategoryId) {
      writeCategories(categories.filter((category) => category.id !== categoryId));
      return;
    }
    writeCategories(
      categories.map((category) =>
        category.id === categoryId
          ? withSubcategories(
              category,
              category.subcategories.filter((sub) => sub.id !== subcategoryId),
            )
          : category,
      ),
    );
  };

  // A subcategory dropped into another category opens it, so the moved line stays in sight.
  const reorder = (nextCategories) => {
    const receivers = nextCategories
      .filter((category) => category.subcategories.some((sub) => ownerOf.get(sub.id)?.category.id !== category.id))
      .map((category) => category.id);
    writeCategories(nextCategories);
    if (!receivers.length) {
      return;
    }
    setExpanded((previous) => ({ ...previous, ...Object.fromEntries(receivers.map((id) => [id, true])) }));
  };

  // Folding remounts the inputs of a category, so a pending autofocus is dropped: it only applies to what was just added.
  const toggleCategory = (categoryId) => {
    setFocusId(null);
    setExpanded((previous) => ({ ...previous, [categoryId]: !previous[categoryId] }));
  };

  const setAllExpanded = (isExpanded) => {
    setFocusId(null);
    setExpanded(isExpanded ? Object.fromEntries(categories.map((category) => [category.id, true])) : {});
  };

  const toggleSubcategoryDescription = (subcategoryId) => {
    setShownDescriptions((previous) => ({ ...previous, [subcategoryId]: !previous[subcategoryId] }));
  };

  const openDescription = (category, subcategory = null) => {
    const target = subcategory || category;
    sessionCounter.current += 1;
    setDescriptionSession({
      key: `${target.id}-${sessionCounter.current}`,
      categoryId: category.id,
      subcategoryId: subcategory?.id || null,
      name: subcategory ? subcategoryNameOf(subcategory) : categoryNameOf(category),
      initialValue: target.description,
    });
  };

  const applyDescription = (value) => {
    if (!descriptionSession) {
      return;
    }
    const { categoryId, subcategoryId } = descriptionSession;
    const targetId = subcategoryId || categoryId;
    if (subcategoryId) {
      updateSubcategory(categoryId, subcategoryId, { description: value });
    } else {
      updateCategory(categoryId, { description: value });
    }
    setDescriptionRevisions((previous) => ({ ...previous, [targetId]: (previous[targetId] || 0) + 1 }));
    setDescriptionSession(null);
  };

  const requestCategoryDelete = (category) => {
    setPendingDelete({
      categoryId: category.id,
      subcategoryId: null,
      name: categoryNameOf(category),
      subcategoryCount: category.subcategories.length,
    });
  };

  const requestSubcategoryDelete = (category, subcategory) => {
    setPendingDelete({ categoryId: category.id, subcategoryId: subcategory.id, name: subcategoryNameOf(subcategory) });
  };

  const renderCategory = ({ group, handleProps, isDragging, isOverlay, isReceiving, children }) => {
    const category = isSearching ? categoryById.get(group.id)?.category || group : group;

    return (
      <TaxonomyCategory
        category={category}
        anchorId={isOverlay ? undefined : blockAnchor(group.id)}
        issue={duplicates[group.id]}
        expanded={isSearching || Boolean(expanded[group.id])}
        receiving={isReceiving}
        compact={isDragging || isOverlay}
        canReorder={!isSearching}
        autoFocus={!isOverlay && focusId === group.id}
        descriptionRevision={descriptionRevisions[group.id] || 0}
        handleProps={handleProps}
        copy={copy}
        sortableLabels={labels.sortable}
        format={format}
        onToggle={() => toggleCategory(group.id)}
        onRename={(name) => updateCategory(group.id, { name })}
        onOpenDescription={() => openDescription(category)}
        onChangeDescription={(description) => updateCategory(group.id, { description })}
        onDelete={() => requestCategoryDelete(category)}
        onAddSubcategory={() => addSubcategory(group.id)}
      >
        {children}
      </TaxonomyCategory>
    );
  };

  const renderSubcategory = ({ item, handleProps, isDragging, isOverlay }) => {
    const owner = ownerOf.get(item.id)?.category;

    return (
      <TaxonomySubcategoryRow
        subcategory={item}
        anchorId={isOverlay ? undefined : blockAnchor(item.id)}
        issue={duplicates[item.id]}
        canReorder={!isSearching}
        descriptionShown={Boolean(shownDescriptions[item.id])}
        compact={isDragging || isOverlay}
        autoFocus={!isOverlay && focusId === item.id}
        descriptionRevision={descriptionRevisions[item.id] || 0}
        handleProps={handleProps}
        copy={copy}
        sortableLabels={labels.sortable}
        format={format}
        onRename={(name) => owner && updateSubcategory(owner.id, item.id, { name })}
        onToggleDescription={() => toggleSubcategoryDescription(item.id)}
        onOpenDescription={() => owner && openDescription(owner, item)}
        onChangeDescription={(description) => owner && updateSubcategory(owner.id, item.id, { description })}
        onDelete={() => owner && requestSubcategoryDelete(owner, item)}
      />
    );
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  if (isCustomTaxonomyContent(content)) {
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
            {
              key: 'categories',
              count: categories.length,
              label: countWord(categories.length, copy.summary?.categoryOne, copy.summary?.categoryOther),
            },
            {
              key: 'subcategories',
              count: subcategoryCount,
              label: countWord(subcategoryCount, copy.summary?.subcategoryOne, copy.summary?.subcategoryOther),
            },
            {
              key: 'withoutDescription',
              count: withoutDescriptionCount,
              label: countWord(
                withoutDescriptionCount,
                copy.summary?.withoutDescriptionOne,
                copy.summary?.withoutDescriptionOther,
              ),
              hideWhenZero: true,
            },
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

      <ContentToolbar
        query={query}
        onQueryChange={setQuery}
        canExpand={!isSearching && anyCollapsed}
        canCollapse={!isSearching && anyExpanded}
        onExpandAll={() => setAllExpanded(true)}
        onCollapseAll={() => setAllExpanded(false)}
        copy={copy}
      />

      <Categories>
        {categories.length === 0 && <Empty>{copy.empty}</Empty>}
        {isSearching && visibleCategories.length === 0 && <Empty>{format(copy.noMatches, { query: query.trim() })}</Empty>}
        <SortableGroups
          groups={visibleCategories}
          itemsOf={subcategoriesOf}
          withItems={withSubcategories}
          nameOf={entryNameOf}
          onChange={reorder}
          renderGroup={renderCategory}
          renderItem={renderSubcategory}
          labels={labels.sortable}
          disabled={isSearching}
        />
      </Categories>

      <DescriptionPlaceholder label={copy.addCategory} onClick={addCategory} />

      {descriptionSession && (
        <DescriptionDialog
          key={descriptionSession.key}
          editorId="taxonomy-description-editor"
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
          title={pendingDelete.subcategoryId ? copy.deleteSubcategory : copy.deleteCategory}
          message={copy.deleteConfirm}
          name={pendingDelete.name}
          detail={pendingDelete.subcategoryCount ? format(copy.deleteCascade, { count: pendingDelete.subcategoryCount }) : null}
          cancelLabel={common.cancel}
          confirmLabel={copy.delete}
          onCancel={() => setPendingDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </Editor>
  );
}

export default TaxonomyResourceEditor;
