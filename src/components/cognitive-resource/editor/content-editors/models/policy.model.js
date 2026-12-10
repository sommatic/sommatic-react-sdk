import { asArray, asString, isObject } from './model.helpers.js';
import { policyEditorLabels } from '../../../../../i18n/dictionaries/cognitive-resource-editors/policy.labels.js';

export const PRESET_KEYS = ['guardrail', 'resolution', 'security', 'blank'];
export const FIELD_TYPES = ['text', 'select', 'list', 'reference', 'date'];
export const IDENTIFIER_MODES = ['none', 'numeric', 'prefix'];

// The outline entry and DOM anchor of the exceptions block; groups and rules use their own ids.
export const EXCEPTIONS_BLOCK_ID = 'policy-exceptions';

const SEVERITY_KEYS = ['critical', 'major', 'minor'];

// What each preset preloads. Field labels, options and values are stored localized when the preset is applied; after
// that everything is editable. The `detection` and `applies_to` option keys are also what the rule tester recognizes.
const PRESETS = {
  guardrail: {
    fields: [
      { key: 'applies_to', type: 'select', options: ['user_input', 'model_output', 'tool_use'], ai_visible: true },
      { key: 'detection', type: 'select', options: ['keywords', 'regex'], ai_visible: false },
      { key: 'patterns', type: 'list', ai_visible: false },
      { key: 'blocked_examples', type: 'list', ai_visible: true },
    ],
    actions: ['block', 'rewrite', 'escalate', 'log'],
  },
  resolution: {
    fields: [
      { key: 'legal_basis', type: 'text', ai_visible: true },
      { key: 'authority', type: 'text', ai_visible: true },
      { key: 'effective_date', type: 'date', ai_visible: true },
    ],
    actions: ['reject', 'require_correction', 'escalate', 'log'],
  },
  security: {
    fields: [
      { key: 'control_reference', type: 'text', ai_visible: true },
      { key: 'affected_asset', type: 'text', ai_visible: true },
      { key: 'control_owner', type: 'text', ai_visible: true },
      { key: 'required_evidence', type: 'list', ai_visible: true },
    ],
    actions: ['block', 'escalate', 'notify_owner', 'log'],
  },
  blank: {
    fields: [],
    actions: ['block', 'escalate', 'log'],
  },
};

// The policy editor's labels out of the cognitiveResource namespace; English when none are given.
export const policyCopyOf = (labels) => labels?.policyEditor || policyEditorLabels.en.policyEditor;

const uniqueStrings = (values) => [
  ...new Set(
    asArray(values)
      .map(asString)
      .map((value) => value.trim())
      .filter(Boolean),
  ),
];

export const fieldKeyOf = (label, takenKeys = []) => {
  const base =
    asString(label)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'field';
  let key = base;
  let suffix = 2;
  while (takenKeys.includes(key)) {
    key = `${base}_${suffix}`;
    suffix += 1;
  }
  return key;
};

export const presetStructure = (preset, labels) => {
  const copy = policyCopyOf(labels);
  const definition = PRESETS[preset] || PRESETS.blank;

  return {
    fields: definition.fields.map((field) => ({
      id: `f_${field.key}`,
      key: field.key,
      label: copy.presetFields?.[field.key] || field.key,
      type: field.type,
      options: asArray(field.options).map((option) => copy.presetOptions?.[field.key]?.[option] || option),
      ai_visible: field.ai_visible,
    })),
    severity_values: SEVERITY_KEYS.map((key) => copy.severities?.[key] || key),
    action_values: definition.actions.map((key) => copy.actions?.[key] || key),
    identifier: { mode: 'none', prefix: '' },
  };
};

// Switching presets only adds what is missing: fields the structure lacks and values its lists do not have yet.
export const mergePreset = (structure, preset, labels) => {
  const base = presetStructure(preset, labels);
  const keys = structure.fields.map((field) => field.key);

  return {
    ...structure,
    fields: [...structure.fields, ...base.fields.filter((field) => !keys.includes(field.key))],
    severity_values: uniqueStrings([...structure.severity_values, ...base.severity_values]),
    action_values: uniqueStrings([...structure.action_values, ...base.action_values]),
  };
};

// The tag before a rule: `none` shows nothing, `numeric` its position and `prefix` the position after the prefix.
export const ruleTagOf = (identifier, position) => {
  if (identifier?.mode === 'numeric') {
    return String(position);
  }
  if (identifier?.mode === 'prefix') {
    return `${asString(identifier.prefix)}${position}`;
  }
  return '';
};

