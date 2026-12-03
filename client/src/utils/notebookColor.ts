import { NOTEBOOK_COLORS } from '../theme';

const LEGACY: Record<string, string> = {
  coral:  'var(--color-coral)',
  teal:   'var(--color-teal)',
  yellow: 'var(--color-yellow)',
  lilac:  'var(--color-lilac)',
  pencil: 'var(--color-pencil)',
};

// Hex equivalents of the legacy keys. Artwork is recoloured in JavaScript, where CSS variables do
// not resolve, so each legacy key needs a fixed hex value.
const LEGACY_HEX: Record<string, string> = {
  coral:  '#f9c0c0',
  teal:   '#b8e0e0',
  yellow: '#f5e6b8',
  lilac:  '#d4c4f0',
  pencil: '#d1d5db',
};

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Resolves a notebook color value to a valid CSS color.
 * Handles legacy theme-key names (e.g. "coral") and
 * new direct hex values (e.g. "#f9c0c0").
 */
export function resolveNotebookColor(color: string): string {
  return LEGACY[color] ?? color;
}

/** Resolves a notebook colour to a plain "#rrggbb" value, for use where CSS variables cannot be used. */
export function notebookHexOf(color: string | null | undefined): string {
  const key = String(color ?? '');
  if (HEX.test(key)) return key.toLowerCase();
  return LEGACY_HEX[key] ?? NOTEBOOK_COLORS[0];
}

/**
 * Picks the back card's colour for a notebook: a palette colour that differs from the front.
 * The choice comes from the notebook id, so it is random across notebooks but stays the same
 * every time the icon is drawn.
 */
export function pickBackCardColor(notebookId: string | number, frontHex: string): string {
  const candidates = NOTEBOOK_COLORS.filter((c) => c.toLowerCase() !== frontHex.toLowerCase());
  // Ids arrive as numbers from the server even though the type says string, so convert before hashing
  const key = String(notebookId);
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return candidates[hash % candidates.length];
}
