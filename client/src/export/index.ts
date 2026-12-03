/**
 * Public API of the export framework.
 *
 * Usage from any component:
 *   import { EXPORT_FORMATS, runExport } from '../export';
 *   runExport('html', { title, doc: editor.getJSON() });
 *
 * To add a format: create it under `formats/` and append it to EXPORT_FORMATS below.
 */
import { htmlFormat } from './formats/html';
import { markdownFormat } from './formats/markdown';
import { pdfFormat } from './formats/pdf';
import { buildExportFileName, downloadTextFile, printHtmlDocument } from './fileDelivery';
import type { ExportContent, ExportFormat } from './types';

export type { ExportContent, ExportFormat, ExportDelivery } from './types';

export const EXPORT_FORMATS: readonly ExportFormat[] = [markdownFormat, htmlFormat, pdfFormat];

export const getExportFormat = (formatId: string): ExportFormat | undefined =>
  EXPORT_FORMATS.find((format) => format.id === formatId);

/** Renders the content in the chosen format and delivers it (file download or print dialog). */
export const runExport = (formatId: string, content: ExportContent): void => {
  const format = getExportFormat(formatId);
  if (!format) throw new Error(`Unknown export format: ${formatId}`);

  const output = format.render(content);
  if (format.delivery === 'print') {
    printHtmlDocument(output);
    return;
  }
  downloadTextFile(buildExportFileName(content.title, format.extension), output, format.mimeType);
};
