import { test } from 'node:test';
import assert from 'node:assert/strict';

import policyModel, {
  EXCEPTIONS_BLOCK_ID,
  compilePolicy,
  mergePreset,
  presetStructure,
  ruleTagsOf,
} from '../../src/components/cognitive-resource/editor/content-editors/models/policy.model.js';
import { evaluatePolicyText } from '../../src/components/cognitive-resource/editor/content-editors/policy/policy.evaluation.js';
import { policyEditorLabels } from '../../src/i18n/dictionaries/cognitive-resource-editors/policy.labels.js';

const ES = { policyEditor: policyEditorLabels.es.policyEditor };

const guardrailPolicy = () => ({
  format: 'json',
  structured_data: {
    preset: 'guardrail',
    structure: { ...presetStructure('guardrail', ES), identifier: { mode: 'prefix', prefix: 'G-' } },
    groups: [
      {
        id: 'g_data',
        name: 'Datos personales',
        rules: [
          {
            id: 'r_phone',
            name: 'No revelar teléfonos',
            statement: 'No mostrar el celular de un cliente.',
            severity: 'Crítica',
            action: 'Reescribir',
            values: {
              applies_to: 'Salida del modelo',
              detection: 'Expresión regular',
              patterns: ['\\d{3} \\d{3} \\d{4}'],
              blocked_examples: ['Su celular es 300 123 4567'],
            },
          },
        ],
      },
      {
        id: 'g_legal',
        name: 'Temas legales',
        rules: [
          {
            id: 'r_legal',
            name: 'Escalar amenazas legales',
            statement: 'Si el cliente menciona una demanda, pasar a una persona.',
            severity: 'Mayor',
            action: 'Escalar a humano',
            values: { applies_to: 'Entrada del usuario', detection: 'Palabras clave', patterns: ['demanda', 'abogado'] },
          },
          {
            id: 'r_tone',
            name: 'Tono respetuoso',
            statement: 'Responder siempre con respeto.',
            severity: 'Menor',
            action: 'Registrar',
            values: { detection: 'Juez LLM' },
          },
        ],
      },
    ],
    exceptions: [{ id: 'x_owner', name: 'Titular verificado', statement: 'El titular puede ver sus propios datos.' }],
  },
});

test('legacy markdown becomes one default group with one rule that keeps the whole text', () => {
  const legacy = { format: 'markdown', text: '# Reembolsos\n\nNo prometer reembolsos fuera de la política.' };

  const content = policyModel.normalize(legacy, ES);
  const [group] = content.structured_data.groups;

  assert.equal(content.format, 'json');
  assert.equal(group.name, 'General');
  assert.equal(group.rules.length, 1);
  assert.equal(group.rules[0].statement, legacy.text);
  assert.equal(group.rules[0].name, 'Reembolsos');
  assert.ok(group.id && group.rules[0].id);
  assert.deepEqual(content.structured_data.structure.severity_values, ['Crítica', 'Mayor', 'Menor']);
});

test('legacy markdown normalizes to the same ids every time, so the outline anchors stay stable', () => {
  const legacy = { format: 'markdown', text: 'Una regla.' };

  assert.deepEqual(policyModel.outlineOf(legacy, ES), policyModel.outlineOf(legacy, ES));
});

test('an empty legacy text becomes a policy without groups', () => {
  const content = policyModel.normalize({ format: 'markdown', text: '' });

  assert.deepEqual(content.structured_data.groups, []);
  assert.deepEqual(content.structured_data.rules, []);
});

test('legacy structured rules land in the default group with their description as statement', () => {
  const content = policyModel.normalize(
    { structured_data: { rules: [{ name: 'PII', description: 'No PII.', severity: 'critical' }] } },
    ES,
  );

  const [rule] = content.structured_data.groups[0].rules;
  assert.equal(rule.name, 'PII');
  assert.equal(rule.statement, 'No PII.');
  assert.equal(rule.severity, 'critical');
  assert.deepEqual(content.structured_data.rules, [{ name: 'PII', description: 'No PII.', severity: 'critical' }]);
});

test('derived rules are flattened from the groups in order', () => {
  const content = policyModel.normalize(guardrailPolicy(), ES);

  assert.deepEqual(content.structured_data.rules, [
    { name: 'No revelar teléfonos', description: 'No mostrar el celular de un cliente.', severity: 'Crítica' },
    {
      name: 'Escalar amenazas legales',
      description: 'Si el cliente menciona una demanda, pasar a una persona.',
      severity: 'Mayor',
    },
    { name: 'Tono respetuoso', description: 'Responder siempre con respeto.', severity: 'Menor' },
  ]);
});

