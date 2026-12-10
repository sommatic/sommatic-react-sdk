import { test } from 'node:test';
import assert from 'node:assert/strict';

import manualModel, {
  FAQ_BLOCK_ID,
  compileManual,
  isEmptySection,
  manualStructureOf,
} from '../../src/components/cognitive-resource/editor/content-editors/models/manual.model.js';

const SPANISH = {
  manualEditor: {
    generalChapter: 'General',
    audienceLabel: 'Para',
    prerequisites: 'Antes de empezar',
    procedure: 'Procedimiento',
    ownerColumn: 'Responsable',
    expectedColumn: 'Resultado esperado',
    faqTitle: 'Preguntas frecuentes',
    calloutKinds: { note: 'Nota', caution: 'Precaución', important: 'Importante' },
    untitledChapter: 'Capítulo sin título',
    untitledSection: 'Sección sin título',
    emptySection: 'vacía',
  },
};

const MANUAL = {
  format: 'json',
  structured_data: {
    audience: ['Agente nivel 1', 'Supervisor'],
    chapters: [
      {
        id: 'ch_cases',
        title: 'Gestión de casos',
        sections: [
          {
            id: 'sec_escalation',
            title: 'Escalamiento',
            body: 'Escala un caso cuando no puedes resolverlo.',
            prerequisites: ['El caso está registrado.'],
            procedures: [
              {
                id: 'proc_1',
                title: 'Escalar al nivel 2',
                steps: [{ id: 'st_1', text: 'Resume el caso', owner: 'Agente N1', expected: 'Resumen corto' }],
              },
            ],
            callouts: [{ id: 'co_1', kind: 'caution', text: 'No escales sin diagnóstico.' }],
          },
          { id: 'sec_follow', title: 'Seguimiento' },
        ],
      },
    ],
    faq: [{ id: 'q_1', question: '¿Cuándo escalo?', answer: 'Tras 30 minutos.' }],
  },
};

test('a markdown manual becomes one General chapter holding the whole text', () => {
  const content = manualModel.normalize({ format: 'markdown', text: '# Old manual\n\nKeep this.' }, SPANISH);

  assert.equal(content.format, 'json');
  assert.equal(content.structured_data.chapters.length, 1);
  const [chapter] = content.structured_data.chapters;
  assert.equal(chapter.title, 'General');
  assert.equal(chapter.sections[0].body, '# Old manual\n\nKeep this.');
  assert.ok(chapter.id && chapter.sections[0].id);
  assert.ok(content.text.includes('Keep this.'));
});

test('an empty markdown manual reads as an empty manual', () => {
  const content = manualModel.normalize({ format: 'markdown', text: '' });

  assert.deepEqual(content.structured_data, { audience: [], chapters: [], faq: [] });
  assert.equal(content.text, '');
  assert.deepEqual(manualModel.empty(), content);
});

test('every entry gets an id, the same one each time the content is read', () => {
  const raw = { structured_data: { chapters: [{ title: 'A', sections: [{ title: 'B', procedures: [{ steps: ['one'] }] }] }], faq: [{ question: 'Q' }] } };

  const first = manualModel.normalize(raw);
  const second = manualModel.normalize(raw);

  const [chapter] = first.structured_data.chapters;
  const ids = [chapter.id, chapter.sections[0].id, chapter.sections[0].procedures[0].id, chapter.sections[0].procedures[0].steps[0].id, first.structured_data.faq[0].id];
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!ids.includes(FAQ_BLOCK_ID));
  assert.deepEqual(first, second);
  assert.equal(chapter.sections[0].procedures[0].steps[0].text, 'one');
});

test('duplicated ids are made unique', () => {
  const content = manualModel.normalize({ chapters: [{ id: 'x', sections: [{ id: 'x' }] }] });

  const [chapter] = content.structured_data.chapters;
  assert.notEqual(chapter.id, chapter.sections[0].id);
});

test('the compiled text numbers chapters and sections and carries every part', () => {
  const text = compileManual(manualStructureOf(MANUAL), SPANISH);

  assert.ok(text.startsWith('**Para:** Agente nivel 1, Supervisor'));
  assert.ok(text.includes('# 1. Gestión de casos'));
  assert.ok(text.includes('## 1.1 Escalamiento'));
  assert.ok(text.includes('**Antes de empezar**\n\n- El caso está registrado.'));
  assert.ok(text.includes('### Procedimiento: Escalar al nivel 2'));
  assert.ok(text.includes('1. Resume el caso — Responsable: Agente N1 — Resultado esperado: Resumen corto'));
  assert.ok(text.includes('> **Precaución:** No escales sin diagnóstico.'));
  assert.ok(text.includes('## 1.2 Seguimiento'));
  assert.ok(text.includes('# Preguntas frecuentes\n\n### ¿Cuándo escalo?\n\nTras 30 minutos.'));
});

test('normalize recompiles the text from the structure', () => {
  const content = manualModel.normalize({ ...MANUAL, text: 'stale' });

  assert.notEqual(content.text, 'stale');
  assert.ok(content.text.includes('Expected result: Resumen corto'));
});

test('the outline lists chapters with their sections, flags empty ones and ends with the questions', () => {
  const outline = manualModel.outlineOf(MANUAL, SPANISH);

  assert.deepEqual(outline, [
    {
      id: 'ch_cases',
      label: '1. Gestión de casos',
      count: 2,
      children: [
        { id: 'sec_escalation', label: '1.1 Escalamiento' },
        { id: 'sec_follow', label: '1.2 Seguimiento', tone: 'warning', count: 'vacía' },
      ],
    },
    { id: FAQ_BLOCK_ID, label: 'Preguntas frecuentes', count: 1 },
  ]);
  assert.ok(isEmptySection(manualStructureOf(MANUAL).chapters[0].sections[1]));
});

test('the outline of an empty manual is empty and legacy content has an outline', () => {
  assert.deepEqual(manualModel.outlineOf(manualModel.empty(), SPANISH), []);
  assert.equal(manualModel.outlineOf({ format: 'markdown', text: 'Hello' }, SPANISH)[0].children[0].label, '1.1 General');
});

test('shapes that are not a manual are refused', () => {
  assert.equal(manualModel.normalize(null), null);
  assert.equal(manualModel.normalize(42), null);
  assert.equal(manualModel.normalize({ id: 3, name: 'row' }), null);
  assert.equal(manualModel.normalize({ structured_data: { chapters: 'nope' } }), null);
  assert.equal(manualModel.normalize({ structured_data: { chapters: ['nope'] } }), null);
  assert.equal(manualModel.normalize({ structured_data: { chapters: [{ sections: [{ procedures: [1] }] }] } }), null);
  assert.equal(manualModel.normalize({ structured_data: { faq: [1] } }), null);
  assert.deepEqual(manualModel.outlineOf({ id: 3 }, SPANISH), []);
});

test('unknown callout kinds read as notes', () => {
  const content = manualModel.normalize({ chapters: [{ sections: [{ callouts: [{ kind: 'shout', text: 'Hi' }, 'Plain'] }] }] });

  const kinds = content.structured_data.chapters[0].sections[0].callouts.map((callout) => callout.kind);
  assert.deepEqual(kinds, ['note', 'note']);
});
