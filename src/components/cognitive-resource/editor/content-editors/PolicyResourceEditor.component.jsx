import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Button } from '@mui/material';
import { PlayArrowOutlined as TestIcon } from '@mui/icons-material';

import { useSommaticLabels } from '../../../../i18n/SommaticLocale.context.jsx';
import { blockAnchor, blockId } from '../../cognitiveResource.utils.js';
import { SortableGroups } from '../../../shared/sortable/index.js';
import ContentHeader from './shared/ContentHeader.component.jsx';
import ContentToolbar from './shared/ContentToolbar.component.jsx';
import DescriptionPlaceholder from './shared/DescriptionPlaceholder.component.jsx';
import policyModel, { compilePolicy, mergePreset, ruleTagsOf } from './models/policy.model.js';
import PolicyConfirmDialog from './policy/PolicyConfirmDialog.component.jsx';
import PolicyExceptions from './policy/PolicyExceptions.component.jsx';
import ContentGroupCard from './shared/ContentGroupCard.component.jsx';
import PolicyIdentifierDialog from './policy/PolicyIdentifierDialog.component.jsx';
import PolicyRuleDialog from './policy/PolicyRuleDialog.component.jsx';
import PolicyRuleForm from './policy/PolicyRuleForm.component.jsx';
import PolicyRuleRow from './policy/PolicyRuleRow.component.jsx';
import PolicySettingsMenu from './policy/PolicySettingsMenu.component.jsx';
import PolicyStructureDialog from './policy/PolicyStructureDialog.component.jsx';
import PolicyTestDialog from './policy/PolicyTestDialog.component.jsx';
import PolicyTypeChip from './policy/PolicyTypeChip.component.jsx';
import { secondaryButtonSx } from './policy/policy.styles.js';

