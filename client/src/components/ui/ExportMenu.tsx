import { useEffect, useRef, useState } from 'react';
import { C, FONTS } from '../../theme';
import { IconExport } from './Icons';

export interface ExportMenuOption {
  id: string;
  label: string;
}

interface Props {
  options: readonly ExportMenuOption[];
  onSelect: (optionId: string) => void;
  title?: string;
}

/**
 * Generic export dropdown. It knows nothing about notecards or formats: it shows whatever
 * options it is given and reports the chosen id. Reuse it anywhere an export is offered.
 */
export function ExportMenu({ options, onSelect, title = 'Export' }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape. Without this the menu stays open over the editor.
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

  const choose = (optionId: string) => {
    setOpen(false);
    onSelect(optionId);
  };

  return (
    <div name="export-menu" ref={rootRef} style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        title={title}
        aria-label={title}
        aria-haspopup="menu"
        aria-expanded={open}
        style={{
          padding: '4px 8px',
          border: open ? `1px solid ${C.pencilLight}` : '1px solid transparent',
          background: open ? C.yellowSoft : 'transparent',
          borderRadius: 4,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        <IconExport size={16} />
      </button>

      {open && (
        <div
          name="export-menu-list"
          role="menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 0.25rem)',
            right: 0,
            zIndex: 20,
            minWidth: '10rem',
            padding: '0.25rem',
            background: C.paper,
            border: `1.5px solid ${C.ink}`,
            borderRadius: 4,
            boxShadow: '0 0.25rem 0.75rem rgba(0, 0, 0, 0.12)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              role="menuitem"
              onClick={() => choose(option.id)}
              style={{
                padding: '0.375rem 0.625rem',
                textAlign: 'left',
                fontFamily: FONTS.ui,
                fontSize: '0.75rem',
                color: C.ink,
                background: 'transparent',
                border: 'none',
                borderRadius: 3,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.yellowSoft)}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
