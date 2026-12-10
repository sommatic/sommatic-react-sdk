import { normalizeMarkdown } from './model.helpers.js';

const FENCE = /^\s*```/;
const HEADING = /^(#{1,6})\s+(.*\S)\s*$/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const ORDERED = /^\s*\d+[.)]\s+(.*)$/;
const QUOTE = /^\s*>\s?(.*)$/;
const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#)/i;
const CJK = /[぀-ヿ㐀-䶿一-鿿豈-﫿가-힯]/g;

// The outline lists headings down to this level; deeper ones stay in the text only.
export const OUTLINE_DEPTH = 3;
export const WORDS_PER_MINUTE = 200;
export const CJK_CHARACTERS_PER_MINUTE = 300;

const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const inlineHtml = (value) =>
  escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, href) =>
      SAFE_HREF.test(href) ? `<a href="${href}">${label}</a>` : label,
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');

const stripInline = (value) =>
  value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|~~|\*|`)/g, '')
    .trim();

// Consecutive lines that match `pattern`, starting at `start`, and the index after them.
const takeWhile = (lines, start, pattern) => {
  const taken = [];
  let index = start;
  while (index < lines.length && pattern.test(lines[index])) {
    taken.push(lines[index].match(pattern)[1]);
    index += 1;
  }
  return { taken, next: index };
};

const isBlockStart = (line) =>
  FENCE.test(line) || HEADING.test(line) || BULLET.test(line) || ORDERED.test(line) || QUOTE.test(line);

/**
 * Markdown as the HTML Tiptap reads, covering what the SDK's markdown serializer writes: headings, paragraphs with
 * hard breaks, bullet and numbered lists, quotes, fenced code, bold, italic, strike, inline code and links. Text is
 * escaped first, so markup typed as text stays text, and only web, mail and relative links become links.
 */
export const markdownToHtml = (markdown) => {
  const lines = String(markdown || '')
    .replace(/\r\n/g, '\n')
    .split('\n');
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (FENCE.test(line)) {
      const language = line.trim().slice(3).trim();
      const end = lines.findIndex((candidate, position) => position > index && FENCE.test(candidate));
      const stop = end === -1 ? lines.length : end;
      const languageClass = language ? ` class="language-${escapeHtml(language)}"` : '';
      blocks.push(`<pre><code${languageClass}>${escapeHtml(lines.slice(index + 1, stop).join('\n'))}</code></pre>`);
      index = stop + 1;
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      const level = heading[1].length;
      blocks.push(`<h${level}>${inlineHtml(heading[2].replace(/\s+#+$/, ''))}</h${level}>`);
      index += 1;
      continue;
    }

    if (BULLET.test(line) || ORDERED.test(line)) {
      const ordered = ORDERED.test(line);
      const { taken, next } = takeWhile(lines, index, ordered ? ORDERED : BULLET);
      const tag = ordered ? 'ol' : 'ul';
      blocks.push(`<${tag}>${taken.map((item) => `<li><p>${inlineHtml(item)}</p></li>`).join('')}</${tag}>`);
      index = next;
      continue;
    }

    if (QUOTE.test(line)) {
      const { taken, next } = takeWhile(lines, index, QUOTE);
      const paragraphs = taken
        .join('\n')
        .split(/\n\s*\n/)
        .filter((paragraph) => paragraph.trim())
        .map((paragraph) => `<p>${paragraph.split('\n').map(inlineHtml).join('<br>')}</p>`);
      blocks.push(`<blockquote>${paragraphs.join('')}</blockquote>`);
      index = next;
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      paragraph.push(lines[index]);
      index += 1;
    }
    blocks.push(`<p>${paragraph.map(inlineHtml).join('<br>')}</p>`);
  }

  return blocks.join('');
};

// The words of a markdown text without its markup, for counts and previews.
export const markdownToPlainText = (markdown) =>
  String(markdown || '')
    .split('\n')
    .filter((line) => !FENCE.test(line))
    .map((line) => line.replace(/^\s*(#{1,6}|[-*+]|\d+[.)]|>)\s+/, ''))
    .map(stripInline)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * How long a text is: `words` counts words in spaced scripts and characters in Chinese, Japanese and Korean, and
 * `minutes` is the reading time at a steady pace, at least one minute for any text.
 */
export const textStatsOf = (markdown) => {
  const plain = markdownToPlainText(markdown);
  const characters = (plain.match(CJK) || []).length;
  const spacedWords = plain
    .replace(CJK, ' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  const words = spacedWords + characters;
  const minutes = words ? Math.max(1, Math.ceil(spacedWords / WORDS_PER_MINUTE + characters / CJK_CHARACTERS_PER_MINUTE)) : 0;

  return { words, minutes };
};

// The headings of the outline in document order: levels 1 to OUTLINE_DEPTH, outside code blocks, with text.
export const headingsOf = (markdown) => {
  const headings = [];
  let inFence = false;

  String(markdown || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .forEach((line) => {
      if (FENCE.test(line)) {
        inFence = !inFence;
        return;
      }

      const match = inFence ? null : line.match(HEADING);
      if (!match || match[1].length > OUTLINE_DEPTH) {
        return;
      }

      const text = stripInline(match[2].replace(/\s+#+$/, ''));
      if (text) {
        headings.push({ level: match[1].length, text });
      }
    });

  return headings;
};

// The anchor id of the n-th outline heading; the editor puts it on the matching heading of the page.
export const headingIdOf = (index) => `h-${index}`;

const withoutEmptyChildren = (entries) =>
  entries.map(({ children, ...entry }) => (children.length ? { ...entry, children: withoutEmptyChildren(children) } : entry));

// Text: one markdown document. Its outline is its headings, nested by level.
const textModel = {
  empty: () => ({ format: 'markdown', text: '' }),
  normalize: normalizeMarkdown,
  outlineOf: (content) => {
    const normalized = normalizeMarkdown(content);
    if (!normalized) {
      return [];
    }

    const root = [];
    const open = [];
    headingsOf(normalized.text).forEach((heading, index) => {
      const entry = { id: headingIdOf(index), label: heading.text, children: [] };
      while (open.length && open[open.length - 1].level >= heading.level) {
        open.pop();
      }
      const parent = open[open.length - 1];
      (parent ? parent.entry.children : root).push(entry);
      open.push({ level: heading.level, entry });
    });

    return withoutEmptyChildren(root);
  },
};

export default textModel;
