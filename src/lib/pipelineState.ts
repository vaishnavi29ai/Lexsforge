import type { AgentStep, FeatureSpec, TopicDef } from '@/lib/types';

export const EMPTY_STEPS: AgentStep[] = [
  { id: 'mapper', name: 'Feature Analysis Agent', role: 'Analyzes the proposed feature and its data flows.', status: 'pending', detail: '' },
  { id: 'jurisdiction', name: 'Jurisdiction Mapping Agent', role: 'Identifies applicable regulatory frameworks per region.', status: 'pending', detail: '' },
  { id: 'retrieval', name: 'Statutory Retrieval Agent', role: 'Retrieves exact statutory sections from the corpus.', status: 'pending', detail: '' },
  { id: 'obligations', name: 'Obligation Extraction Agent', role: 'Extracts legal obligations tied to verified provisions.', status: 'pending', detail: '' },
  { id: 'conflicts', name: 'Conflict Detection Agent', role: 'Proves direct conflicts and operational tensions.', status: 'pending', detail: '' },
  { id: 'architecture', name: 'Architecture Resolution Agent', role: 'Proposes compliant technical architectures.', status: 'pending', detail: '' },
  { id: 'validation', name: 'Compliance Validation Agent', role: 'Validates citations and mandatory statutory rights.', status: 'pending', detail: '' },
  { id: 'reevaluator', name: 'Amendment Monitoring Agent', role: 'Re-evaluates when regulations change mid-run.', status: 'pending', detail: '' },
];

export const IDLE = {
  spec: {
    featureName: 'Cross-Border AI Telemetry & Support Logs',
    description:
      'Ship AI product telemetry and support chat logs to a global analytics plane; regional support engineers can open sessions against any region.',
    dataTypes: ['telemetry', 'support_logs', 'identifiers'],
    regions: ['European Union', 'India', 'United States'],
    hasAi: true,
    crossBorder: true,
    supportsErasure: true,
    breachNotification: true,
    consentGated: true,
    auditLogging: true,
  } as FeatureSpec,
  topics: [] as TopicDef[],
};
