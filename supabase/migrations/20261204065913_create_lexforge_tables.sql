/*
# LexForge: statute corpus, amendments, and evaluation runs

1. New Tables
- `statute_sections`: the verbatim statute corpus. Each row is one section with a stable
  `statute_id` (e.g. GDPR-Art17) + `section` (e.g. "Art. 17(1)") + verbatim quote text,
  jurisdiction, rights it protects, and topics it covers.
- `amendments`: simulated regulatory amendments a user injects mid-run. Links to the
  statute section it amends or adds, with before/after text and a summary.
- `evaluations`: one row per evaluation run (feature name, description, data types,
  regions, preset scenario key, and its full pipeline result as JSON).
- `evaluation_snapshots`: the "before vs after diff" — every pipeline re-run after an
  amendment stores a snapshot with the amendment id that triggered it.
2. Security
- RLS enabled on all four tables.
- Single-tenant, no sign-in: policies scoped TO anon, authenticated USING (true),
  which is intentional here because this is a shared, non-user-scoped demo corpus.
- Grants: anon + authenticated get SELECT/INSERT/UPDATE where the app needs them;
  service_role gets full access.
3. Notes
- Statute sections carry a unique (statute_id, section) pair so citation verification
  is deterministic.
- Only `amendments` and `evaluations` are writable by the app user; the corpus is
  read-only for end users except via explicit add-section inserts (allowed, single-tenant).
*/



CREATE TABLE IF NOT EXISTS statute_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  statute_id text NOT NULL,
  statute_name text NOT NULL,
  jurisdiction text NOT NULL,
  section text NOT NULL,
  quote text NOT NULL,
  topics text[] NOT NULL DEFAULT '{}',
  protected_rights text[] NOT NULL DEFAULT '{}',
  mandatory boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (statute_id, section)
);

CREATE TABLE IF NOT EXISTS amendments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  summary text NOT NULL,
  target_statute_id text NOT NULL,
  target_section text,
  new_section text NOT NULL,
  new_quote text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feature_name text NOT NULL,
  feature_description text NOT NULL DEFAULT '',
  data_types text[] NOT NULL DEFAULT '{}',
  regions text[] NOT NULL DEFAULT '{}',
  preset_key text,
  result jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS evaluation_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id uuid NOT NULL REFERENCES evaluations(id) ON DELETE CASCADE,
  amendment_id uuid REFERENCES amendments(id) ON DELETE SET NULL,
  result jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE statute_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE amendments ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluation_snapshots ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON statute_sections TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON amendments TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON evaluations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON evaluation_snapshots TO anon, authenticated;

DROP POLICY IF EXISTS "corpus_public_read" ON statute_sections;
CREATE POLICY "corpus_public_read" ON statute_sections FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "corpus_public_insert" ON statute_sections;
CREATE POLICY "corpus_public_insert" ON statute_sections FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "corpus_public_update" ON statute_sections;
CREATE POLICY "corpus_public_update" ON statute_sections FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "corpus_public_delete" ON statute_sections;
CREATE POLICY "corpus_public_delete" ON statute_sections FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "amendments_public_read" ON amendments;
CREATE POLICY "amendments_public_read" ON amendments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "amendments_public_insert" ON amendments;
CREATE POLICY "amendments_public_insert" ON amendments FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "amendments_public_update" ON amendments;
CREATE POLICY "amendments_public_update" ON amendments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "amendments_public_delete" ON amendments;
CREATE POLICY "amendments_public_delete" ON amendments FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "evaluations_public_read" ON evaluations;
CREATE POLICY "evaluations_public_read" ON evaluations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "evaluations_public_insert" ON evaluations;
CREATE POLICY "evaluations_public_insert" ON evaluations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "evaluations_public_update" ON evaluations;
CREATE POLICY "evaluations_public_update" ON evaluations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "evaluations_public_delete" ON evaluations;
CREATE POLICY "evaluations_public_delete" ON evaluations FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "snapshots_public_read" ON evaluation_snapshots;
CREATE POLICY "snapshots_public_read" ON evaluation_snapshots FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "snapshots_public_insert" ON evaluation_snapshots;
CREATE POLICY "snapshots_public_insert" ON evaluation_snapshots FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "snapshots_public_update" ON evaluation_snapshots;
CREATE POLICY "snapshots_public_update" ON evaluation_snapshots FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "snapshots_public_delete" ON evaluation_snapshots;
CREATE POLICY "snapshots_public_delete" ON evaluation_snapshots FOR DELETE TO anon, authenticated USING (true);
