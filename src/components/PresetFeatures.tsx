import type { FeatureSpec } from '@/lib/types';

export const PRESETS: { key: string; label: string; spec: FeatureSpec }[] = [
  {
    key: 'cross-border-ai-telemetry',
    label: 'Cross-Border AI Telemetry & Support Logs',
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
    },
  },
  {
    key: 'global-profile-deletion-sync',
    label: 'Global User Profile & Deletion Sync',
    spec: {
      featureName: 'Global User Profile & Deletion Sync',
      description:
        'A unified user profile service with a global deletion sync: erasure requests propagate to every region within 72 hours.',
      dataTypes: ['profile_data', 'identifiers'],
      regions: ['European Union', 'India', 'California, United States'],
      hasAi: false,
      crossBorder: true,
      supportsErasure: true,
      breachNotification: true,
      consentGated: true,
      auditLogging: true,
    },
  },
  {
    key: 'us-only-analytics',
    label: 'US-Only Product Analytics',
    spec: {
      featureName: 'US-Only Product Analytics',
      description:
        'De-identified product analytics for United States customers only; no cross-border routing of personal data.',
      dataTypes: ['telemetry'],
      regions: ['United States'],
      hasAi: false,
      crossBorder: false,
      supportsErasure: false,
      breachNotification: false,
      consentGated: false,
      auditLogging: false,
    },
  },
  {
    key: 'ai-health-triage',
    label: 'AI Health Triage Assistant (HIPAA scope)',
    spec: {
      featureName: 'AI Health Triage Assistant',
      description:
        'A high-risk AI assistant that processes patient-reported symptoms and clinical history, with full audit logging and de-identified analytics export.',
      dataTypes: ['health_data', 'identifiers', 'telemetry', 'audit_logs'],
      regions: ['United States', 'European Union'],
      hasAi: true,
      crossBorder: true,
      supportsErasure: true,
      breachNotification: true,
      consentGated: true,
      auditLogging: true,
    },
  },
];
