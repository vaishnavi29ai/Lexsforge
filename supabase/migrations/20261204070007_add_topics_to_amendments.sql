/*
# Add topics to amendments

1. Modified Tables
- `amendments`: new `topics` text array column so a simulated amendment can declare the
  regulatory topics it touches (used by the conflict detector).
2. Security
- No change: table already has RLS with anon+authenticated CRUD grants; the existing
  table-level grants cover the new column.
*/

ALTER TABLE amendments ADD COLUMN IF NOT EXISTS topics text[] NOT NULL DEFAULT '{}';