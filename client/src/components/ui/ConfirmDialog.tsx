import { useEffect } from 'react';
import { C, FONTS, SHADOWS, OVERLAYS } from '../../theme';
import { SketchBox } from './SketchBox';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// In-app replacement for window.confirm; styled to match the New Notebook popup
export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      style={{
        position: 'fixed',
        inset: 0,
        background: OVERLAYS.modal,
        backdropFilter: 'blur(3px)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          background: C.paper,
          padding: 24,
          width: '100%',
          maxWidth: 400,
          borderRadius: 8,
          boxShadow: SHADOWS.modal,
        }}
      >
        <SketchBox stroke={C.ink} strokeWidth={2} rough={1.2} radius={6} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 id="confirm-dialog-title" style={{ fontFamily: FONTS.head, fontSize: 24, fontWeight: 700, color: C.ink, margin: '0 0 12px' }}>
            {title}
          </h2>
          <p style={{ fontFamily: FONTS.body, fontSize: 14, color: C.inkSoft, lineHeight: 1.5, margin: '0 0 20px' }}>
            {message}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button
              onClick={onCancel}
              style={{
                padding: '8px 16px',
                border: `1.5px solid ${C.pencilLight}`,
                borderRadius: 6,
                background: 'transparent',
                fontFamily: FONTS.ui,
                fontSize: 13,
                color: C.inkSoft,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: 6,
                background: C.coral,
                fontFamily: FONTS.ui,
                fontSize: 13,
                color: C.paper,
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