// Rule id -> tag, numbered across groups in the order of the policy.
export const ruleTagsOf = (structured) => {
  const tags = {};
  asArray(structured?.groups)
    .flatMap((group) => asArray(group.rules))
    .forEach((rule, index) => {
      tags[rule.id] = ruleTagOf(structured?.structure?.identifier, index + 1);
    });
  return tags;
};

const fieldOf = (raw, index) => {
  if (!isObject(raw)) {
    return null;
  }
  const key = asString(raw.key) || `field_${index + 1}`;
  const type = FIELD_TYPES.includes(raw.type) ? raw.type : 'text';
  return {
    id: asString(raw.id) || `f_${key}`,
    key,
    label: asString(raw.label) || key,
    type,
    options: type === 'select' ? uniqueStrings(raw.options) : [],
    ai_visible: raw.ai_visible !== false,
  };
};

const identifierOf = (raw) => ({
  mode: IDENTIFIER_MODES.includes(raw?.mode) ? raw.mode : 'none',
  prefix: asString(raw?.prefix),
});

// Empty value lists fall back to the preset's, so a new policy reads in the editor's language.
const structureOf = (raw, preset, labels) => {
  const defaults = presetStructure(preset, labels);
  const source = isObject(raw) ? raw : {};
  const fields = Array.isArray(source.fields) ? source.fields.map(fieldOf) : defaults.fields;
  if (fields.some((field) => field === null)) {
    return null;
  }

  const severities = uniqueStrings(source.severity_values);
  const actions = uniqueStrings(source.action_values);
  return {
    fields,
    severity_values: severities.length ? severities : defaults.severity_values,
    action_values: actions.length ? actions : defaults.action_values,
    identifier: identifierOf(source.identifier),
  };
};

const ruleOf = (raw, groupIndex, ruleIndex) => {
  if (typeof raw === 'string') {
    return { id: `r_${groupIndex + 1}_${ruleIndex + 1}`, name: '', statement: raw, severity: '', action: '', values: {} };
  }
  if (!isObject(raw)) {
    return null;
  }
  return {
    id: asString(raw.id) || `r_${groupIndex + 1}_${ruleIndex + 1}`,
    name: asString(raw.name ?? raw.title),
    statement: asString(raw.statement ?? raw.description ?? raw.text),
    severity: asString(raw.severity),
    action: asString(raw.action),
    values: isObject(raw.values) ? { ...raw.values } : {},
  };
};

const groupOf = (raw, groupIndex) => {
  if (!isObject(raw) || (raw.rules !== undefined && !Array.isArray(raw.rules))) {
    return null;
  }
  const rules = asArray(raw.rules).map((rule, ruleIndex) => ruleOf(rule, groupIndex, ruleIndex));
  if (rules.some((rule) => rule === null)) {
    return null;
  }
  return { id: asString(raw.id) || `g_${groupIndex + 1}`, name: asString(raw.name), rules };
};

const exceptionOf = (raw, index) => {
  if (typeof raw === 'string') {
    return { id: `x_${index + 1}`, name: '', statement: raw };
  }
  if (!isObject(raw)) {
    return null;
  }
  return {
    id: asString(raw.id) || `x_${index + 1}`,
    name: asString(raw.name ?? raw.title),
    statement: asString(raw.statement ?? raw.description ?? raw.text),
  };
};

const displayValueOf = (value) =>
  Array.isArray(value) ? value.map(asString).filter(Boolean).join(', ') : asString(value).trim();

const singleLine = (text) =>
  asString(text)
    .replace(/\s*\n\s*/g, ' ')
    .trim();

// The policy as markdown: groups as `##`, rules as bullets with their severity, action and AI-visible fields, then the
// exceptions. Agents that read `content.text` get the whole policy.
const markdownOf = (structured, copy) => {
  const tags = ruleTagsOf(structured);
  const visibleFields = structured.structure.fields.filter((field) => field.ai_visible);

  const groupBlocks = structured.groups.map((group) => {
    const lines = group.rules.map((rule) => {
      const title = [tags[rule.id], rule.name || copy.untitledRule].filter(Boolean).join(' ');
      const traits = [
        rule.severity && `${copy.markdownSeverity}: ${rule.severity}`,
        rule.action && `${copy.markdownAction}: ${rule.action}`,
      ].filter(Boolean);
      const head = `- **${title}**${traits.length ? ` (${traits.join(' · ')})` : ''}`;
      const statement = singleLine(rule.statement);
      const details = visibleFields
        .map((field) => ({ label: field.label, value: displayValueOf(rule.values?.[field.key]) }))
        .filter((detail) => detail.value)
        .map((detail) => `  - ${detail.label}: ${singleLine(detail.value)}`);
      return [statement ? `${head}: ${statement}` : head, ...details].join('\n');
    });
    return [`## ${group.name || copy.untitledGroup}`, '', ...lines].join('\n');
  });

  const exceptionLines = structured.exceptions.map((exception) => {
    const statement = singleLine(exception.statement);
    const head = `- **${exception.name || copy.untitledException}**`;
    return statement ? `${head}: ${statement}` : head;
  });
  const exceptionBlock = exceptionLines.length ? [`## ${copy.exceptions}`, '', ...exceptionLines].join('\n') : '';

  return [...groupBlocks, exceptionBlock].filter(Boolean).join('\n\n');
};

