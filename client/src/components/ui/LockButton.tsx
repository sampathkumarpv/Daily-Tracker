import { C } from '../../theme';
import { IconLock, IconUnlock } from './Icons';

interface Props {
  locked: boolean;
  disabled?: boolean;
  // Shown on hover: says what a click will do, or why it can't be clicked
  title: string;
  onToggle: () => void;
}

/**
 * Padlock toggle shared by notebooks and notecards. The padlock shows the current state;
 * the tooltip explains what a click does. Disabled when a parent lock is in force.
 */
export function LockButton({ locked, disabled = false, title, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={locked}
      style={{
        padding: '4px 8px',
        border: locked ? `1px solid ${C.pencilLight}` : '1px solid transparent',
        background: locked ? C.yellowSoft : 'transparent',
        borderRadius: 4,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        display: 'inline-flex',
        alignItems: 'center',
      }}
    >
      {locked ? <IconLock size={16} /> : <IconUnlock size={16} />}
    </button>
  );
}
