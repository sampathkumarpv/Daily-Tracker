import { useEffect, useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';

/**
 * Positions a dropdown panel with `position: fixed`, measured from its trigger.
 *
 * Why fixed: a scrollable toolbar (overflow-x: auto) clips absolutely positioned children,
 * so an absolute panel would be cut off. Fixed panels escape that clipping.
 *
 * Why close on scroll: the panel is measured once on open, so it would drift away from its
 * trigger if the toolbar scrolled underneath it. Closing is simpler than tracking every scroll.
 *
 * `rootRef` must wrap both the trigger and the panel. Scroll events from inside it (e.g. the
 * panel's own content) are ignored so the panel stays open while the user uses it.
 */
export function useFixedPanel(
  rootRef: RefObject<HTMLElement | null>,
  open: boolean,
  onDismiss: () => void,
  align: 'left' | 'right' = 'left',
): CSSProperties | null {
  const [anchor, setAnchor] = useState<{ top: number; x: number } | null>(null);

  // Measure before paint so the panel never flashes at the wrong spot
  useLayoutEffect(() => {
    if (!open || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    setAnchor({ top: rect.bottom + 4, x: align === 'left' ? rect.left : rect.right });
  }, [open, align, rootRef]);

  useEffect(() => {
    if (!open) return;
    const handleScroll = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) onDismiss();
    };
    // Capture phase so scrolls of any ancestor (the toolbar strip included) are seen
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', onDismiss);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', onDismiss);
    };
  }, [open, onDismiss, rootRef]);

  if (!open || !anchor) return null;
  return {
    position: 'fixed',
    top: anchor.top,
    left: anchor.x,
    transform: align === 'right' ? 'translateX(-100%)' : undefined,
  };
}
