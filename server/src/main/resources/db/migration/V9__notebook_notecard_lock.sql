-- Locks: a locked notebook or notecard is read-only (no edits, deletes, or card changes inside a locked notebook).
-- Defaults to unlocked so existing data keeps working.
ALTER TABLE "Notebook" ADD COLUMN locked BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE "Notecard" ADD COLUMN locked BOOLEAN NOT NULL DEFAULT FALSE;
