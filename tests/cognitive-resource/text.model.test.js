import { test } from 'node:test';
import assert from 'node:assert/strict';

import textModel, {
  headingsOf,
  markdownToHtml,
  textStatsOf,
} from '../../src/components/cognitive-resource/editor/content-editors/models/text.model.js';

const GUIDE = [
  '# 1. Nuestra voz',
  '',
  'Hablamos como un colega.',
  '',
  '## Principios',
  '',
  '- **Directos:** la respuesta va primero.',
  '',
  '## Tono según el canal',
  '',
  '```',
  '# not a heading',
  '```',
  '',
  '### Chat',
  '',
  '# 2. Palabras que usamos',
].join('\n');

test('a string or a markdown object normalizes to markdown and other shapes are refused', () => {
  assert.deepEqual(textModel.normalize('Hola'), { format: 'markdown', text: 'Hola' });
  assert.deepEqual(textModel.normalize({ text: 'Hola' }), { format: 'markdown', text: 'Hola' });
  assert.equal(textModel.normalize({ id: 3, name: 'row' }), null);
  assert.equal(textModel.normalize(null), null);
  assert.deepEqual(textModel.empty(), { format: 'markdown', text: '' });
});

test('the outline nests headings by level and skips code blocks', () => {
  const outline = textModel.outlineOf({ format: 'markdown', text: GUIDE });

  assert.deepEqual(outline, [
    {
      id: 'h-0',
      label: '1. Nuestra voz',
      children: [
        { id: 'h-1', label: 'Principios' },
        { id: 'h-2', label: 'Tono según el canal', children: [{ id: 'h-3', label: 'Chat' }] },
      ],
    },
    { id: 'h-4', label: '2. Palabras que usamos' },
  ]);
});

test('headings deeper than level 3 or without text are left out of the outline', () => {
  assert.deepEqual(headingsOf('#### Deep\n\n# \n\n## **Bold** title'), [{ level: 2, text: 'Bold title' }]);
  assert.deepEqual(textModel.outlineOf({ id: 3 }), []);
  assert.deepEqual(textModel.outlineOf({ text: 'No headings here.' }), []);
});

test('markdown becomes the HTML the editor reads, with one heading per outline entry in order', () => {
  const html = markdownToHtml(GUIDE);

  const headingTags = html.match(/<h[1-3]>/g);
  assert.equal(headingTags.length, headingsOf(GUIDE).length);
  assert.ok(html.includes('<ul><li><p><strong>Directos:</strong> la respuesta va primero.</p></li></ul>'));
  assert.ok(html.includes('<pre><code># not a heading</code></pre>'));
});

test('markup typed as text stays text and unsafe links are dropped', () => {
  const html = markdownToHtml('<img src=x onerror=alert(1)> [click](javascript:alert(1)) [site](https://example.com)');

  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(html.includes('<a href="https://example.com">site</a>'));
});

test('lists, quotes and hard breaks keep their shape', () => {
  const html = markdownToHtml('1. One\n2. Two\n\n> Quoted\n> line\n\nFirst\nSecond');

  assert.equal(html, '<ol><li><p>One</p></li><li><p>Two</p></li></ol><blockquote><p>Quoted<br>line</p></blockquote><p>First<br>Second</p>');
});

test('word count and reading time', () => {
  assert.deepEqual(textStatsOf(''), { words: 0, minutes: 0 });
  assert.deepEqual(textStatsOf('# Title\n\n- **one** two'), { words: 3, minutes: 1 });
  assert.equal(textStatsOf(Array(401).fill('word').join(' ')).minutes, 3);
  assert.equal(textStatsOf('我们的声音').words, 5);
});
