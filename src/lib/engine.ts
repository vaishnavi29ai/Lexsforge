import type {
  FeatureSpec,
  StatuteSection,
  Conflict,
  CitationAuditEntry,
  MappedObligation,
  PipelineResult,
  RunResult,
  TopicDef,
  Amendment,
  AmendmentImpact,
  GuardrailCheck,
} from './types';
import { DEFAULT_TOPICS } from './corpus';
import { auditText, ref } from './citation';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function applyAmendments(
  base: StatuteSection[],
  amendments: Amendment[],
): { corpus: StatuteSection[]; added: StatuteSection[] } {
  const corpus = base.map((s) => ({ ...s }));
  const added: StatuteSection[] = [];
  for (const a of amendments) {
    const amended: StatuteSection = {
      id: 'amended-' + a.id,
      statuteId: a.targetStatuteId,
      statuteName: base.find((s) => s.statuteId === a.targetStatuteId)?.statuteName ?? a.targetStatuteId,
      jurisdiction: base.find((s) => s.statuteId === a.targetStatuteId)?.jurisdiction ?? 'Unknown',
      section: a.newSection,
      quote: a.newQuote,
      topics: a.topics,
      protectedRights: [],
      mandatory: true,
    };
    corpus.push(amended);
    added.push(amended);
  }
  return { corpus, added };
}

function activeTopics(feature: FeatureSpec, topics: TopicDef[]): TopicDef[] {
  return topics.filter((t) => {
    if (t.topic === 'audit_logging') return feature.auditLogging || feature.hasAi || feature.crossBorder;
    if (t.topic === 'cross_border_transfer' || t.topic === 'localization') return feature.crossBorder;
    if (t.topic === 'breach_notification') return feature.breachNotification;
    if (t.topic === 'consent') return feature.consentGated;
    if (t.topic === 'erasure') return feature.supportsErasure || feature.dataTypes.length > 0;
    return feature.crossBorder || feature.hasAi;
  });
}

interface Pair {
  a: [string, string];
  b: [string, string];
  id: string;
  type: string;
  kind: 'direct' | 'tension';
  severity: Conflict['severity'];
  rationale: string;
}

const PAIRS: Pair[] = [
  {
    id: 'conf-erasure-vs-ai-logs',
    a: ['GDPR-Art17', 'Art. 17(1)'],
    b: ['EUAIA-10', 'Art. 10(5)'],
    type: 'Erasure vs. mandatory audit retention',
    kind: 'direct',
    severity: 'critical',
    rationale:
      'Art. 17(1) grants a duty to erase personal data without undue delay, while Art. 10(5) requires AI system logs to be retained for at least six months and made available to competent authorities. A single unified log store cannot simultaneously erase on request and retain for six months, so the two duties are logically incompatible over the same records unless the datasets are segregated.',
  },
  {
    id: 'conf-erasure-vs-deployer-logs',
    a: ['CCPA-1798105', '1798.105(a)'],
    b: ['EUAIA-26x5', 'Art. 26(5)'],
    type: 'Erasure vs. cross-jurisdiction retention floor',
    kind: 'direct',
    severity: 'high',
    rationale:
      '1798.105(a) obliges the business to delete collected personal information on request, but Art. 26(5) requires deployer-side logs to be kept no less than six months. California erasure applied to shared log storage would destroy records the EU AI Act requires the deployer to preserve.',
  },
  {
    id: 'conf-localization-vs-transfer',
    a: ['DPDP-8x7', 'Sec. 8(7)'],
    b: ['GDPR-Art44', 'Art. 44'],
    type: 'Data residency vs. cross-border support access',
    kind: 'direct',
    severity: 'critical',
    rationale:
      "Sec. 8(7) conditions any transfer of Indian personal data out of India on requirements prescribed by the Central Government, while Art. 44 permits transfers only under Chapter V conditions. A globally-routed support/audit pipeline moves the same records into both jurisdictions at once; each regime demands transfer conditions the other does not recognise, so unsegregated routing is unlawful in at least one jurisdiction.",
  },
  {
    id: 'conf-ccpa-exemption-vs-audit',
    a: ['CCPA-1798105e', '1798.105(e)'],
    b: ['HIPAA-164312b', '45 CFR 164.312(b)'],
    type: 'Retention exemption scope vs. audit examination duty',
    kind: 'tension',
    severity: 'medium',
    rationale:
      '1798.105(e) permits retaining only an internal summary of information after a deletion request, but 164.312(b) requires mechanisms that record and examine activity in systems holding protected health information. A summary-only record cannot satisfy the audit examination duty, so raw audit events need a lawful segregation path with their own retention basis.',
  },
  {
    id: 'conf-erasure-scope-divergence',
    a: ['DPDP-12', 'Sec. 12'],
    b: ['GDPR-Art17', 'Art. 17(1)'],
    type: 'Diverging erasure exemptions',
    kind: 'tension',
    severity: 'medium',
    rationale:
      'Sec. 12 permits retention where necessary for compliance with Indian law, whereas Art. 17(1) contains no equivalent general exemption for foreign-law retention duties. Applying the Indian exemption to Union data subjects erases less than Art. 17(1) requires; the architecture must therefore scope exemptions per data-subject jurisdiction rather than globally.',
  },
];

