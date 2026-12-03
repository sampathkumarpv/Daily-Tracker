/**
 * Browser delivery helpers shared by every export format.
 * Formats describe what to produce; this module decides how it reaches the user.
 */

const MAX_FILENAME_LENGTH = 80;
const FALLBACK_BASE_NAME = 'export';
// Characters that are invalid in filenames on macOS and Windows.
const INVALID_FILENAME_CHARS = /[\\/:*?"<>|]+/g;

/** Builds a safe filename from a title, e.g. ("Meeting: notes", "md") → "Meeting notes.md". */
export const buildExportFileName = (title: string, extension: string): string => {
  const base = title.replace(INVALID_FILENAME_CHARS, '').trim().slice(0, MAX_FILENAME_LENGTH);
  return `${base || FALLBACK_BASE_NAME}.${extension}`;
};

/** Saves text as a file through a temporary link click. */
export const downloadTextFile = (fileName: string, content: string, mimeType: string): void => {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revoke after the click is dispatched; revoking synchronously can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

/**
 * Opens a complete HTML document in the print dialog. The user picks "Save as PDF" there,
 * because browsers cannot write PDF files directly from web code without a library.
 *
 * A hidden iframe is used instead of window.open(), which popup blockers often stop.
 */
export const printHtmlDocument = (html: string): void => {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, {
    position: 'fixed',
    right: '0',
    bottom: '0',
    width: '0',
    height: '0',
    border: '0',
  });

  frame.onload = () => {
    const frameWindow = frame.contentWindow;
    if (!frameWindow) {
      frame.remove();
      return;
    }
    // Removed only after the print dialog closes, so the content stays available while printing.
    frameWindow.addEventListener('afterprint', () => frame.remove(), { once: true });
    frameWindow.focus();
    frameWindow.print();
  };

  frame.srcdoc = html;
  document.body.appendChild(frame);
};
