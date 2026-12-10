const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const inlineHtmlOf = (line) =>
  line
    .replace(/^### (.+)$/, '<h3>$1</h3>')
    .replace(/^## (.+)$/, '<h2>$1</h2>')
    .replace(/^# (.+)$/, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

const blockHtmlOf = (line) => {
  if (line.startsWith('<h')) {
    return line;
  }
  return line.trim() === '' ? '' : `<p>${line}</p>`;
};

// The HTML the rich text editor opens with, from the markdown a description is stored as.
export const markdownToHtml = (markdown) => {
  if (!markdown) {
    return '';
  }

  const html = [];
  let inList = false;
  escapeHtml(markdown)
    .split('\n')
    .map(inlineHtmlOf)
    .forEach((line) => {
      const listItem = line.match(/^- (.+)$/);
      if (listItem && !inList) {
        html.push('<ul>');
      }
      if (!listItem && inList) {
        html.push('</ul>');
      }
      inList = Boolean(listItem);
      html.push(listItem ? `<li>${listItem[1]}</li>` : blockHtmlOf(line));
    });
  if (inList) {
    html.push('</ul>');
  }

  return html.join('');
};

// What the editor's `modelraw` expects.
export const encodedHtmlOf = (markdown) => encodeURIComponent(markdownToHtml(markdown || ''));
