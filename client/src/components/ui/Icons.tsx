/**
 * ============================================================================
 * ICON REGISTRY - Single source of truth for all icons
 * ============================================================================
 *
 * USAGE IN COMPONENTS:
 *   import { IconBell, IconPlus, IconSearch } from '../ui/Icons';
 *   <IconBell size={16} color={C.ink} />
 *
 * WHY CENTRALIZED?
 *   • Change an icon once → updates everywhere
 *   • Easy to swap between custom SVGs and libraries
 *   • Consistent naming and API across the app
 *
 * TO SWITCH TO LUCIDE (or other library):
 *   1. npm i lucide-react
 *   2. Replace custom SVG with:
 *      import { Bell } from 'lucide-react';
 *      export const IconBell = Bell;
 *   3. All usages automatically get the new icon
 *
 * NAMING CONVENTION:
 *   • Always prefix with "Icon" → IconBell, IconPlus, IconTrash
 *   • Matches the action/object → IconSearch, IconCalendar, IconBook
 *
 * ============================================================================
 */

import { C, FONTS, HIGHLIGHT_COLORS, TEXT_COLORS } from '../../theme';
import { useRecoloredImage } from '../../hooks/useRecoloredImage';
import {
  brushHexOf,
  CRAYON_RED_BAND,
  MARKER_GREEN_BAND,
  MARKER_ICON_SRC,
  TEXT_COLOR_ICON_SRC,
} from '../../editor/highlighterTool';

const svgProps = (color: string, size: number) => ({
  width: size,
  height: size,
  fill: 'none',
  stroke: color,
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

// Export glyph: supplied as a PNG (public/images/export-icon.png), so it keeps its own colours
// and ignores the `color` prop. Used for "export / download" actions.
export const IconExport = ({ size = 14 }: { size?: number }) => (
  // Rotated 90° counter-clockwise (CSS -90deg) to match the requested orientation; the PNG itself is unchanged
  <img
    src="/images/export-icon.png"
    alt=""
    width={size}
    height={size}
    style={{ display: 'block', transform: 'rotate(-90deg)' }}
  />
);

const HIGHLIGHT_DEFAULT_COLOR = HIGHLIGHT_COLORS[0].value;
const TEXT_DEFAULT_COLOR = TEXT_COLORS[0].value;

/**
 * Colour-tinted artwork with a colour bar underneath. Only the chosen hue band of the artwork
 * takes `color`; the rest is shown as drawn. The bar runs from the left edge, where the tool's
 * tip is, to the right, like a stroke made with that tool.
 */
interface ColorMarkerIconProps {
  src: string;
  hueBand: { hueMin: number; hueMax: number; minSaturation: number };
  /** Colour to use when none is set. Must be a theme token that carries a hex fallback. */
  defaultColor: string;
  size?: number;
  color?: string;
}

const ColorMarkerIcon = ({ src, hueBand, defaultColor, size = 16, color }: ColorMarkerIconProps) => {
  const activeColor = color ?? defaultColor;
  const tinted = useRecoloredImage(src, hueBand, brushHexOf(activeColor));
  const strokeHeight = Math.max(2, Math.round(size / 6));
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', width: size }}>
      <img src={tinted} alt="" width={size} height={size} style={{ display: 'block' }} />
      <span
        aria-hidden="true"
        style={{ display: 'block', width: size, height: strokeHeight, marginTop: 1, borderRadius: 1, background: activeColor }}
      />
    </span>
  );
};

// Highlighter: Icons8 marker artwork (icons8-marker-pen-80.png). Its green band and tip take the brush colour.
export const IconHighlighter = ({ size = 16, color }: { size?: number; color?: string }) => (
  <ColorMarkerIcon
    src={MARKER_ICON_SRC}
    hueBand={MARKER_GREEN_BAND}
    defaultColor={HIGHLIGHT_DEFAULT_COLOR}
    size={size}
    color={color}
  />
);

// Text colour: Icons8 crayon artwork (icons8-crayon-80.png). Its red band takes the text colour.
// The red hues wrap around 0°, so the band runs from 330° through 0° to 20°.
export const IconTextColor = ({ size = 16, color }: { size?: number; color?: string }) => (
  <ColorMarkerIcon
    src={TEXT_COLOR_ICON_SRC}
    hueBand={CRAYON_RED_BAND}
    defaultColor={TEXT_DEFAULT_COLOR}
    size={size}
    color={color}
  />
);

// Image glyph: PNG (public/images/image-icon.png), keeps its own colours and ignores `color`.
// Used for "insert image" actions.
export const IconImage = ({ size = 14 }: { size?: number }) => (
  <img src="/images/image-icon.png" alt="" width={size} height={size} style={{ display: 'block' }} />
);

// Toolbar glyphs supplied as PNGs (public/images/*). They keep their own colours and ignore
// `color`. Each is decorative: the button's title/aria-label carries the name, not the picture.
const PngGlyph = ({ src, size }: { src: string; size: number }) => (
  <img src={src} alt="" width={size} height={size} style={{ display: 'block' }} />
);

export const IconReminder = ({ size = 20 }: { size?: number }) => (
  <PngGlyph src="/images/reminder-icon.png" size={size} />
);

export const IconTable = ({ size = 20 }: { size?: number }) => (
  <PngGlyph src="/images/table-icon.png" size={size} />
);

export const IconList = ({ size = 20 }: { size?: number }) => (
  <PngGlyph src="/images/list-icon.png" size={size} />
);

export const IconCode = ({ size = 20 }: { size?: number }) => (
  <PngGlyph src="/images/code-icon.png" size={size} />
);

export const IconDate = ({ size = 20 }: { size?: number }) => (
  <PngGlyph src="/images/date-icon.png" size={size} />
);

export const IconChecklist = ({ size = 20 }: { size?: number }) => (
  <PngGlyph src="/images/checkbox-icon.png" size={size} />
);

export const IconFile = ({ size = 20 }: { size?: number }) => (
  <PngGlyph src="/images/file-icon.png" size={size} />
);

// Link glyph is drawn at 45° so the chain reads diagonally; rotation is CSS, the PNG is untouched
export const IconLink = ({ size = 20 }: { size?: number }) => (
  <img
    src="/images/link-icon.png"
    alt=""
    width={size}
    height={size}
    style={{ display: 'block', transform: 'rotate(45deg)' }}
  />
);

// Colour palette glyph: PNG (public/images/color-palette-icon.png), keeps its own colours.
export const IconPalette = ({ size = 16 }: { size?: number }) => (
  <img src="/images/color-palette-icon.png" alt="" width={size} height={size} style={{ display: 'block' }} />
);

// Padlock glyphs: closed when locked, open when unlocked
export const IconLock = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.ink, size)} viewBox="0 0 16 16">
    <rect x="3.5" y="7" width="9" height="6.5" rx="1.2" />
    <path d="M5.5 7 V5 A2.5 2.5 0 0 1 10.5 5 V7" />
  </svg>
);

