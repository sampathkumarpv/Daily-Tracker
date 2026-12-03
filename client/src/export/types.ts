import type { JSONContent } from '@tiptap/core';

/**
 * What any export format receives. Deliberately generic: a notecard, a topic, or any other
 * rich-text document can be exported by passing its title and TipTap JSON tree.
 */
export interface ExportContent {
  title: string;
  doc: JSONContent;
}

/**
 * How the rendered output reaches the user:
 * - 'download': saved as a file (uses `extension` and `mimeType`)
 * - 'print': opened in the print dialog, where the user can choose "Save as PDF"
 */
export type ExportDelivery = 'download' | 'print';

/**
 * A single export format. Adding a format means adding one object that implements this
 * interface and listing it in `export/index.ts`. Nothing else needs to change.
 */
export interface ExportFormat {
  /** Stable key used by the UI and `runExport`. Never change once shipped. */
  id: string;
  /** Label shown in menus. */
  label: string;
  delivery: ExportDelivery;
  /** File extension without the dot, used when delivery is 'download'. */
  extension: string;
  mimeType: string;
  /** Pure function: content in, document text out. Keeps formats easy to test. */
  render: (content: ExportContent) => string;
}