const Editor = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Groups = styled.div`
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

const withoutKeys = (values, keys) => Object.fromEntries(Object.entries(values || {}).filter(([key]) => !keys.includes(key)));

const searchable = (text) => (text || '').toString().trim().toLocaleLowerCase();

const valuesTextOf = (values) => Object.values(values || {}).flat();

// While searching, a rule or an exception shows when its tag, name, statement, severity, action or a field contains the query.
const matchesQuery = (entry, tag, query) =>
  [tag, entry.name, entry.statement, entry.severity, entry.action, ...valuesTextOf(entry.values)].some((field) =>
    searchable(field).includes(query),
  );

/**
 * The policy editor, with the mechanics of the list and taxonomy editors: groups drawn as cards with their name edited
 * in place, rules and exceptions as rows edited in place with their fields on a panel under them, one search with
 * expand and collapse all, and the quick setup, test and structure controls in the content header. Every change is
 * emitted compiled, so the derived `structured_data.rules` and `text` that the compliance worker reads always match.
 */
function PolicyResourceEditor({ content, onChange, modeToggle }) {
  // -----------------------------------------------------
  // 1. Hooks
  // -----------------------------------------------------
  const { labels, format } = useSommaticLabels('cognitiveResource');

  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const policy = useMemo(
    () => policyModel.normalize(content, labels) || policyModel.normalize(policyModel.empty(), labels),
    [content, labels],
  );
  const [query, setQuery] = useState('');

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [exceptionsExpanded, setExceptionsExpanded] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});
  const [focusId, setFocusId] = useState(null);
  const [editorSession, setEditorSession] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [confirmRequest, setConfirmRequest] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const copy = labels.policyEditor || {};
  const sortableLabels = labels.sortable || {};
  const data = policy.structured_data;
  const { structure, groups, exceptions } = data;
  const tags = ruleTagsOf(data);
  const searchQuery = searchable(query);
  const isSearching = Boolean(searchQuery);
  const visibleGroups = isSearching
    ? groups
        .map((group) =>
          searchable(group.name).includes(searchQuery)
            ? group
            : { ...group, rules: group.rules.filter((rule) => matchesQuery(rule, tags[rule.id], searchQuery)) },
        )
        .filter((group) => group.rules.length > 0 || searchable(group.name).includes(searchQuery))
    : groups;
  const visibleExceptions = isSearching
    ? exceptions.filter((exception) => matchesQuery(exception, null, searchQuery))
    : exceptions;
  const hasEntries = groups.length > 0 || exceptions.length > 0;
  const anyExpanded = groups.some((group) => !collapsedGroups[group.id]) || exceptionsExpanded;
  const anyCollapsed = groups.some((group) => collapsedGroups[group.id]) || !exceptionsExpanded;

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const commit = (patch) => onChange?.(compilePolicy({ ...data, ...patch }, labels));

  const updateRules = (transform) => groups.map((group) => ({ ...group, rules: transform(group.rules, group) }));

  const expandGroup = (groupId) => setCollapsedGroups((previous) => ({ ...previous, [groupId]: false }));

  const toggleGroup = (groupId) => setCollapsedGroups((previous) => ({ ...previous, [groupId]: !previous[groupId] }));

  const toggleRow = (id) => setExpandedRows((previous) => ({ ...previous, [id]: !previous[id] }));

  const openRow = (id) => {
    setExpandedRows((previous) => ({ ...previous, [id]: true }));
    setFocusId(id);
    setQuery('');
  };

  const setAllExpanded = (isExpanded) => {
    setCollapsedGroups(isExpanded ? {} : Object.fromEntries(groups.map((group) => [group.id, true])));
    setExceptionsExpanded(isExpanded);
  };

  const changeRule = (ruleId, patch) =>
    commit({ groups: updateRules((rules) => rules.map((rule) => (rule.id === ruleId ? { ...rule, ...patch } : rule))) });

  const addRule = (groupId) => {
    const severities = structure.severity_values;
    const rule = {
      id: blockId('r'),
      name: '',
      statement: '',
      severity: severities[Math.floor((severities.length - 1) / 2)] || '',
      action: structure.action_values[0] || '',
      values: {},
    };
    if (!groupId) {
      commit({ groups: [...groups, { id: blockId('g'), name: copy.defaultGroup, rules: [rule] }] });
      openRow(rule.id);
      return;
    }
    commit({ groups: updateRules((rules, group) => (group.id === groupId ? [...rules, rule] : rules)) });
    expandGroup(groupId);
    openRow(rule.id);
  };

  const requestDeleteRule = (rule) =>
    setConfirmRequest({
      title: copy.deleteRuleTitle,
      body: format(copy.deleteRuleBody, { name: rule.name || copy.untitledRule }),
      confirm: () => commit({ groups: updateRules((rules) => rules.filter((entry) => entry.id !== rule.id)) }),
    });

  const addGroup = () => {
    const id = blockId('g');
    commit({ groups: [...groups, { id, name: '', rules: [] }] });
    expandGroup(id);
    setFocusId(id);
    setQuery('');
  };

  const renameGroup = (groupId, name) =>
    commit({ groups: groups.map((group) => (group.id === groupId ? { ...group, name } : group)) });

  const deleteGroup = (groupId) => commit({ groups: groups.filter((group) => group.id !== groupId) });

  const requestDeleteGroup = (group) => {
    if (!group.rules.length) {
      deleteGroup(group.id);
      return;
    }
    setConfirmRequest({
      title: copy.deleteGroupTitle,
      body: format(copy.deleteGroupBody, { name: group.name || copy.untitledGroup, count: group.rules.length }),
      confirm: () => deleteGroup(group.id),
    });
  };

  const addException = () => {
    const exception = { id: blockId('x'), name: '', statement: '' };
    commit({ exceptions: [...exceptions, exception] });
    setExceptionsExpanded(true);
    openRow(exception.id);
  };

  const requestDeleteException = (exception) =>
    setConfirmRequest({
      title: copy.deleteExceptionTitle,
      body: format(copy.deleteExceptionBody, { name: exception.name || copy.untitledException }),
      confirm: () => commit({ exceptions: exceptions.filter((entry) => entry.id !== exception.id) }),
    });

  const confirmDelete = () => {
    confirmRequest?.confirm();
    setConfirmRequest(null);
  };

  const openEditor = (kind, entry) =>
    setEditorSession({
      kind,
      id: entry.id,
      title: kind === 'rule' ? copy.editRule : copy.editException,
      draft: { ...entry, values: { ...entry.values } },
    });

  const applyEditor = () => {
    const { kind, id, draft } = editorSession;
    setEditorSession(null);
    if (kind === 'rule') {
      changeRule(id, draft);
      return;
    }
    commit({
      exceptions: exceptions.map((entry) =>
        entry.id === id ? { ...entry, name: draft.name, statement: draft.statement } : entry,
      ),
    });
  };

  const changePreset = (preset) => commit({ preset, structure: mergePreset(structure, preset, labels) });

  // Renamed severity and action values follow into the rules that use them; removed fields take their values along.
  const saveStructure = ({ structure: nextStructure, renames, removedKeys }) => {
    setDialog(null);
    commit({
      structure: nextStructure,
      groups: updateRules((rules) =>
        rules.map((rule) => ({
          ...rule,
          severity: renames.severity[rule.severity] || rule.severity,
          action: renames.action[rule.action] || rule.action,
          values: withoutKeys(rule.values, removedKeys),
        })),
      ),
    });
  };

  const saveIdentifier = (identifier) => {
    setDialog(null);
    commit({ structure: { ...structure, identifier } });
  };

  const renderGroup = ({ group, handleProps, isDragging, isOverlay, isReceiving, children }) => {
    const count = group.rules.length;
    const name = group.name || copy.untitledGroup;
    return (
      <ContentGroupCard
        anchorId={isOverlay ? undefined : blockAnchor(group.id)}
        name={group.name}
        placeholder={copy.untitledGroup}
        countLabel={format(count === 1 ? copy.ruleCountOne : copy.ruleCountOther, { count })}
        hasRules={count > 0}
        expanded={isSearching || !collapsedGroups[group.id]}
        receiving={isReceiving}
        compact={isDragging || isOverlay}
        canReorder={!isSearching}
        autoFocus={focusId === group.id}
        handleProps={handleProps}
        gripLabel={sortableLabels.grip}
        toggleLabels={{ show: format(copy.expandGroup, { name }), hide: format(copy.collapseGroup, { name }) }}
        removeLabel={copy.delete}
        nameLabel={copy.groupName}
        addLabel={copy.addRule}
        emptyLabel={copy.emptyGroup}
        onToggle={() => toggleGroup(group.id)}
        onRename={(nextName) => renameGroup(group.id, nextName)}
        onDelete={() => requestDeleteGroup(group)}
        onAdd={() => addRule(group.id)}
      >
        {children}
      </ContentGroupCard>
    );
  };

  const renderRule = ({ item, handleProps, isDragging, isOverlay }) => (
    <PolicyRuleRow
      rule={item}
      tag={tags[item.id]}
      severityValues={structure.severity_values}
      anchorId={isOverlay ? undefined : blockAnchor(item.id)}
      expanded={Boolean(expandedRows[item.id])}
      compact={isDragging || isOverlay}
      autoFocus={focusId === item.id}
      handleProps={handleProps}
      gripLabel={sortableLabels.grip}
      nameLabel={copy.ruleName}
      placeholder={copy.untitledRule}
      copy={copy}
      onToggle={() => toggleRow(item.id)}
      onRename={(name) => changeRule(item.id, { name })}
      onOpenEditor={() => openEditor('rule', item)}
      onDelete={() => requestDeleteRule(item)}
    >
      <PolicyRuleForm
        draft={item}
        onChange={(next) => changeRule(item.id, next)}
        structure={structure}
        fieldLabels={copy.ruleFields}
        copy={copy}
      />
    </PolicyRuleRow>
  );

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <Editor>
      <ContentHeader
        title={labels.tabs?.content}
        leading={
          <PolicyTypeChip preset={data.preset} copy={copy} onSelect={changePreset} onCustomize={() => setDialog('structure')} />
        }
        actions={
          <>
            <Button
              variant="outlined"
              startIcon={<TestIcon sx={{ fontSize: 16 }} />}
              sx={secondaryButtonSx}
              onClick={() => setDialog('test')}
            >
              {copy.testRules}
            </Button>
            <PolicySettingsMenu
              copy={copy}
              format={format}
              identifier={structure.identifier}
              onCustomize={() => setDialog('structure')}
              onIdentifier={() => setDialog('identifier')}
            />
          </>
        }
        modeToggle={modeToggle}
      />

      {hasEntries && (
        <ContentToolbar
          query={query}
          onQueryChange={setQuery}
          canExpand={!isSearching && anyCollapsed}
          canCollapse={!isSearching && anyExpanded}
          onExpandAll={() => setAllExpanded(true)}
          onCollapseAll={() => setAllExpanded(false)}
          copy={copy}
        />
      )}

      {isSearching && visibleGroups.length === 0 && visibleExceptions.length === 0 && (
        <Empty>{format(copy.noMatches, { query: query.trim() })}</Empty>
      )}

      {groups.length === 0 && !isSearching && (
        <>
          <Empty>{copy.emptyPolicy}</Empty>
          <DescriptionPlaceholder label={copy.addRule} onClick={() => addRule(null)} />
        </>
      )}

      <Groups>
        <SortableGroups
          groups={visibleGroups}
          itemsOf={(group) => group.rules}
          withItems={(group, rules) => ({ ...group, rules })}
          nameOf={(entry) => entry.name || (entry.rules ? copy.untitledGroup : copy.untitledRule)}
          onChange={(nextGroups) => commit({ groups: nextGroups })}
          labels={sortableLabels}
          renderGroup={renderGroup}
          renderItem={renderRule}
          disabled={isSearching}
        />
      </Groups>

      {!isSearching && <DescriptionPlaceholder label={copy.addGroup} onClick={addGroup} />}

      {(!isSearching || visibleExceptions.length > 0) && (
        <PolicyExceptions
          exceptions={exceptions}
          visibleExceptions={visibleExceptions}
          isSearching={isSearching}
          copy={copy}
          format={format}
          sortableLabels={sortableLabels}
          expanded={isSearching || exceptionsExpanded}
          expandedRows={expandedRows}
          focusId={focusId}
          onToggle={() => setExceptionsExpanded(!exceptionsExpanded)}
          onToggleRow={toggleRow}
          onChange={(nextExceptions) => commit({ exceptions: nextExceptions })}
          onAdd={addException}
          onOpenEditor={(exception) => openEditor('exception', exception)}
          onRequestDelete={requestDeleteException}
        />
      )}

      <PolicyRuleDialog
        session={editorSession}
        structure={editorSession?.kind === 'rule' ? structure : null}
        fieldLabels={editorSession?.kind === 'rule' ? copy.ruleFields : copy.exceptionFields}
        copy={copy}
        onChange={(draft) => setEditorSession({ ...editorSession, draft })}
        onClose={() => setEditorSession(null)}
        onApply={applyEditor}
      />
      <PolicyStructureDialog
        open={dialog === 'structure'}
        structure={structure}
        preset={data.preset}
        copy={copy}
        format={format}
        sortableLabels={sortableLabels}
        onClose={() => setDialog(null)}
        onSave={saveStructure}
      />
      <PolicyIdentifierDialog
        open={dialog === 'identifier'}
        identifier={structure.identifier}
        copy={copy}
        format={format}
        onClose={() => setDialog(null)}
        onSave={saveIdentifier}
      />
      <PolicyTestDialog open={dialog === 'test'} structured={data} copy={copy} format={format} onClose={() => setDialog(null)} />
      <PolicyConfirmDialog
        request={confirmRequest}
        copy={copy}
        onCancel={() => setConfirmRequest(null)}
        onConfirm={confirmDelete}
      />
    </Editor>
  );
}

export default PolicyResourceEditor;
