import type { JSONContent } from '@tiptap/core';
import type { ExportContent, ExportFormat } from '../types';

// Escaped in plain text so stray Markdown syntax in notes renders literally.
const MARKDOWN_SPECIAL_CHARS = /[\\*_[\]`]/g;

const escapeText = (text: string): string => text.replace(MARKDOWN_SPECIAL_CHARS, '\\$&');

// GFM table cells cannot contain raw pipes or line breaks.
const escapeTableCell = (text: string): string => text.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();

const plainTextOf = (nodes: JSONContent[] = []): string =>
  nodes.map((n) => (typeof n.text === 'string' ? n.text : plainTextOf(n.content))).join('');

// Data-URI images would bloat the file to megabytes, so only remote URLs are written out.
const isRemoteUrl = (src: unknown): src is string =>
  typeof src === 'string' && (src.startsWith('http://') || src.startsWith('https://'));

const applyMarks = (text: string, marks: JSONContent['marks'] = []): string => {
  // Code spans cannot contain other formatting, so they win and stop further wrapping.
  if (marks?.some((m) => m.type === 'code')) return `\`${text}\``;

  let out = text;
  for (const mark of marks ?? []) {
    switch (mark.type) {
      case 'bold':
        out = `**${out}**`;
        break;
      case 'italic':
        out = `*${out}*`;
        break;
      case 'strike':
        out = `~~${out}~~`;
        break;
      case 'link': {
        const href = mark.attrs?.href;
        if (typeof href === 'string' && href) out = `[${out}](${href})`;
        break;
      }
      // underline, highlight and text colour have no Markdown equivalent: the text is kept, the styling is dropped.
      default:
        break;
    }
  }
  return out;
};

const renderInline = (nodes: JSONContent[] = []): string =>
  nodes
    .map((node) => {
      if (node.type === 'hardBreak') return '  \n';
      if (node.type === 'image') {
        return isRemoteUrl(node.attrs?.src) ? `![${node.attrs?.alt ?? ''}](${node.attrs?.src})` : '[image]';
      }
      if (typeof node.text !== 'string') return renderInline(node.content);
      return applyMarks(escapeText(node.text), node.marks);
    })
    .join('');

const renderListItems = (list: JSONContent, markerFor: (index: number, item: JSONContent) => string): string[] =>
  (list.content ?? []).flatMap((item, index) => {
    const marker = markerFor(index, item);
    const [first = '', ...rest] = blocksToLines(item.content);
    // Continuation lines align under the text after the marker, so nested content stays inside the item.
    const indent = ' '.repeat(marker.length);
    return [marker + first, ...rest.map((line) => (line ? indent + line : ''))];
  });

const renderTable = (table: JSONContent): string[] => {
  const rows = (table.content ?? []).map((row) =>
    (row.content ?? []).map((cell) => escapeTableCell(blocksToLines(cell.content).join(' '))),
  );
  if (rows.length === 0) return [];

  // GFM requires a header row, so the first table row is used as one.
  const columnCount = Math.max(...rows.map((r) => r.length));
  const toLine = (cells: string[]) => {
    const padded = Array.from({ length: columnCount }, (_, i) => cells[i] ?? '');
    return `| ${padded.join(' | ')} |`;
  };
  const [header, ...body] = rows;
  return [toLine(header), toLine(Array(columnCount).fill('---')), ...body.map(toLine)];
};

const blockToLines = (node: JSONContent): string[] => {
  switch (node.type) {
    case 'paragraph':
      return [renderInline(node.content)];
    case 'heading': {
      const level = Math.min(6, Math.max(1, Number(node.attrs?.level) || 1));
      return [`${'#'.repeat(level)} ${renderInline(node.content)}`];
    }
    case 'bulletList':
      return renderListItems(node, () => '- ');
    case 'orderedList': {
      const start = Number(node.attrs?.start) || 1;
      return renderListItems(node, (i) => `${start + i}. `);
    }
    case 'taskList':
      return renderListItems(node, (_, item) => (item.attrs?.checked ? '- [x] ' : '- [ ] '));
    case 'blockquote':
      return blocksToLines(node.content).map((line) => (line ? `> ${line}` : '>'));
    case 'codeBlock': {
      const language = typeof node.attrs?.language === 'string' ? node.attrs.language : '';
      return ['```' + language, plainTextOf(node.content), '```'];
    }
    case 'horizontalRule':
      return ['---'];
    case 'table':
      return renderTable(node);
    case 'image':
      return [isRemoteUrl(node.attrs?.src) ? `![${node.attrs?.alt ?? ''}](${node.attrs?.src})` : '_[image]_'];
    default:
      // Unknown containers keep their children rather than losing the text.
      if (node.content) return blocksToLines(node.content);
      return typeof node.text === 'string' ? [node.text] : [];
  }
};

// Blocks are separated by a blank line so Markdown renders them as distinct paragraphs.
const blocksToLines = (nodes: JSONContent[] = []): string[] =>
  nodes.reduce<string[]>((lines, node, index) => {
    const blockLines = blockToLines(node);
    if (index > 0 && lines.length > 0 && blockLines.length > 0) lines.push('');
    return lines.concat(blockLines);
  }, []);

/** Converts a TipTap document tree into Markdown text (no title). */
export const tiptapToMarkdown = (doc: JSONContent): string => blocksToLines(doc.content).join('\n').trimEnd();

const renderMarkdown = ({ title, doc }: ExportContent): string => {
  const heading = title.trim() ? `# ${title.trim()}\n\n` : '';
  return `${heading}${tiptapToMarkdown(doc)}\n`;
};

export const markdownFormat: ExportFormat = {
  id: 'markdown',
  label: 'Markdown (.md)',
  delivery: 'download',
  extension: 'md',
  mimeType: 'text/markdown',
  render: renderMarkdown,
};
