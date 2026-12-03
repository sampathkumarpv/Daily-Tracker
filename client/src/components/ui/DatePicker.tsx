import { useState, useRef, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { C, FONTS, SHADOWS } from '../../theme';
import { IconCalendar, IconChevronLeft, IconChevronRight } from './Icons';
import { formatDateToString, parseDateString, getTodayDateString } from '../../utils/dateUtils';

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const GRID_CELLS = 42; // 6 weeks, so the grid height never jumps between months
const PANEL_WIDTH_PX = 280;
const PANEL_GAP_PX = 6;
const VIEWPORT_MARGIN_PX = 8;

interface Props {
  value?: string;                          // YYYY-MM-DD
  onChange: (value: string | undefined) => void;  // undefined = cleared
  label: string;                           // trigger text
  accent?: string;                         // trigger icon/text colour
}

/**
 * Themed date picker popover. Replaces the native <input type="date"> popup,
 * whose appearance the OS controls and cannot be styled.
 */
export function DatePicker({ value, onChange, label, accent = C.inkSoft }: Props) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [viewDate, setViewDate] = useState<Date>(() => parseDateString(value ?? '') ?? new Date());
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape; close on scroll/resize since the panel is fixed-positioned.
  useEffect(() => {
    if (!open) return;
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  const handleOpen = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const maxLeft = window.innerWidth - PANEL_WIDTH_PX - VIEWPORT_MARGIN_PX;
      setPosition({
        top: rect.bottom + PANEL_GAP_PX,
        left: Math.max(VIEWPORT_MARGIN_PX, Math.min(rect.left, maxLeft)),
      });
      // Start the calendar on the selected month, or the current month if none.
      setViewDate(parseDateString(value ?? '') ?? new Date());
    }
    setOpen(!open);
  };

  const select = (dateStr: string | undefined) => {
    onChange(dateStr);
    setOpen(false);
  };

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();
  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const cells = Array.from({ length: GRID_CELLS }, (_, i) => new Date(viewYear, viewMonth, 1 - firstWeekday + i));
  const todayStr = getTodayDateString();

  const shiftMonth = (delta: number) => setViewDate(new Date(viewYear, viewMonth + delta, 1));

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        name="date-picker-trigger"
        onClick={handleOpen}
        title="Click to change date"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          padding: 0,
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          fontFamily: FONTS.kalam,
          fontSize: '0.6875rem',
          color: accent,
        }}
      >
        <IconCalendar size={11} color={accent} />
        <span>{label}</span>
      </button>

      {open && createPortal(
        <div
          ref={panelRef}
          name="date-picker-panel"
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: position.top,
            left: position.left,
            width: PANEL_WIDTH_PX,
            zIndex: 300,
            background: C.paper,
            border: `1.5px solid ${C.pencilLight}`,
            borderRadius: 10,
            boxShadow: SHADOWS.dropdown,
            padding: '0.75rem',
            fontFamily: FONTS.ui,
            color: C.ink,
          }}
        >
          {/* month navigation */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <NavButton onClick={() => shiftMonth(-1)} label="Previous month">
              <IconChevronLeft size={14} color={C.inkSoft} />
            </NavButton>
            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{monthTitle}</span>
            <NavButton onClick={() => shiftMonth(1)} label="Next month">
              <IconChevronRight size={14} color={C.inkSoft} />
            </NavButton>
          </div>

          {/* weekday header */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '0.25rem' }}>
            {WEEKDAY_LABELS.map((d) => (
              <span key={d} style={{ textAlign: 'center', fontSize: '0.6875rem', color: C.pencil }}>{d}</span>
            ))}
          </div>

          {/* day grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: 2 }}>
            {cells.map((cell) => {
              const dateStr = formatDateToString(cell);
              const isSelected = dateStr === value;
              const isToday = dateStr === todayStr;
              const isOutsideMonth = cell.getMonth() !== viewMonth;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => select(dateStr)}
                  aria-label={dateStr}
                  aria-pressed={isSelected}
                  style={{
                    justifySelf: 'center',
                    width: '2rem',
                    height: '2rem',
                    borderRadius: '50%',
                    border: isToday && !isSelected ? `1.5px solid ${C.teal}` : '1.5px solid transparent',
                    background: isSelected ? C.coral : 'transparent',
                    color: isSelected ? C.paper : isOutsideMonth ? C.pencilLight : C.ink,
                    fontFamily: FONTS.ui,
                    fontSize: '0.8125rem',
                    fontWeight: isSelected || isToday ? 600 : 400,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  {cell.getDate()}
                </button>
              );
            })}
          </div>

          {/* footer actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: `1px dashed ${C.pencilLight}` }}>
            <FooterButton onClick={() => select(undefined)} disabled={!value}>Clear</FooterButton>
            <FooterButton onClick={() => select(todayStr)} accent>Today</FooterButton>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function NavButton({ onClick, label, children }: { onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      style={{ display: 'flex', border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.25rem', borderRadius: 6 }}
    >
      {children}
    </button>
  );
}

function FooterButton({ onClick, disabled = false, accent = false, children }: { onClick: () => void; disabled?: boolean; accent?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        border: 'none',
        background: 'transparent',
        cursor: disabled ? 'default' : 'pointer',
        padding: '0.25rem 0.5rem',
        fontFamily: FONTS.ui,
        fontSize: '0.75rem',
        fontWeight: 600,
        color: disabled ? C.pencilLight : accent ? C.coral : C.inkSoft,
      }}
    >
      {children}
    </button>
  );
}
