-- One-time: give every existing notecard a random light background.
-- The palette must match NOTECARD_TINTS in client/src/theme.ts.
-- Hex pastels are pre-lightened (50% towards white) so they sit with the kanban tints.
UPDATE "Notecard"
SET tint = (ARRAY[
    'var(--color-coralSoft)',
    'var(--color-tealSoft)',
    'var(--color-yellowSoft)',
    'var(--color-lilacSoft)',
    '#fce0e0',
    '#fae0ec',
    '#dcf0f0',
    '#eae2f8',
    '#e4f0dc',
    '#faf3dc',
    '#dceaf4',
    '#f4eadc'
])[1 + floor(random() * 12)::int];