export const IconUnlock = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.ink, size)} viewBox="0 0 16 16">
    <rect x="3.5" y="7" width="9" height="6.5" rx="1.2" />
    <path d="M5.5 7 V5 A2.5 2.5 0 0 1 10.5 5" />
  </svg>
);

export const IconClip = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M11.5 7.5 L6.8 12.2 Q4.8 14.2 3.3 12.7 Q1.8 11.2 3.8 9.2 L9.5 3.5 Q11 2 12.3 3.3 Q13.6 4.6 12.1 6.1 L7 11.2 Q6.3 11.9 5.7 11.3 Q5.1 10.7 5.8 10 L10 5.8" />
  </svg>
);

export const IconPlus = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.ink, size)} viewBox="0 0 16 16">
    <path d="M8 2.5 V13.5 M2.5 8 H13.5" />
  </svg>
);

export const IconSearch = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <circle cx="7" cy="7" r="4.5" />
    <path d="M10.5 10.5 L14 14" />
  </svg>
);

export const IconCalendar = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <rect x="2" y="3.5" width="12" height="10.5" rx="1" />
    <path d="M5 2 V5 M11 2 V5 M2 7 H14" />
  </svg>
);

export const IconBell = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M3.5 11.5 Q3 11 3.3 10.3 L4 9 V6.5 Q4 3.5 8 3.5 Q12 3.5 12 6.5 V9 L12.7 10.3 Q13 11 12.5 11.5 Z" />
    <path d="M6.5 13.2 Q7 14.2 8 14.2 Q9 14.2 9.5 13.2" />
  </svg>
);

// Full-colour illustrations from public/images; they keep their own colours, so no colour prop
const IllustrationIcon = ({ src, size }: { src: string; size: number }) => (
  <img src={src} alt="" width={size} height={size} style={{ display: 'block', objectFit: 'contain' }} />
);

export const IconFolders = ({ size = 14 }: { size?: number }) => (
  <IllustrationIcon src="/images/folders.png" size={size} />
);

export const IconTopics = ({ size = 14 }: { size?: number }) => (
  <IllustrationIcon src="/images/topics.png" size={size} />
);

// Notebook icon: outlined book with a title line and a bottom page strip (24-unit grid)
export const IconBook = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color ?? C.pencil}
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4.5 2.5 H19.5 V17.5" />
    <path d="M4.5 2.5 V21.5 H19.5" />
    <path d="M4.5 17.5 H19.5" />
    <path d="M17.5 17.5 V21.5" />
    <path d="M8 7.25 H16" />
  </svg>
);

export const IconGrip = ({ size = 12, color }: { size?: number; color?: string }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 10 14" fill={color ?? C.pencilLight}>
    <circle cx="3" cy="3" r="1.1" />
    <circle cx="7" cy="3" r="1.1" />
    <circle cx="3" cy="7" r="1.1" />
    <circle cx="7" cy="7" r="1.1" />
    <circle cx="3" cy="11" r="1.1" />
    <circle cx="7" cy="11" r="1.1" />
  </svg>
);

