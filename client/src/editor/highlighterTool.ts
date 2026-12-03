/**
 * Marker tools for the notecard editor.
 *
 * - Highlighter: drag over text and it is highlighted in the chosen highlight colour.
 * - Crayon: drag over text and it takes the chosen text colour.
 *
 * Each tool shows its own artwork as the pointer, with the part that carries the colour
 * tinted to the brush colour. Both tools have their tip at the bottom left, so one click point works for both.
 */
import { hexToRgb, recolorImage, type RecolorOptions } from '../utils/recolorImage';

/** A piece of artwork plus the hue band that carries the colour. */
export interface ToolArtwork {
  src: string;
  hueBand: Pick<RecolorOptions, 'hueMin' | 'hueMax' | 'minSaturation'>;
}

// Icons8 marker artwork: its green band and tip take the highlight colour.
export const MARKER_ICON_SRC = '/images/highlighter-icon.png';
export const MARKER_GREEN_BAND = { hueMin: 70, hueMax: 170, minSaturation: 0.2 } as const;
export const HIGHLIGHTER_ARTWORK: ToolArtwork = { src: MARKER_ICON_SRC, hueBand: MARKER_GREEN_BAND };

// Icons8 crayon artwork: its red band takes the text colour. Red hues wrap around 0°, so the band runs 330° → 20°.
export const TEXT_COLOR_ICON_SRC = '/images/text-color-icon.png';
export const CRAYON_RED_BAND = { hueMin: 330, hueMax: 20, minSaturation: 0.25 } as const;
export const CRAYON_ARTWORK: ToolArtwork = { src: TEXT_COLOR_ICON_SRC, hueBand: CRAYON_RED_BAND };

const DEFAULT_BRUSH_HEX = '#fef08a';
// Cursors are kept small so they read as a pointer, not a sticker.
const CURSOR_SIZE_PX = 32;
// Hotspot: the tip (bottom-left of the 32px cursor), so the stroke starts under the pointer.
const TIP_X = 3;
const TIP_Y = 27;

const HEX_IN_TOKEN = /#[0-9a-f]{6}/i;

/**
 * Returns the hex colour for a brush value. Theme tokens look like "var(--x, #fef08a)", so the
 * fallback hex is used. Plain hex values are returned as they are.
 */
export const brushHexOf = (brushColor: string): string => {
  const match = HEX_IN_TOKEN.exec(brushColor);
  return match ? match[0].toLowerCase() : DEFAULT_BRUSH_HEX;
};

/**
 * Builds a tool's cursor for a brush colour. Resolves to a CSS `cursor` value, using the text
 * cursor as the fallback if the image cannot be prepared.
 */
export const loadToolCursor = async (artwork: ToolArtwork, brushColor: string): Promise<string> => {
  const target = hexToRgb(brushHexOf(brushColor));
  if (!target) return 'text';
  const dataUrl = await recolorImage(artwork.src, {
    ...artwork.hueBand,
    target,
    outputWidth: CURSOR_SIZE_PX,
  });
  return `url("${dataUrl}") ${TIP_X} ${TIP_Y}, text`;
};
