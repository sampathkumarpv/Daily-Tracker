import { useState, useEffect } from 'react';
import { C, FONTS, SHADOWS, OVERLAYS } from '../../theme';
import { SketchBox, SketchButton } from '../ui/SketchBox';
import { IconBell, IconX, IconTrash, IconClock } from '../ui/Icons';
import type { Reminder, Task } from '../../types';

interface Props {
  task: Task;
  reminders: Reminder[];
  onAddReminder: (data: { label: string; dueAt: number; repeatRule?: string }) => void;
  onDeleteReminder: (id: number) => void;
  onClose: () => void;
}

const REPEAT_OPTIONS = [
  { value: '', label: 'No repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

function formatReminderTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow = date.toDateString() === tomorrow.toDateString();

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (isToday) return `Today at ${timeStr}`;
  if (isTomorrow) return `Tomorrow at ${timeStr}`;

  return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ` at ${timeStr}`;
}

function getRepeatLabel(rule?: string): string {
  if (!rule) return '';
  const opt = REPEAT_OPTIONS.find((o) => o.value === rule);
  return opt ? ` (${opt.label})` : '';
}

export function ReminderModal({ task, reminders, onAddReminder, onDeleteReminder, onClose }: Props) {
  // Get existing reminders for this task
  const taskReminders = reminders.filter(
    (r) => r.entityType === 'task' && r.entityId === task.id
  );

  // Form state
  const [date, setDate] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    return now.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    return now.toTimeString().slice(0, 5);
  });
  const [repeatRule, setRepeatRule] = useState('');
  const [label, setLabel] = useState(task.title);

  // Update label when task title changes
  useEffect(() => {
    setLabel(task.title);
  }, [task.title]);

  const handleSubmit = () => {
    if (!date || !time) return;

    const dateTime = new Date(`${date}T${time}`);
    const dueAt = dateTime.getTime();

    // Don't allow past reminders
    if (dueAt < Date.now()) {
      return;
    }

    onAddReminder({
      label: label || task.title,
      dueAt,
      repeatRule: repeatRule || undefined,
    });

    // Reset form
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    setDate(now.toISOString().slice(0, 10));
    setTime(now.toTimeString().slice(0, 5));
    setRepeatRule('');
  };

  const isPastDate = () => {
    if (!date || !time) return false;
    const dateTime = new Date(`${date}T${time}`);
    return dateTime.getTime() < Date.now();
  };

  return (
    <div
      data-testid="reminder-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: OVERLAYS.modal,
        backdropFilter: 'blur(3px)',
        zIndex: 400,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
      onClick={onClose}
    >
      <div
        data-testid="reminder-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          background: C.paper,
          padding: 22,
          width: '100%',
          maxWidth: 440,
          maxHeight: '85vh',
          borderRadius: 8,
          boxShadow: SHADOWS.modal,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          overflow: 'hidden',
        }}
      >
        <SketchBox stroke={C.ink} strokeWidth={2} rough={1.2} radius={6} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Header */}
          <div data-testid="reminder-modal-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IconBell size={18} color={C.coral} />
            <span style={{ fontFamily: FONTS.caveat, fontSize: 22, fontWeight: 700, color: C.ink }}>
              Set Reminder
            </span>
            <div style={{ flex: 1 }} />
            <button
              onClick={onClose}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 4 }}
            >
              <IconX size={16} color={C.pencil} />
            </button>
          </div>

          {/* Task info */}
          <div
            data-testid="reminder-task-info"
            style={{
              fontFamily: FONTS.kalam,
              fontSize: 12,
              color: C.pencil,
              padding: '8px 12px',
              background: C.paperDark,
              borderRadius: 6,
            }}
          >
            For task: <span style={{ color: C.ink, fontWeight: 500 }}>{task.title}</span>
          </div>

          {/* Existing reminders */}
          {taskReminders.length > 0 && (
            <div data-testid="existing-reminders" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontFamily: FONTS.caveat, fontSize: 16, fontWeight: 600, color: C.ink }}>
                Active Reminders
              </span>
              {taskReminders.map((reminder) => (
                <div
                  key={reminder.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    background: reminder.fired ? C.tealSoft : C.yellowSoft,
                    borderRadius: 6,
                  }}
                >
                  <IconClock size={14} color={reminder.fired ? C.teal : C.yellow} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: FONTS.architects, fontSize: 12, color: C.ink }}>
                      {formatReminderTime(reminder.dueAt)}
                      {getRepeatLabel(reminder.repeatRule)}
                    </div>
                    {reminder.fired && (
                      <div style={{ fontFamily: FONTS.kalam, fontSize: 10, color: C.teal, marginTop: 2 }}>
                        Fired
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => onDeleteReminder(reminder.id)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                    title="Delete reminder"
                  >
                    <IconTrash size={14} color={C.pencil} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* New reminder form */}
          <div data-testid="new-reminder-form" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span style={{ fontFamily: FONTS.caveat, fontSize: 16, fontWeight: 600, color: C.ink }}>
              {taskReminders.length > 0 ? 'Add Another Reminder' : 'New Reminder'}
            </span>

            {/* Label input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontFamily: FONTS.kalam, fontSize: 11, color: C.pencil }}>
                Label (optional)
              </label>
              <div style={{ position: 'relative' }}>
                <SketchBox stroke={C.pencilLight} strokeWidth={1.3} rough={0.7} radius={4} />
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder={task.title}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontFamily: FONTS.architects,
                    fontSize: 13,
                    color: C.ink,
                  }}
                />
              </div>
            </div>

            {/* Date and Time row */}
            <div style={{ display: 'flex', gap: 12 }}>
              {/* Date input */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontFamily: FONTS.kalam, fontSize: 11, color: C.pencil }}>
                  Date
                </label>
                <div style={{ position: 'relative' }}>
                  <SketchBox stroke={C.pencilLight} strokeWidth={1.3} rough={0.7} radius={4} />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontFamily: FONTS.kalam,
                      fontSize: 13,
                      color: C.ink,
                    }}
                  />
                </div>
              </div>

              {/* Time input */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label style={{ fontFamily: FONTS.kalam, fontSize: 11, color: C.pencil }}>
                  Time
                </label>
                <div style={{ position: 'relative' }}>
                  <SketchBox stroke={C.pencilLight} strokeWidth={1.3} rough={0.7} radius={4} />
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontFamily: FONTS.kalam,
                      fontSize: 13,
                      color: C.ink,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Repeat selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontFamily: FONTS.kalam, fontSize: 11, color: C.pencil }}>
                Repeat
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {REPEAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setRepeatRule(opt.value)}
                    style={{
                      padding: '6px 14px',
                      border: `1.5px solid ${repeatRule === opt.value ? C.coral : C.pencilLight}`,
                      borderRadius: 16,
                      background: repeatRule === opt.value ? C.coralSoft : 'transparent',
                      fontFamily: FONTS.kalam,
                      fontSize: 12,
                      color: repeatRule === opt.value ? C.ink : C.pencil,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Past date warning */}
            {isPastDate() && (
              <div
                style={{
                  fontFamily: FONTS.kalam,
                  fontSize: 11,
                  color: C.coral,
                  padding: '6px 10px',
                  background: C.coralSoft,
                  borderRadius: 4,
                }}
              >
                Cannot set a reminder in the past. Please select a future date and time.
              </div>
            )}
          </div>

          {/* Footer */}
          <div data-testid="reminder-modal-footer" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button
              onClick={onClose}
              style={{
                padding: '8px 18px',
                border: 'none',
                background: 'transparent',
                fontFamily: FONTS.caveat,
                fontSize: 15,
                color: C.pencil,
                cursor: 'pointer',
              }}
            >
              close
            </button>
            <SketchButton
              onClick={handleSubmit}
              fill={isPastDate() ? C.pencilLight : C.coral}
              style={{ cursor: isPastDate() ? 'not-allowed' : 'pointer' }}
            >
              <IconBell size={14} color={C.paper} />
              <span style={{ marginLeft: 6 }}>Set Reminder</span>
            </SketchButton>
          </div>
        </div>
      </div>
    </div>
  );
}