export const IconX = ({ size = 16, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M3 3 L13 13 M13 3 L3 13" />
  </svg>
);

// Filled bin (solid body, handle, lid bar; paper-coloured slots) — not a stroke icon
export const IconTrash = ({ size = 16, color }: { size?: number; color?: string }) => {
  const fillColor = color ?? C.pencil;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill={fillColor} stroke="none">
      <rect x="4" y="0" width="6.4" height="1.6" rx="0.8" />
      <rect x="0" y="3.25" width="14.4" height="1.6" rx="0.8" />
      <path d="M1.6 4.8 H12.8 V12.9 Q12.8 16 9.7 16 H4.7 Q1.6 16 1.6 12.9 Z" />
      <rect x="4.8" y="6.4" width="1.6" height="6.4" rx="0.8" fill={C.paper} />
      <rect x="8" y="6.4" width="1.6" height="6.4" rx="0.8" fill={C.paper} />
    </svg>
  );
};

export const IconExpand = ({ size = 16, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M2 6 V2 H6 M10 2 H14 V6 M14 10 V14 H10 M6 14 H2 V10" />
  </svg>
);

export const IconCollapse = ({ size = 16, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M6 2 V6 H2 M14 6 H10 V2 M10 14 V10 H14 M2 10 H6 V14" />
  </svg>
);

export const IconArrowRight = ({ size = 16, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M3 8 H13 M9 4 L13 8 L9 12" />
  </svg>
);

export const IconChevronLeft = ({ size = 16, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M10 3 L5 8 L10 13" />
  </svg>
);

export const IconChevronRight = ({ size = 16, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M6 3 L11 8 L6 13" />
  </svg>
);

export const IconClock = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 4.5 V8 L10.5 10" />
  </svg>
);

export const IconTrendingUp = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M2 12 L6 8 L9 11 L14 4 M10 4 H14 V8" />
  </svg>
);

export const IconCheckCircle = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="6.5" />
    <path d="M5 8 L7 10 L11 6" />
  </svg>
);

export const IconFileText = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M4 2 H10 L12 4 V14 H4 Z M10 2 V4 H12 M6 7 H10 M6 9.5 H10 M6 12 H8" />
  </svg>
);

export const IconFilter = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M2 3 H14 L9.5 8.5 V12.5 L6.5 14 V8.5 Z" />
  </svg>
);

export const IconFolder = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M2 4 H6 L7.5 2.5 H14 V13 H2 Z M2 5.5 H14" />
  </svg>
);

export const IconChevronDown = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M3 6 L8 11 L13 6" />
  </svg>
);

export const IconLayers = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M8 2 L14 5 L8 8 L2 5 Z" />
    <path d="M2 8 L8 11 L14 8" />
    <path d="M2 11 L8 14 L14 11" />
  </svg>
);

export const IconSettings = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="2.5" />
    <path d="M8 1.5 V3.5 M8 12.5 V14.5 M1.5 8 H3.5 M12.5 8 H14.5 M3 3 L4.5 4.5 M11.5 11.5 L13 13 M3 13 L4.5 11.5 M11.5 4.5 L13 3" />
  </svg>
);

export const IconEdit = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <path d="M11 2 L14 5 L5 14 H2 V11 Z M9 4 L12 7" />
  </svg>
);

export function SketchAvatar({
  size = 22,
  letter = 'M',
  color,
}: {
  size?: number;
  letter?: string;
  color?: string;
}) {
  const c = color ?? C.coral;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: 'absolute', inset: 0 }}>
        <circle cx="12" cy="12" r="10.5" fill={c} stroke={C.ink} strokeWidth="1.4" />
      </svg>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONTS.head,
          fontSize: size * 0.6,
          color: C.paper,
          fontWeight: 700,
        }}
      >
        {letter}
      </span>
    </div>
  );
}

export function SketchCheck({
  checked,
  size = 16,
  stroke,
  onChange,
}: {
  checked: boolean;
  size?: number;
  stroke?: string;
  onChange?: () => void;
}) {
  const s = stroke ?? C.ink;
  return (
    <span
      onClick={onChange}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        cursor: onChange ? 'pointer' : 'default',
      }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} overflow="visible">
        <rect
          x="1"
          y="1"
          width={size - 2}
          height={size - 2}
          rx="2"
          fill="none"
          stroke={s}
          strokeWidth="1.6"
        />
        {checked && (
          <path
            d={`M ${size * 0.2} ${size * 0.55} L ${size * 0.42} ${size * 0.78} L ${size * 0.85} ${size * 0.25}`}
            fill="none"
            stroke={C.coral}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </span>
  );
}

export const IconUser = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg {...svgProps(color ?? C.pencil, size)} viewBox="0 0 16 16">
    <circle cx="8" cy="5" r="3" />
    <path d="M2 14.5 Q2 9.5 8 9.5 Q14 9.5 14 14.5 Z" />
  </svg>
);

export const IconLogOut = ({ size = 14, color }: { size?: number; color?: string }) => (
  <svg fill="none" stroke={color ?? C.pencil} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width={size} height={size} viewBox="0 0 16 16">
    <path d="M6 2.5 H3 Q1.5 2.5 1.5 4 V12 Q1.5 13.5 3 13.5 H6" />
    <path d="M6.5 8 H14.5 M11.5 5 L14.5 8 L11.5 11" />
  </svg>
);
