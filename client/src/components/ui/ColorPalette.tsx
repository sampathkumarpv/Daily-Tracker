import { useEffect, useState } from 'react';
import { C, FONTS } from '../../theme';

const HEX_PATTERN = /^#?([0-9a-f]{6})$/i;

/** Returns a normalised "#rrggbb" string, or null when the input is not a 6-digit hex colour. */
export const normaliseHexColor = (input: string): string | null => {
  const match = HEX_PATTERN.exec(input.trim());
  return match ? `#${match[1].toLowerCase()}` : null;
};

// Perceived brightness (ITU-R BT.601 weights). Used to pick a tick colour that stays visible.
// Non-hex values (such as theme tokens) count as dark, which gives the light tick.
const isLightColor = (color: string): boolean => {
  const hex = normaliseHexColor(color);
  if (!hex) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
};

interface Props {
  /** Currently selected colour, used to highlight the matching swatch. */
  value: string | null;
  colors: readonly string[];
  columns: number;
  onPick: (hex: string) => void;
}

/**
 * Swatch grid plus a hex field. Generic: it only knows colours, so any screen can use it.
 * The hex field accepts "#rrggbb" or "rrggbb" and applies as soon as a full value is typed.
 */
export function ColorPalette({ value, colors, columns, onPick }: Props) {
  const selected = value ? normaliseHexColor(value) : null;
  const [draft, setDraft] = useState(selected ?? '');

  // Keep the field in step when the colour changes from a swatch click
  useEffect(() => {
    setDraft(selected ?? '');
  }, [selected]);

  const draftColor = normaliseHexColor(draft);

  return (
    <div name="color-palette" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1.25rem)`,
          gap: '0.1875rem',
        }}
      >
        {colors.map((color) => {
          const isSelected = selected === normaliseHexColor(color);
          return (
            <button
              key={color}
              type="button"
              onClick={() => onPick(color)}
              title={color}
              aria-label={`Colour ${color}`}
              style={{
                width: '1.25rem',
                height: '1.25rem',
                padding: 0,
                borderRadius: '0.1875rem',
                background: color,
                border: isSelected ? `0.125rem solid ${C.ink}` : `0.0625rem solid ${C.pencilLight}`,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* The tick makes the chosen swatch obvious even when two colours look alike */}
              {isSelected && (
                <span
                  aria-hidden="true"
                  style={{ color: isLightColor(color) ? C.ink : C.paper, fontSize: '0.75rem', fontWeight: 700, lineHeight: 1 }}
                >
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
        {/* Live preview of what the field currently holds */}
        <span
          aria-hidden="true"
          style={{
            width: '1rem',
            height: '1rem',
            flexShrink: 0,
            borderRadius: '0.1875rem',
            border: `0.0625rem solid ${C.pencilLight}`,
            background: draftColor ?? 'transparent',
          }}
        />
        <input
          type="text"
          value={draft}
          placeholder="#rrggbb"
          maxLength={7}
          onChange={(e) => {
            const typed = e.target.value;
            setDraft(typed);
            // A complete hex value applies straight away, so no Apply step is needed
            const hex = normaliseHexColor(typed);
            if (hex && hex !== selected) onPick(hex);
          }}
          style={{
            flex: 1,
            minWidth: 0,
            padding: '0.125rem 0.25rem',
            fontFamily: FONTS.ui,
            fontSize: '0.75rem',
            color: C.ink,
            background: C.paper,
            border: `0.0625rem solid ${draft && !draftColor ? C.coral : C.pencilLight}`,
            borderRadius: '0.1875rem',
          }}
        />
      </div>
    </div>
  );
}
