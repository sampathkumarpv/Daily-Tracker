import { generateHTML } from '@tiptap/core';
import { notecardExtensions } from '../../editor/notecardExtensions';
import { C, FONTS } from '../../theme';
import type { ExportContent, ExportFormat } from '../types';

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Styles are built from the app's theme tokens so an exported page matches the app.
 * The page is standalone (it cannot load app CSS), so the CSS is embedded inline.
 * Printing uses the same document, so the PDF format reuses this stylesheet.
 */
const buildStylesheet = (): string => `
  :root { color-scheme: light; }
  body {
    margin: 0 auto;
    max-width: 46rem;
    padding: 2rem 1.5rem;
    background: ${C.paper};
    color: ${C.ink};
    font-family: ${FONTS.body};
    font-size: 1rem;
    line-height: 1.6;
  }
  h1 { font-size: 1.75rem; margin: 0 0 1rem; }
  h2 { font-size: 1.25rem; margin: 1.5rem 0 0.5rem; }
  p { margin: 0.5rem 0; }
  a { color: ${C.inkSoft}; }
  blockquote { margin: 0.75rem 0; padding-left: 0.75rem; border-left: 0.2rem solid ${C.pencilLight}; color: ${C.pencil}; }
  pre { background: ${C.paperDark}; padding: 0.75rem; border-radius: 0.25rem; overflow-x: auto; font-size: 0.875rem; }
  code { font-family: ${FONTS.body}; }
  img { max-width: 100%; height: auto; }
  hr { border: none; border-top: 0.1rem dashed ${C.pencilLight}; margin: 1.25rem 0; }
  table.notecard-table, table { border-collapse: collapse; margin: 0.75rem 0; }
  table.notecard-table td, table.notecard-table th, table td, table th {
    border: 0.1rem solid ${C.pencilLight};
    padding: 0.375rem 0.5rem;
    vertical-align: top;
  }
  ul[data-type="taskList"] { list-style: none; padding-left: 0.25rem; }
  ul[data-type="taskList"] li { display: flex; gap: 0.5rem; align-items: flex-start; }
  ul[data-type="taskList"] li[data-checked="true"] > div { text-decoration: line-through; color: ${C.pencil}; }
  mark { background: ${C.yellowSoft}; padding: 0 0.125rem; }
  @media print {
    body { background: none; padding: 0; max-width: none; }
    a { color: inherit; text-decoration: none; }
  }
`;

/** Renders a complete, standalone HTML document for a notecard or any TipTap document. */
export const renderHtmlDocument = ({ title, doc }: ExportContent): string => {
  const safeTitle = escapeHtml(title.trim());
  // generateHTML uses the same extension set as the editor, so the output matches what the user sees.
  const bodyHtml = generateHTML(doc, notecardExtensions);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle || 'Untitled'}</title>
<style>${buildStylesheet()}</style>
</head>
<body>
${safeTitle ? `<h1>${safeTitle}</h1>\n` : ''}${bodyHtml}
</body>
</html>
`;
};

export const htmlFormat: ExportFormat = {
  id: 'html',
  label: 'HTML (.html)',
  delivery: 'download',
  extension: 'html',
  mimeType: 'text/html',
  render: renderHtmlDocument,
};
