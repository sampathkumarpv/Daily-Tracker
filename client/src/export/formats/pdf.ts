import type { ExportFormat } from '../types';
import { renderHtmlDocument } from './html';

// PDF is the HTML document sent to the print dialog. Reusing renderHtmlDocument means
// PDF and HTML exports always look the same. The user chooses "Save as PDF" in the dialog.
export const pdfFormat: ExportFormat = {
  id: 'pdf',
  label: 'PDF (print)',
  delivery: 'print',
  extension: 'pdf',
  mimeType: 'application/pdf',
  render: renderHtmlDocument,
};