/**
 * The stored content of a policy. `structured_data.rules` (`{ name, description, severity }`, flattened in order) and
 * `text` are derived on every change: the `ai.compliance.check` worker reads one of them.
 */
export const compilePolicy = (structured, labels) => {
  const copy = policyCopyOf(labels);
  const next = {
    preset: PRESET_KEYS.includes(structured.preset) ? structured.preset : 'blank',
    structure: structured.structure,
    groups: structured.groups,
    exceptions: structured.exceptions,
  };
  const rules = next.groups
    .flatMap((group) => group.rules)
    .map((rule) => ({ name: rule.name, description: rule.statement, severity: rule.severity }));

  return { format: 'json', structured_data: { ...next, rules }, text: markdownOf(next, copy) };
};

const fromStructured = (data, labels) => {
  const preset = PRESET_KEYS.includes(data.preset) ? data.preset : 'blank';
  const structure = structureOf(data.structure, preset, labels);
  const groups = data.groups.map(groupOf);
  const exceptions = asArray(data.exceptions).map(exceptionOf);
  if (!structure || groups.some((group) => group === null) || exceptions.some((exception) => exception === null)) {
    return null;
  }
  return compilePolicy({ preset, structure, groups, exceptions }, labels);
};

// Content written before groups existed: its rules (`{ name, description, severity }`) land in one default group.
const fromRules = (rules, labels) => {
  const normalized = rules.map((rule, index) => ruleOf(rule, 0, index));
  if (normalized.some((rule) => rule === null)) {
    return null;
  }
  const groups = normalized.length ? [{ id: 'g_1', name: policyCopyOf(labels).defaultGroup, rules: normalized }] : [];
  return compilePolicy({ preset: 'blank', structure: structureOf(null, 'blank', labels), groups, exceptions: [] }, labels);
};

// Markdown policies become one default group with one rule whose statement is the whole text, so nothing is lost.
const fromText = (text, labels) => {
  const copy = policyCopyOf(labels);
  const firstLine = text
    .split('\n')
    .map((line) => line.replace(/^[#>*\-\s]+/, '').trim())
    .find(Boolean);
  const rule = {
    id: 'r_1_1',
    name: firstLine ? firstLine.slice(0, 80) : copy.legacyRule,
    statement: text,
    severity: '',
    action: '',
    values: {},
  };
  const groups = text.trim() ? [{ id: 'g_1', name: copy.defaultGroup, rules: [rule] }] : [];
  return compilePolicy({ preset: 'blank', structure: structureOf(null, 'blank', labels), groups, exceptions: [] }, labels);
};

// Policy: groups of rules, exceptions, and the structure every rule follows (custom fields, value lists, identifier).
const policyModel = {
  empty: () => ({
    format: 'json',
    structured_data: {
      preset: 'blank',
      structure: { fields: [], severity_values: [], action_values: [], identifier: { mode: 'none', prefix: '' } },
      groups: [],
      exceptions: [],
      rules: [],
    },
    text: '',
  }),
  normalize: (raw, labels) => {
    if (typeof raw === 'string') {
      return fromText(raw, labels);
    }
    if (!isObject(raw)) {
      return null;
    }

    const data = isObject(raw.structured_data) ? raw.structured_data : raw;
    if (Array.isArray(data.groups)) {
      return fromStructured(data, labels);
    }
    if (Array.isArray(data.rules)) {
      return fromRules(data.rules, labels);
    }
    if (typeof raw.text === 'string') {
      return fromText(raw.text, labels);
    }
    return null;
  },
  outlineOf: (content, labels) => {
    const policy = policyModel.normalize(content, labels);
    if (!policy) {
      return [];
    }

    const copy = policyCopyOf(labels);
    const { groups, exceptions } = policy.structured_data;
    return [
      ...groups.map((group) => ({
        id: group.id,
        label: group.name || copy.untitledGroup,
        count: group.rules.length,
        children: group.rules.map((rule) => ({ id: rule.id, label: rule.name || copy.untitledRule })),
      })),
      { id: EXCEPTIONS_BLOCK_ID, label: copy.exceptions, count: exceptions.length },
    ];
  },
};

export default policyModel;
