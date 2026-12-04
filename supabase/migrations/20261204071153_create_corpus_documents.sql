/*
# Add corpus_documents table for LexForge corpus uploads

1. New Tables
- `corpus_documents`: uploaded regulatory source documents (PDF/DOCX/TXT) with their
  extracted plain text where automatic extraction was possible, and a status column
  ('extracted' or 'manual_entry_required').
2. Security
- RLS enabled; single-tenant no-auth app so policies scoped TO anon, authenticated
  USING (true), which is intentional for this shared demo corpus.
- Grants: anon + authenticated CRUD.
*/

CREATE TABLE IF NOT EXISTS corpus_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL,
  size_bytes bigint,
  extracted_text text,
  status text NOT NULL DEFAULT 'registered',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE corpus_documents ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON corpus_documents TO anon, authenticated;

DROP POLICY IF EXISTS "docs_public_read" ON corpus_documents;
CREATE POLICY "docs_public_read" ON corpus_documents FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "docs_public_insert" ON corpus_documents;
CREATE POLICY "docs_public_insert" ON corpus_documents FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "docs_public_update" ON corpus_documents;
CREATE POLICY "docs_public_update" ON corpus_documents FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "docs_public_delete" ON corpus_documents;
CREATE POLICY "docs_public_delete" ON corpus_documents FOR DELETE TO anon, authenticated USING (true);
