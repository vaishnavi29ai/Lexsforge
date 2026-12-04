export interface FeatureSpec {
  featureName: string;
  description: string;
  dataTypes: string[];
  regions: string[];
  hasAi: boolean;
  crossBorder: boolean;
  supportsErasure: boolean;
  breachNotification: boolean;
  consentGated: boolean;
  auditLogging: boolean;
}

export interface StatuteSection {
  id: string;
  statuteId: string;
  statuteName: string;
  jurisdiction: string;
  section: string;
  quote: string;
  topics: string[];
  protectedRights: string[];
  mandatory: boolean;
  sourceDoc?: string | null;
}

export interface CorpusDocument {
  id: string;
  name: string;
  kind: string;
  sizeBytes: number | null;
  extractedText: string | null;
  status: string;
  createdAt: string;
}

export interface CitationRef {
  statuteId: string;
  section: string;
  verified: boolean;
}

export interface Conflict {
  id: string;
  jurisdictionA: string;
  jurisdictionB: string;
  citeA: CitationRef;
  citeB: CitationRef;
  quoteA: string;
  quoteB: string;
  conflictType: string;
  kind: 'direct' | 'tension';
  severity: 'critical' | 'high' | 'medium';
  rationale: string;
  triggeredByAmendment?: string;
  unverified?: boolean;
}

export interface CitationAuditEntry {
  raw: string;
  resolvedTo: string | null;
  status: 'verified' | 'fabricated';
}

export interface GuardrailCheck {
  id: string;
  label: string;
  status: 'pass' | 'fail' | 'warning';
  detail: string;
  citation?: CitationRef;
}

export interface ArchitectureSpec {
  title: string;
  summary: string;
  components: SpecComponent[];
  policyRules: PolicyRule[];
  dataFlowNotes: string[];
}

export interface SpecComponent {
  name: string;
  purpose: string;
  citations: CitationRef[];
}

export interface PolicyRule {
  id: string;
  rule: string;
  rationale: string;
  citations: CitationRef[];
}

export interface AgentStep {
  id: string;
  name: string;
  role: string;
  status: 'pending' | 'running' | 'done' | 'blocked';
  detail: string;
  durationMs?: number;
}

export interface PipelineResult {
  feature: FeatureSpec;
  mappedObligations: MappedObligation[];
  conflicts: Conflict[];
  architecture: ArchitectureSpec;
  guardrails: GuardrailCheck[];
  citationAudit: CitationAuditEntry[];
  unverifiedCitations: string[];
  blocked: boolean;
  applicableStatutes: StatuteSection[];
  generatedAt: string;
  demoData: boolean;
}

export interface MappedObligation {
  topic: string;
  obligation: string;
  citations: CitationRef[];
}

export interface Amendment {
  id: string;
  label: string;
  summary: string;
  targetStatuteId: string;
  targetSection: string | null;
  newSection: string;
  newQuote: string;
  topics: string[];
}

export interface AmendmentImpact {
  amendment: Amendment;
  newConflicts: Conflict[];
  resolvedConflicts: string[];
  updatedSpecRules: string[];
  unchangedRights: string[];
  addedSections: StatuteSection[];
}

export interface DiffSnapshot {
  id: string;
  label: string;
  before: PipelineResult;
  after: PipelineResult;
  impact: AmendmentImpact;
  at: string;
}

export interface RunResult {
  result: PipelineResult;
  impact: AmendmentImpact | null;
}

export interface TopicDef {
  topic: string;
  label: string;
  obligation: string;
  dataTypes: string[];
}

export interface AuditEvent {
  id: string;
  at: string;
  kind: string;
  label: string;
  detail: string;
}

export interface EvidenceRef {
  id: string;
  statuteId: string;
  section: string;
  quote: string;
  jurisdiction: string;
  usedIn: string[];
}