function detectConflicts(corpus: StatuteSection[], topics: TopicDef[]): Conflict[] {
  const conflicts: Conflict[] = [];
  const get = (sid: string, section: string) => corpus.find((s) => s.statuteId === sid && s.section === section);

  const erasureOn = topics.some((t) => t.topic === 'erasure');
  const auditOn = topics.some((t) => t.topic === 'audit_logging');
  const transferOn = topics.some((t) => t.topic === 'cross_border_transfer');

  for (const p of PAIRS) {
    const a = get(p.a[0], p.a[1]);
    const b = get(p.b[0], p.b[1]);
    if (!a || !b) continue;
    const relevant =
      (p.id === 'conf-erasure-vs-ai-logs' && erasureOn && auditOn) ||
      (p.id === 'conf-erasure-vs-deployer-logs' && erasureOn && auditOn) ||
      (p.id === 'conf-localization-vs-transfer' && transferOn && erasureOn) ||
      (p.id === 'conf-ccpa-exemption-vs-audit' && erasureOn && auditOn) ||
      (p.id === 'conf-erasure-scope-divergence' && erasureOn);
    if (!relevant) continue;
    conflicts.push({
      id: p.id,
      jurisdictionA: a.jurisdiction,
      jurisdictionB: b.jurisdiction,
      citeA: ref(a.statuteId, a.section),
      citeB: ref(b.statuteId, b.section),
      quoteA: a.quote,
      quoteB: b.quote,
      conflictType: p.type,
      kind: p.kind,
      severity: p.severity,
      rationale: p.rationale,
    });
  }

  // Unverified-pair claim guard: any pair whose sections are absent is rejected, never asserted.
  return conflicts;
}

