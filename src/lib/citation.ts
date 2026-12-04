import type { CitationRef, CitationAuditEntry, StatuteSection } from './types';

// Citation format: [StatuteId Section], e.g. [GDPR-Art17 Art. 17(1)]
export const CITE_REGEX = /\[([A-Za-z0-9_-]+)\s+([^\]]+)\]/g;

export function collectCitations(text: string): CitationAuditEntry[] {
  const out: CitationAuditEntry[] = [];
  let m: RegExpExecArray | null;
  CITE_REGEX.lastIndex = 0;
  while ((m = CITE_REGEX.exec(text)) !== null) {
    out.push({ raw: m[0], resolvedTo: null, status: 'fabricated' });
  }
  return out;
}

export function verifyEntry(entry: CitationAuditEntry, corpus: StatuteSection[]): CitationAuditEntry {
  const raw = entry.raw.slice(1, -1);
  const sp = raw.indexOf(' ');
  const statuteId = raw.slice(0, sp);
  const section = raw.slice(sp + 1);
  const hit = corpus.find((s) => s.statuteId === statuteId && s.section === section);
  return hit
    ? { ...entry, resolvedTo: hit.statuteName, status: 'verified' }
    : { ...entry, status: 'fabricated' };
}

export function auditText(text: string, corpus: StatuteSection[]): CitationAuditEntry[] {
  return collectCitations(text).map((e) => verifyEntry(e, corpus));
}

export function ref(statuteId: string, section: string): CitationRef {
  return { statuteId, section, verified: true };
}
