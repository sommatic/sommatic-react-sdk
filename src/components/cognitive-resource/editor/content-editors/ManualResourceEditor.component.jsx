import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';

import { SortableGroups } from '../../../shared/sortable/index.js';
import CognitiveResourceConfirmDialog from '../CognitiveResourceConfirmDialog.component.jsx';
import ContentHeader from './shared/ContentHeader.component.jsx';
import ContentToolbar from './shared/ContentToolbar.component.jsx';
import DescriptionPlaceholder from './shared/DescriptionPlaceholder.component.jsx';
import { manualContentOf, manualStructureOf } from './models/manual.model.js';
import ManualChapter from './manual/ManualChapter.component.jsx';
import ManualSection from './manual/ManualSection.component.jsx';
import ManualFaq from './manual/ManualFaq.component.jsx';
import { newChapter, newSection, replaceById, withoutId } from './manual/manualEditor.helpers.js';
import { Hint } from './manual/ManualEditor.styles.js';

const EMPTY_STRUCTURE = { audience: [], chapters: [], faq: [] };

const Editor = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Chapters = styled.div`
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

const searchable = (text) => (text || '').toString().trim().toLocaleLowerCase();

const contains = (fields, query) => fields.some((field) => searchable(field).includes(query));

// While searching, a section shows when its title, description, prerequisites, procedures, steps or callouts contain the query.
const sectionMatches = (section, query) =>
  contains(
    [
      section.title,
      section.body,
      ...section.prerequisites,
      ...section.procedures.flatMap((procedure) => [
        procedure.title,
        ...procedure.steps.flatMap((step) => [step.text, step.owner, step.expected]),
      ]),
      ...section.callouts.map((callout) => callout.text),
    ],
    query,
  );

const visibleChaptersOf = (chapters, query) =>
  chapters
    .map((chapter) =>
      contains([chapter.title], query)
        ? chapter
        : { ...chapter, sections: chapter.sections.filter((section) => sectionMatches(section, query)) },
    )
    .filter((chapter) => chapter.sections.length > 0 || contains([chapter.title], query));

const sectionCountOf = (structure) => structure.chapters.reduce((total, chapter) => total + chapter.sections.length, 0);

const hasStepText = (procedure) => procedure.steps.some((step) => step.text.trim() || step.owner.trim() || step.expected.trim());

/**
 * The manual editor, with the mechanics of the list, taxonomy and policy editors: one search with expand and collapse
 * all, chapters drawn as cards with their title edited in place, each section a row opened inline to write its body,
 * prerequisites, procedures and callouts, and the questions at the end. Chapters and sections reorder by dragging (a section can move to another
 * chapter); every change stores the structure together with its compiled markdown.
 */
function ManualResourceEditor({ content = {}, onChange, modeToggle, directory, ui = {} }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');
  const copy = labels.manualEditor || {};
  const sortableLabels = labels.sortable || {};

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const structure = useMemo(() => manualStructureOf(content, labels) || EMPTY_STRUCTURE, [content, labels]);
  const [query, setQuery] = useState('');

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [openSectionIds, setOpenSectionIds] = useState(() =>
    sectionCountOf(structure) === 1
      ? new Set([structure.chapters.find((chapter) => chapter.sections.length).sections[0].id])
      : new Set(),
  );
  const [collapsedChapters, setCollapsedChapters] = useState({});
  const [faqExpanded, setFaqExpanded] = useState(false);
  const [focusChapterId, setFocusChapterId] = useState(null);
  const [focusSectionId, setFocusSectionId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const { chapters } = structure;
  const isEmpty = !chapters.length && !structure.faq.length;
  const searchQuery = searchable(query);
  const isSearching = Boolean(searchQuery);
  const visibleChapters = isSearching ? visibleChaptersOf(chapters, searchQuery) : chapters;
  const visibleFaq = isSearching
    ? structure.faq.filter((entry) => contains([entry.question, entry.answer], searchQuery))
    : structure.faq;
  const anyExpanded = chapters.some((chapter) => !collapsedChapters[chapter.id]) || faqExpanded;
  const anyCollapsed = chapters.some((chapter) => collapsedChapters[chapter.id]) || !faqExpanded;
  const chapterNumbers = new Map(chapters.map((chapter, index) => [chapter.id, index + 1]));
  const sectionNumbers = new Map(
    chapters.flatMap((chapter, chapterIndex) =>
      chapter.sections.map((section, sectionIndex) => [section.id, `${chapterIndex + 1}.${sectionIndex + 1}`]),
    ),
  );

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const commit = (changes) => {
    if (!onChange) {
      return;
    }
    const base = content && typeof content === 'object' && !Array.isArray(content) ? content : {};
    onChange({ ...base, ...manualContentOf({ ...structure, ...changes }, labels) });
  };

  const changeChapters = (nextChapters) => commit({ chapters: nextChapters });

  const changeSection = (chapterId, nextSection) =>
    changeChapters(
      chapters.map((chapter) =>
        chapter.id === chapterId ? { ...chapter, sections: replaceById(chapter.sections, nextSection.id, nextSection) } : chapter,
      ),
    );

  const toggleSection = (sectionId) =>
    setOpenSectionIds((current) => {
      const next = new Set(current);
      if (!next.delete(sectionId)) {
        next.add(sectionId);
      }
      return next;
    });

  const toggleChapter = (chapterId) => setCollapsedChapters((previous) => ({ ...previous, [chapterId]: !previous[chapterId] }));

  const setAllExpanded = (isExpanded) => {
    setCollapsedChapters(isExpanded ? {} : Object.fromEntries(chapters.map((chapter) => [chapter.id, true])));
    setFaqExpanded(isExpanded);
  };

  const addChapter = () => {
    const chapter = newChapter();
    setFocusChapterId(chapter.id);
    setQuery('');
    changeChapters([...chapters, chapter]);
  };

  const addSection = (chapterId) => {
    const section = newSection();
    setOpenSectionIds((current) => new Set(current).add(section.id));
    setFocusSectionId(section.id);
    setCollapsedChapters((previous) => ({ ...previous, [chapterId]: false }));
    setQuery('');
    changeChapters(
      chapters.map((chapter) => (chapter.id === chapterId ? { ...chapter, sections: [...chapter.sections, section] } : chapter)),
    );
  };

  const confirmDelete = ({ title, name, message, run }) => setPendingDelete({ title, message: format(message, { name }), run });

  const deleteChapter = (chapter) => {
    const remove = () => changeChapters(withoutId(chapters, chapter.id));
    if (!chapter.title.trim() && !chapter.sections.length) {
      remove();
      return;
    }
    confirmDelete({
      title: copy.deleteChapterTitle,
      name: chapter.title.trim() || copy.untitledChapter,
      message: copy.deleteChapterMessage,
      run: remove,
    });
  };

  const deleteSection = (chapterId, section) => {
    const remove = () =>
      changeChapters(
        chapters.map((chapter) =>
          chapter.id === chapterId ? { ...chapter, sections: withoutId(chapter.sections, section.id) } : chapter,
        ),
      );
    confirmDelete({
      title: copy.deleteSectionTitle,
      name: section.title.trim() || copy.untitledSection,
      message: copy.deleteSectionMessage,
      run: remove,
    });
  };

  const deleteProcedure = (procedure, remove) => {
    if (!procedure.title.trim() && !hasStepText(procedure)) {
      remove();
      return;
    }
    confirmDelete({
      title: copy.deleteProcedureTitle,
      name: procedure.title.trim() || copy.untitledProcedure,
      message: copy.deleteProcedureMessage,
      run: remove,
    });
  };

  const runPendingDelete = () => {
    pendingDelete?.run();
    setPendingDelete(null);
  };

  const renderChapter = ({ group, handleProps, isDragging, isOverlay, isReceiving, children }) => (
    <ManualChapter
      chapter={group}
      number={chapterNumbers.get(group.id)}
      copy={copy}
      gripLabel={sortableLabels.grip}
      format={format}
      handleProps={handleProps}
      compact={isDragging || isOverlay}
      isOverlay={isOverlay}
      isReceiving={isReceiving}
      expanded={isSearching || !collapsedChapters[group.id]}
      canReorder={!isSearching}
      autoFocus={focusChapterId === group.id}
      onToggle={() => toggleChapter(group.id)}
      onChange={(next) => changeChapters(replaceById(chapters, group.id, next))}
      onAddSection={() => addSection(group.id)}
      onDelete={() => deleteChapter(group)}
    >
      {children}
    </ManualChapter>
  );

  const renderSection = ({ item, index, group, handleProps, isDragging, isOverlay }) => {
    const chapterNumber = group ? chapterNumbers.get(group.id) : null;
    const owner = chapters.find((chapter) => chapter.sections.some((section) => section.id === item.id));

    return (
      <ManualSection
        section={item}
        number={chapterNumber ? `${chapterNumber}.${index + 1}` : sectionNumbers.get(item.id)}
        open={openSectionIds.has(item.id)}
        directory={directory}
        copy={copy}
        sortableLabels={sortableLabels}
        format={format}
        handleProps={handleProps}
        compact={isDragging || isOverlay}
        isOverlay={isOverlay}
        autoFocus={focusSectionId === item.id}
        onToggle={() => toggleSection(item.id)}
        onChange={(next) => owner && changeSection(owner.id, next)}
        onDelete={() => owner && deleteSection(owner.id, item)}
        onDeleteProcedure={deleteProcedure}
      />
    );
  };

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Editor>
      <ContentHeader title={ui?.title || labels.tabs?.content} leading={<Hint>{copy.hint}</Hint>} modeToggle={modeToggle} />

      {isEmpty ? (
        <DescriptionPlaceholder label={copy.addChapter} hint={copy.emptyManualHint} onClick={addChapter} />
      ) : (
        <>
          <ContentToolbar
            query={query}
            onQueryChange={setQuery}
            canExpand={!isSearching && anyCollapsed}
            canCollapse={!isSearching && anyExpanded}
            onExpandAll={() => setAllExpanded(true)}
            onCollapseAll={() => setAllExpanded(false)}
            copy={copy}
          />
          {isSearching && visibleChapters.length === 0 && visibleFaq.length === 0 && (
            <Empty>{format(copy.noMatches, { query: query.trim() })}</Empty>
          )}
          <Chapters>
            <SortableGroups
              groups={visibleChapters}
              itemsOf={(chapter) => chapter.sections}
              withItems={(chapter, sections) => ({ ...chapter, sections })}
              nameOf={(entry) => entry?.title || copy.untitledSection}
              onChange={changeChapters}
              renderGroup={renderChapter}
              renderItem={renderSection}
              labels={sortableLabels}
              disabled={isSearching}
            />
          </Chapters>
          {!isSearching && <DescriptionPlaceholder label={copy.addChapter} onClick={addChapter} />}
          {(!isSearching || visibleFaq.length > 0) && (
            <ManualFaq
              faq={structure.faq}
              visibleFaq={visibleFaq}
              isSearching={isSearching}
              expanded={isSearching || faqExpanded}
              copy={copy}
              sortableLabels={sortableLabels}
              format={format}
              onToggle={() => setFaqExpanded(!faqExpanded)}
              onChange={(faq) => commit({ faq })}
            />
          )}
        </>
      )}

      <CognitiveResourceConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.title}
        message={pendingDelete?.message}
        confirmLabel={copy.delete}
        cancelLabel={copy.cancel}
        onConfirm={runPendingDelete}
        onClose={() => setPendingDelete(null)}
      />
    </Editor>
  );
}

export default ManualResourceEditor;
