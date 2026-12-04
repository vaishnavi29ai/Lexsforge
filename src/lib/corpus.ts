import type { TopicDef, Amendment } from './types';

export const DEFAULT_TOPICS: TopicDef[] = [
  {
    topic: 'erasure',
    label: 'Right to erasure',
    obligation: 'Users must be able to have their personal data deleted without undue delay on request.',
    dataTypes: ['identifiers', 'profile_data'],
  },
  {
    topic: 'consent',
    label: 'Consent & withdrawal',
    obligation: 'Processing based on consent must allow withdrawal as easily as consent was given.',
    dataTypes: ['identifiers', 'profile_data'],
  },
  {
    topic: 'cross_border_transfer',
    label: 'Cross-border transfer',
    obligation: "Personal data moving out of a jurisdiction must satisfy that jurisdiction's transfer conditions.",
    dataTypes: ['telemetry', 'support_logs'],
  },
  {
    topic: 'audit_logging',
    label: 'Audit logging & retention',
    obligation: 'System activity must be logged and retained for the statutory minimum where required.',
    dataTypes: ['telemetry', 'audit_logs'],
  },
  {
    topic: 'breach_notification',
    label: 'Breach notification',
    obligation: 'Personal data breaches must be reported to the competent authority within the statutory window.',
    dataTypes: ['telemetry', 'profile_data'],
  },
  {
    topic: 'localization',
    label: 'Data localization / residency',
    obligation: 'Certain regulators require personal data to remain in-region or meet prescribed transfer conditions before leaving.',
    dataTypes: ['telemetry', 'support_logs', 'profile_data'],
  },
  {
    topic: 'de_identification',
    label: 'De-identification',
    obligation: 'Analytics may use only data sets from which direct identifiers have been removed under the cited standard.',
    dataTypes: ['telemetry', 'support_logs'],
  },
];

export const DEFAULT_AMENDMENTS: Amendment[] = [
  {
    id: 'amend-dpdp-audit',
    label: 'DPDP Amendment 2026 — Mandatory Audit Log Retention',
    summary:
      'India prescribes a new duty: Data Fiduciaries must retain operational and audit logs linked to Indian Data Principals for at least 12 months, and such logs are exempt from erasure requests. This collides with the unconditional erasure right for the same records.',
    targetStatuteId: 'DPDP-12',
    targetSection: 'Sec. 12',
    newSection: 'Sec. 16A',
    newQuote:
      'Notwithstanding anything contained in section 12, a Data Fiduciary shall retain operational, security and audit logs pertaining to the processing of personal data of Data Principals for a period of not less than twelve months, and such logs shall be exempt from erasure requests for the purposes of security, audit and statutory reporting.',
    topics: ['erasure', 'audit_logging'],
  },
  {
    id: 'amend-gdpr-localization',
    label: 'GDPR Amendment 2026 — Union Residency for Operational Logs',
    summary:
      'The Union introduces a strict residency floor: operational and support logs of Union data subjects must be stored and processed exclusively within the Union, overriding Chapter V transfer permissions for those records.',
    targetStatuteId: 'GDPR-Art44',
    targetSection: 'Art. 44',
    newSection: 'Art. 44a',
    newQuote:
      'Operational logs, telemetry and support records relating to data subjects in the Union shall be stored and processed exclusively within the territory of the Union. The conditions of this Chapter shall not authorise the transfer of such records to third countries, including for security or audit purposes.',
    topics: ['cross_border_transfer', 'localization', 'audit_logging'],
  },
];

export const JURISDICTIONS = [
  'European Union',
  'India',
  'United States',
  'California, United States',
  'United Kingdom',
  'Brazil',
  'Canada',
  'Singapore',
];

export const DATA_TYPES = [
  'identifiers',
  'profile_data',
  'telemetry',
  'support_logs',
  'audit_logs',
  'health_data',
  'payment_data',
];
