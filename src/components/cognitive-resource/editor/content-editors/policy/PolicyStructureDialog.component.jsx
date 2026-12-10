import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Button, Collapse, IconButton } from '@mui/material';
import { AddOutlined as AddIcon, EditOutlined as EditIcon, ExpandLessOutlined as CollapseIcon } from '@mui/icons-material';

import { blockId } from '../../../cognitiveResource.utils.js';
import { SortableList } from '../../../../shared/sortable/index.js';
import { fieldKeyOf } from '../models/policy.model.js';
import PolicyDialog from './PolicyDialog.component.jsx';
import PolicyCustomFieldRow from './PolicyCustomFieldRow.component.jsx';
import PolicyIdentifierSettings from './PolicyIdentifierSettings.component.jsx';
import PolicyValueListEditor from './PolicyValueListEditor.component.jsx';
import { Hint, Pill, SectionLabel, primaryButtonSx, secondaryButtonSx } from './policy.styles.js';

const BaseRow = styled.div.attrs({ className: 'd-flex align-items-center' })`
  gap: 10px;
  min-height: 40px;
  padding: 4px 4px 4px 24px;
  font-size: 13px;
`;

const BaseName = styled.span`
  flex: 0 0 160px;
  font-weight: 500;
  color: var(--sommatic-text-primary, #1f2937);
`;

const BaseType = styled.span.attrs({ className: 'd-flex flex-wrap' })`
  flex: 1;
  min-width: 0;
  gap: 4px;
  color: var(--sommatic-text-secondary, #4b5563);
`;

const ValuesPanel = styled.div`
  padding-left: 24px;
`;

const entriesOf = (values) => values.map((value) => ({ id: blockId('v'), value, original: value }));

const valuesOf = (entries) => [...new Set(entries.map((entry) => entry.value.trim()).filter(Boolean))];

const renamesOf = (entries) =>
  entries.reduce((renames, entry) => {
    const value = entry.value.trim();
    return entry.original && value && value !== entry.original ? { ...renames, [entry.original]: value } : renames;
  }, {});

const draftOf = (structure) => ({
  fields: structure.fields.map((field) => ({ ...field, options: [...field.options], isNew: false })),
  severities: entriesOf(structure.severity_values),
  actions: entriesOf(structure.action_values),
  identifier: { ...structure.identifier },
});

/**
 * The structure every rule follows: the base fields with their severity and action values, the custom fields (each
 * one's settings open inline under it) and the rule identifier. Nothing changes until Save, which hands back
 * `{ structure, renames: { severity, action }, removedKeys }`.
 */
