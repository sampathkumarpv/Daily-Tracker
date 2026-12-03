/**
 * TipTap extension set for notecard bodies.
 *
 * Shared by the live editor and by exports. The export must use the same schema as
 * the editor, otherwise a saved body could render differently on export (for example,
 * tables or task lists would be dropped as unknown nodes).
 */
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import { common, createLowlight } from 'lowlight';

// Created once and reused: extension objects are configuration only, so sharing them is safe.
const lowlight = createLowlight(common);

export const notecardExtensions = [
  StarterKit.configure({
    codeBlock: false, // We use CodeBlockLowlight instead
    heading: {
      levels: [1, 2],
    },
  }),
  Underline,
  TextStyle,
  Color,
  Highlight.configure({
    multicolor: true,
  }),
  TaskList,
  TaskItem.configure({
    nested: true,
  }),
  CodeBlockLowlight.configure({
    lowlight,
  }),
  Placeholder.configure({
    placeholder: 'Start writing...',
  }),
  Image.configure({
    inline: true,
    allowBase64: true,
  }),
  Link.extend({
    inclusive: false, // Don't extend link when typing at the end
  }).configure({
    openOnClick: true,
    autolink: true,
    defaultProtocol: 'https',
    HTMLAttributes: {
      target: '_blank',
      rel: 'noopener noreferrer',
    },
  }),
  Table.configure({
    resizable: true,
    HTMLAttributes: {
      class: 'notecard-table',
    },
  }),
  TableRow,
  TableHeader,
  TableCell,
];