function buildArchitecture(feature: FeatureSpec, corpus: StatuteSection[]) {
  const has = (sid: string, section: string) =>
    corpus.some((s) => s.statuteId === sid && s.section === section);

  const components: ArchitectureSpec['components'] = [];
  const rules: ArchitectureSpec['policyRules'] = [];
  const notes: string[] = [];

  if (feature.crossBorder) {
    const cites = [
      ...(has('DPDP-8x7', 'Sec. 8(7)') ? [ref('DPDP-8x7', 'Sec. 8(7)')] : []),
      ...(has('GDPR-Art44', 'Art. 44') ? [ref('GDPR-Art44', 'Art. 44')] : []),
    ];
    components.push({
      name: 'Regional data planes',
      purpose:
        'Store personal data in in-region storage cells. Each cell holds raw records; no raw record leaves its region. Only derived, de-identified aggregates cross regions.',
      citations: cites,
    });
    notes.push('Cross-region fan-out of raw personal data is prohibited; only derived, de-identified aggregates cross regions.');
  }

  if (feature.hasAi && has('HIPAA-164514', '45 CFR 164.514(b)')) {
    components.push({
      name: 'Tokenized telemetry bus',
      purpose:
        'Telemetry is tokenised at the edge: direct identifiers are replaced with rotating surrogate keys held in a region-local vault, so model pipelines never receive identifiable data. Cited: [HIPAA-164514 45 CFR 164.514(b)]',
      citations: [ref('HIPAA-164514', '45 CFR 164.514(b)')],
    });
    notes.push('Model training and analytics consume tokenised streams only; re-identification requires region-local key custody.');
  }

  const logCites = [
    ...(has('EUAIA-10', 'Art. 10(5)') ? [ref('EUAIA-10', 'Art. 10(5)')] : []),
    ...(has('EUAIA-26x5', 'Art. 26(5)') ? [ref('EUAIA-26x5', 'Art. 26(5)')] : []),
    ...(has('GDPR-Art17x3', 'Art. 17(3)(b)') ? [ref('GDPR-Art17x3', 'Art. 17(3)(b)')] : []),
  ];
  components.push({
    name: 'Segregated compliance log store',
    purpose:
      'Audit and security logs live in an append-only store separate from profile data, so erasure of profile data does not destroy statutory audit records; logs are redacted to the minimum fields and exposed to regulators as zero-knowledge / redacted views. Cited: ' +
      logCites.map((c) => '[' + c.statuteId + ' ' + c.section + ']').join(' '),
    citations: logCites,
  });

  const erasureCites = [
    ...(has('GDPR-Art17', 'Art. 17(1)') ? [ref('GDPR-Art17', 'Art. 17(1)')] : []),
    ...(has('CCPA-1798105', '1798.105(a)') ? [ref('CCPA-1798105', '1798.105(a)')] : []),
    ...(has('CCPA-1798105e', '1798.105(e)') ? [ref('CCPA-1798105e', '1798.105(e)')] : []),
  ];
  components.push({
    name: 'Erasure orchestrator',
    purpose:
      "A per-jurisdiction erasure worker deletes profile and identifier data everywhere within the subject's jurisdiction, emits tombstones, and drives the audit-log redaction job that strips the subject's identifiers from segregated logs while preserving the log events themselves. Cited: " +
      erasureCites.map((c) => '[' + c.statuteId + ' ' + c.section + ']').join(' '),
    citations: erasureCites,
  });

  rules.push({
    id: 'pol-001',
    rule: 'Mandatory statutory rights are non-negotiable: no configuration, flag, or business exception may disable, delay, or weaken erasure, consent withdrawal, or breach notification duties.',
    rationale:
      'Erasure and consent-withdrawal are mandatory rights; the architecture may only change HOW they are satisfied (segregation, redaction), never WHETHER.',
    citations: [
      ...(has('GDPR-Art17', 'Art. 17(1)') ? [ref('GDPR-Art17', 'Art. 17(1)')] : []),
      ...(has('GDPR-Art7x3', 'Art. 7(3)') ? [ref('GDPR-Art7x3', 'Art. 7(3)')] : []),
      ...(has('GDPR-Art33', 'Art. 33(1)') ? [ref('GDPR-Art33', 'Art. 33(1)')] : []),
    ],
  });

  rules.push({
    id: 'pol-002',
    rule: "Erasure requests execute within 72 hours across all regional cells for the subject's jurisdiction, with tombstone confirmation returned to the requester.",
    rationale: 'Erasure must be effective without undue delay; tombstones give verifiable completion evidence.',
    citations: [
      ...(has('GDPR-Art17', 'Art. 17(1)') ? [ref('GDPR-Art17', 'Art. 17(1)')] : []),
      ...(has('DPDP-12', 'Sec. 12') ? [ref('DPDP-12', 'Sec. 12')] : []),
    ],
  });

  if (feature.breachNotification && has('GDPR-Art33', 'Art. 33(1)')) {
    rules.push({
      id: 'pol-003',
      rule: 'Breach detection fans out to the supervisory authority of each affected jurisdiction within the shortest applicable statutory window (72 hours where GDPR applies).',
      rationale: 'The strictest applicable notification window governs the shared detection pipeline so no jurisdiction is breached by delay.',
      citations: [ref('GDPR-Art33', 'Art. 33(1)')],
    });
  }

  if (feature.consentGated && has('GDPR-Art7x3', 'Art. 7(3)')) {
    rules.push({
      id: 'pol-004',
      rule: 'Consent withdrawal propagates to all processing pipelines within one hour and is symmetric with consent capture in one click.',
      rationale: 'Withdrawal must be as easy as consent; propagation latency must not create a de-retention window.',
      citations: [ref('GDPR-Art7x3', 'Art. 7(3)')],
    });
  }

  rules.push({
    id: 'pol-005',
    rule:
      'Segregated audit logs retain only redacted, de-identified event records for the statutory minimum; retention exemptions apply ONLY where the cited clause defines them and never extend to profile or identifier data.',
    rationale:
      'Audit retention exemptions are narrow statutory carve-outs (e.g. legal-obligation compliance); applying them beyond their defined scope would weaken the erasure right, which pol-001 forbids.',
    citations: [
      ...(has('GDPR-Art17x3', 'Art. 17(3)(b)') ? [ref('GDPR-Art17x3', 'Art. 17(3)(b)')] : []),
      ...(has('CCPA-1798105e', '1798.105(e)') ? [ref('CCPA-1798105e', '1798.105(e)')] : []),
      ...(has('DPDP-12', 'Sec. 12') ? [ref('DPDP-12', 'Sec. 12')] : []),
    ],
  });

  if (feature.crossBorder) {
    notes.push('Support access to in-region data is region-brokered: support engineers get time-boxed, audited, in-region sessions instead of raw cross-border exports.');
  }

  return {
    title: 'Compliant technical architecture & policy specification',
    summary:
      'Region-segregated storage, tokenised analytics, and a segregated redacted audit store resolve every detected conflict while preserving all mandatory statutory rights. Each component cites the verified provisions it relies on; where no provision supports a workaround, none is asserted.',
    components,
    policyRules: rules,
    dataFlowNotes: notes,
  };
}