function PolicyStructureDialog({ open, structure, preset, copy, format, sortableLabels, onClose, onSave }) {
  // -----------------------------------------------------
  // 2. Models / State
  // -----------------------------------------------------
  const [draft, setDraft] = useState(() => draftOf(structure));

  // -----------------------------------------------------
  // 3. UI States
  // -----------------------------------------------------
  const [openValues, setOpenValues] = useState(null);
  const [openFieldId, setOpenFieldId] = useState(null);

  // -----------------------------------------------------
  // 4. Configs / Constants
  // -----------------------------------------------------
  const labels = copy.structure || {};
  const valueLists = [
    { key: 'severities', name: copy.ruleFields?.severity, tone: true },
    { key: 'actions', name: copy.ruleFields?.action, tone: false },
  ];

  // -----------------------------------------------------
  // 5. Component Functions
  // -----------------------------------------------------
  const setDraftKey = (key, value) => setDraft((previous) => ({ ...previous, [key]: value }));

  const updateField = (nextField) =>
    setDraftKey(
      'fields',
      draft.fields.map((field) => (field.id === nextField.id ? nextField : field)),
    );

  const removeField = (id) =>
    setDraftKey(
      'fields',
      draft.fields.filter((field) => field.id !== id),
    );

  const addField = () => {
    const field = { id: blockId('f'), key: '', label: '', type: 'text', options: [], ai_visible: true, isNew: true };
    setDraftKey('fields', [...draft.fields, field]);
    setOpenFieldId(field.id);
  };

  const toneOf = (index) => ['critical', 'major'][index] || 'neutral';

  const save = () => {
    const takenKeys = structure.fields.map((field) => field.key);
    const fields = draft.fields.map(({ isNew, ...field }) => {
      const label = field.label.trim() || labels.newField;
      const key = isNew ? fieldKeyOf(label, takenKeys) : field.key;
      takenKeys.push(key);
      return { ...field, key, label, options: field.type === 'select' ? field.options : [] };
    });
    const severities = valuesOf(draft.severities);
    const actions = valuesOf(draft.actions);

    onSave({
      structure: {
        fields,
        severity_values: severities.length ? severities : structure.severity_values,
        action_values: actions.length ? actions : structure.action_values,
        identifier: { ...draft.identifier, prefix: draft.identifier.prefix.trim() },
      },
      renames: { severity: renamesOf(draft.severities), action: renamesOf(draft.actions) },
      removedKeys: structure.fields.map((field) => field.key).filter((key) => !fields.some((field) => field.key === key)),
    });
  };

  // -----------------------------------------------------
  // 6. Lifecycle
  // -----------------------------------------------------
  useEffect(() => {
    if (!open) {
      return;
    }
    setDraft(draftOf(structure));
    setOpenValues(null);
    setOpenFieldId(null);
  }, [open]);

  // -----------------------------------------------------
  // 7. Render
  // -----------------------------------------------------
  return (
    <PolicyDialog
      open={open}
      onClose={onClose}
      title={labels.title}
      subtitle={format(labels.subtitle, { preset: copy.presets?.[preset]?.name || '' })}
      closeLabel={copy.close}
      footer={
        <>
          <Hint>{labels.footerHint}</Hint>
          <span className="d-flex gap-2 ms-auto">
            <Button variant="outlined" sx={secondaryButtonSx} onClick={onClose}>
              {copy.cancel}
            </Button>
            <Button variant="contained" sx={primaryButtonSx} onClick={save}>
              {copy.save}
            </Button>
          </span>
        </>
      }
    >
      <section>
        <SectionLabel className="mb-1">{labels.baseFields}</SectionLabel>
        <BaseRow>
          <BaseName>{copy.ruleFields?.name}</BaseName>
          <BaseType>{labels.alwaysText}</BaseType>
        </BaseRow>
        <BaseRow>
          <BaseName>{copy.ruleFields?.statement}</BaseName>
          <BaseType>{labels.alwaysLongText}</BaseType>
        </BaseRow>
        {valueLists.map((list) => {
          const isOpen = openValues === list.key;
          return (
            <React.Fragment key={list.key}>
              <BaseRow>
                <BaseName>{list.name}</BaseName>
                <BaseType>
                  {valuesOf(draft[list.key]).map((value, index) => (
                    <Pill key={value} $tone={list.tone ? toneOf(index) : 'neutral'}>
                      {value}
                    </Pill>
                  ))}
                </BaseType>
                <IconButton
                  size="small"
                  aria-expanded={isOpen}
                  aria-label={format(labels.editValues, { field: list.name })}
                  onClick={() => setOpenValues(isOpen ? null : list.key)}
                >
                  {isOpen ? <CollapseIcon sx={{ fontSize: 18 }} /> : <EditIcon sx={{ fontSize: 18 }} />}
                </IconButton>
              </BaseRow>
              <Collapse in={isOpen} unmountOnExit>
                <ValuesPanel>
                  <PolicyValueListEditor
                    values={draft[list.key]}
                    onChange={(entries) => setDraftKey(list.key, entries)}
                    label={list.name}
                    copy={copy}
                    format={format}
                    sortableLabels={sortableLabels}
                  />
                </ValuesPanel>
              </Collapse>
            </React.Fragment>
          );
        })}
      </section>

      <section>
        <div className="d-flex justify-content-between align-items-center mb-1">
          <SectionLabel>{labels.customFields}</SectionLabel>
          <Hint>{labels.aiVisible}</Hint>
        </div>
        {!draft.fields.length && <Hint className="d-block py-2">{labels.noCustomFields}</Hint>}
        <SortableList
          items={draft.fields}
          nameOf={(field) => field.label || labels.newField}
          onReorder={(fields) => setDraftKey('fields', fields)}
          labels={sortableLabels}
          renderItem={({ item, handleProps, isDragging, isOverlay }) => (
            <PolicyCustomFieldRow
              field={item}
              open={openFieldId === item.id}
              compact={isDragging || isOverlay}
              handleProps={handleProps}
              isOverlay={isOverlay}
              copy={copy}
              format={format}
              gripLabel={sortableLabels?.grip}
              onToggle={() => setOpenFieldId(openFieldId === item.id ? null : item.id)}
              onChange={updateField}
              onDelete={() => removeField(item.id)}
            />
          )}
        />
        <Button
          variant="outlined"
          startIcon={<AddIcon sx={{ fontSize: 16 }} />}
          sx={{ ...secondaryButtonSx, mt: 1.25 }}
          onClick={addField}
        >
          {labels.addField}
        </Button>
        <Hint className="d-block mt-2">{labels.typesHint}</Hint>
      </section>

      <section className="d-flex flex-column gap-2">
        <SectionLabel>{copy.identifier?.title}</SectionLabel>
        <PolicyIdentifierSettings
          identifier={draft.identifier}
          onChange={(identifier) => setDraftKey('identifier', identifier)}
          copy={copy}
          format={format}
        />
      </section>
    </PolicyDialog>
  );
}

export default PolicyStructureDialog;
