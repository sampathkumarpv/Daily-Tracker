import { useCallback, useEffect, useRef, useState } from 'react';
import { C, FONTS } from '../../theme';
import { useFixedPanel } from '../../hooks/useFixedPanel';

export interface OverflowMenuItem {
  id: string;
  // Plain text or a styled node, so callers can show e.g. a bold "B"
  label: React.ReactNode;
  onSelect: () => void;
  isActive?: boolean;
}

interface Props {
  items: readonly OverflowMenuItem[];
  title?: string;
}

/**
 * Generic "more actions" dropdown. It holds no logic of its own: each item carries its own
 * callback, so it can be reused anywhere a toolbar needs to tuck actions away.
 */
export function OverflowMenu({ items, title = 'More' }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setOpen(false), []);
  const panelStyle = useFixedPanel(rootRef, open, closeMenu, 'right');

  // Close on outside click or Escape, so the menu never stays open over the editor
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const choose = (item: OverflowMenuItem) => {
    setOpen(false);
    item.onSelect();
  };

  return (
    <div name="overflow-menu" ref={rootRef} style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        title={title}
        aria-label={title}
        aria-haspopup="menu"
        aria-expanded={open}
        style={{
          padding: '4px 8px',
          fontFamily: FONTS.ui,
          fontSize: '0.75rem',
          fontWeight: 600,
          color: C.inkSoft,
          border: open ? `1px solid ${C.pencilLight}` : '1px solid transparent',
          background: open ? C.yellowSoft : 'transparent',
          borderRadius: 4,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        ⋯
      </button>

      {open && (
        <div
          name="overflow-menu-list"
          role="menu"
          style={{
            ...panelStyle,
            zIndex: 20,
            minWidth: '8rem',
            padding: '0.25rem',
            background: C.paper,
            border: `1.5px solid ${C.ink}`,
            borderRadius: 4,
            boxShadow: '0 0.25rem 0.75rem rgba(0, 0, 0, 0.12)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => choose(item)}
              style={{
                padding: '0.375rem 0.625rem',
                textAlign: 'left',
                fontFamily: FONTS.ui,
                fontSize: '0.75rem',
                fontWeight: item.isActive ? 600 : 400,
                color: C.ink,
                background: item.isActive ? C.yellowSoft : 'transparent',
                border: 'none',
                borderRadius: 3,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.yellowSoft)}
              onMouseLeave={(e) => (e.currentTarget.style.background = item.isActive ? C.yellowSoft : 'transparent')}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