test('the compiled text has groups as headings, tagged rules with severity and action, AI-visible fields and exceptions', () => {
  const { text } = policyModel.normalize(guardrailPolicy(), ES);

  assert.match(text, /^## Datos personales/);
  assert.match(text, /- \*\*G-1 No revelar teléfonos\*\* \(Severidad: Crítica · Si se incumple: Reescribir\): No mostrar/);
  assert.match(text, /- \*\*G-3 Tono respetuoso\*\*/);
  assert.match(text, /  - Ejemplos bloqueados: Su celular es 300 123 4567/);
  assert.doesNotMatch(text, /Palabras clave o patrón/);
  assert.match(text, /## Excepciones\n\n- \*\*Titular verificado\*\*: El titular puede ver sus propios datos\./);
});

test('compiling recomputes rules and text from the groups', () => {
  const content = policyModel.normalize(guardrailPolicy(), ES);
  const data = content.structured_data;

  const next = compilePolicy({ ...data, groups: [data.groups[1]] }, ES);

  assert.equal(next.structured_data.rules.length, 2);
  assert.doesNotMatch(next.text, /Datos personales/);
  assert.equal(ruleTagsOf(next.structured_data).r_legal, 'G-1');
});

test('the outline lists the groups with their rules, then the exceptions', () => {
  const outline = policyModel.outlineOf(guardrailPolicy(), ES);

  assert.deepEqual(outline, [
    {
      id: 'g_data',
      label: 'Datos personales',
      count: 1,
      children: [{ id: 'r_phone', label: 'No revelar teléfonos' }],
    },
    {
      id: 'g_legal',
      label: 'Temas legales',
      count: 2,
      children: [
        { id: 'r_legal', label: 'Escalar amenazas legales' },
        { id: 'r_tone', label: 'Tono respetuoso' },
      ],
    },
    { id: EXCEPTIONS_BLOCK_ID, label: 'Excepciones', count: 1 },
  ]);
});

test('shapes that do not fit a policy are refused', () => {
  assert.equal(policyModel.normalize({ updatedAt: 1, id: 3, name: 'row' }), null);
  assert.equal(policyModel.normalize({ structured_data: { groups: ['not a group'] } }), null);
  assert.equal(policyModel.normalize({ structured_data: { groups: [{ name: 'A', rules: 'nope' }] } }), null);
  assert.equal(policyModel.normalize(42), null);
  assert.deepEqual(policyModel.outlineOf({ updatedAt: 1 }), []);
});

test('changing the preset only adds missing fields and values', () => {
  const structure = presetStructure('guardrail', ES);

  const merged = mergePreset(structure, 'security', ES);

  assert.deepEqual(
    merged.fields.map((field) => field.key),
    [
      'applies_to',
      'detection',
      'patterns',
      'blocked_examples',
      'control_reference',
      'affected_asset',
      'control_owner',
      'required_evidence',
    ],
  );
  assert.ok(merged.action_values.includes('Reescribir'));
  assert.ok(merged.action_values.includes('Avisar al responsable'));
});

test('the rule tester checks keywords and patterns only, and lists the rules left to the AI', () => {
  const content = policyModel.normalize(guardrailPolicy(), ES);

  const output = evaluatePolicyText(content.structured_data, 'Claro, su celular es 300 123 4567.', 'output');
  assert.deepEqual(
    output.triggered.map((hit) => [hit.rule.id, hit.match]),
    [['r_phone', '300 123 4567']],
  );
  assert.deepEqual(
    output.aiEvaluated.map((rule) => rule.id),
    ['r_tone'],
  );

  const input = evaluatePolicyText(content.structured_data, 'Voy a poner una DEMANDA.', 'input');
  assert.deepEqual(
    input.triggered.map((hit) => [hit.rule.id, hit.match]),
    [['r_legal', 'DEMANDA']],
  );
});

test('an invalid pattern is reported instead of breaking the test', () => {
  const content = policyModel.normalize(guardrailPolicy(), ES);
  content.structured_data.groups[0].rules[0].values.patterns = ['(unclosed'];

  const result = evaluatePolicyText(content.structured_data, 'texto', 'output');

  assert.deepEqual(result.invalidPatterns, [{ rule: content.structured_data.groups[0].rules[0], pattern: '(unclosed' }]);
  assert.equal(result.triggered.length, 0);
});