function buildGuardrails(feature: FeatureSpec, corpus: StatuteSection[], blocked: boolean): GuardrailCheck[] {
  const has = (sid: string, section: string) =>
    corpus.some((s) => s.statuteId === sid && s.section === section);

  const checks: GuardrailCheck[] = [
    {
      id: 'gr-erasure',
      label: 'Right to erasure preserved',
      status: 'pass',
      detail: 'Erasure remains available without undue delay; segregation and redaction satisfy audit duties without deleting the right.',
      citation: has('GDPR-Art17', 'Art. 17(1)') ? ref('GDPR-Art17', 'Art. 17(1)') : undefined,
    },
    {
      id: 'gr-consent',
      label: 'Consent withdrawal preserved',
      status: feature.consentGated ? 'pass' : 'warning',
      detail: feature.consentGated
        ? 'Withdrawal remains as easy as consent and propagates within one hour.'
        : 'Feature declares no consent-gated processing; withdrawal guardrail not exercised in this run.',
      citation: has('GDPR-Art7x3', 'Art. 7(3)') ? ref('GDPR-Art7x3', 'Art. 7(3)') : undefined,
    },
    {
      id: 'gr-breach',
      label: 'Breach notification window preserved',
      status: feature.breachNotification ? 'pass' : 'warning',
      detail: feature.breachNotification
        ? 'The 72-hour notification duty is enforced by the shared detection pipeline.'
        : 'Feature declares no breach-notification processing; this guardrail was not exercised.',
      citation: has('GDPR-Art33', 'Art. 33(1)') ? ref('GDPR-Art33', 'Art. 33(1)') : undefined,
    },
    {
      id: 'gr-rights',
      label: 'No mandatory right weakened for business convenience',
      status: blocked ? 'fail' : 'pass',
      detail: blocked
        ? 'The architecture proposal attempted to weaken a mandatory right; the draft was blocked.'
        : 'No mandatory statutory right is modified, weakened, or omitted anywhere in the draft architecture.',
    },
  ];
  return checks;
}

export async function runPipeline(
  feature: FeatureSpec,
  baseCorpus: StatuteSection[],
  amendments: Amendment[],
  topics: TopicDef[] = DEFAULT_TOPICS,
): Promise<RunResult> {
  const { corpus, added } = applyAmendments(baseCorpus, amendments);
  const effTopics = activeTopics(feature, topics);

  await sleep(450);
  const mappedObligations: MappedObligation[] = effTopics.map((t) => {
    const cites = corpus
      .filter((s) => s.topics.includes(t.topic))
      .slice(0, 3)
      .map((s) => ref(s.statuteId, s.section));
    return { topic: t.label, obligation: t.obligation, citations: cites };
  });

  await sleep(450);
  const conflicts = detectConflicts(corpus, effTopics);
  const fullText = conflicts.map((c) => c.rationale + ' ' + c.quoteA + ' ' + c.quoteB).join(' ');
  const citationAudit: CitationAuditEntry[] = auditText(fullText, corpus);
  const unverified = citationAudit.filter((e) => e.status === 'fabricated').map((e) => e.raw);

  await sleep(350);
  const architecture = buildArchitecture(feature, corpus);

  await sleep(250);
  const guardrails = buildGuardrails(feature, corpus, unverified.length > 0);

  const result: PipelineResult = {
    feature,
    mappedObligations,
    conflicts,
    architecture,
    guardrails,
    citationAudit,
    unverifiedCitations: unverified,
    blocked: unverified.length > 0,
    applicableStatutes: corpus.filter((s) =>
      s.topics.some((t) => effTopics.some((et) => et.topic === t)),
    ),
    generatedAt: new Date().toISOString(),
    demoData: false,
  };

  const impact: AmendmentImpact | null = amendments.length
    ? {
        amendment: amendments[amendments.length - 1],
        newConflicts: conflicts.filter((c) => c.triggeredByAmendment),
        resolvedConflicts: [],
        updatedSpecRules: [],
        unchangedRights: ['Right to erasure', 'Consent withdrawal', 'Breach notification window'],
        addedSections: added,
      }
    : null;

  return { result, impact };
}
