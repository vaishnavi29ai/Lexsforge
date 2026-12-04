import { useState } from 'react';
import { Play, BookOpen, ScrollText, X } from 'lucide-react';
import type { FeatureSpec, StatuteSection } from '@/lib/types';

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
];

interface Props {
  spec: FeatureSpec;
  onChange: (spec: FeatureSpec) => void;
  corpus: StatuteSection[];
  onOpenCorpus: () => void;
  onRun: () => void;
  running: boolean;
  hasResult: boolean;
}

const TOGGLES: { key: keyof FeatureSpec; label: string }[] = [
  { key: 'crossBorder', label: 'Cross-border data flows' },
  { key: 'hasAi', label: 'AI / model processing' },
  { key: 'supportsErasure', label: 'Erasure requests handled' },
  { key: 'breachNotification', label: 'Breach notification in scope' },
  { key: 'consentGated', label: 'Consent-based processing' },
  { key: 'auditLogging', label: 'Audit logging in scope' },
];

export default function InputPanel({ spec, onChange, corpus, onOpenCorpus, onRun, running, hasResult }: Props) {
  const [showCorpus, setShowCorpus] = useState(false);

  return (
    <aside className="flex h-full flex-col gap-4 overflow-y-auto border-r border-slate-200 bg-white p-5">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Feature under evaluation</h2>
        <div className="mt-3 grid gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => onChange(p.spec)}
              className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                spec.featureName === p.spec.featureName
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-600" htmlFor="feature-name">Feature name</label>
        <input
          id="feature-name"
          value={spec.featureName}
          onChange={(e) => onChange({ ...spec, featureName: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
        />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-600" htmlFor="feature-desc">Description</label>
        <textarea
          id="feature-desc"
          rows={3}
          value={spec.description}
          onChange={(e) => onChange({ ...spec, description: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm leading-relaxed focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
        />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-600" htmlFor="data-types">Data types (comma separated)</label>
        <input
          id="data-types"
          value={spec.dataTypes.join(', ')}
          onChange={(e) =>
            onChange({ ...spec, dataTypes: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
        />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-600" htmlFor="regions">Target regions (comma separated)</label>
        <input
          id="regions"
          value={spec.regions.join(', ')}
          onChange={(e) =>
            onChange({ ...spec, regions: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })
          }
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
        />
      </div>

      <div className="grid gap-2">
        <span className="text-xs font-medium text-slate-600">Processing characteristics</span>
        {TOGGLES.map((t) => (
          <label key={t.key} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(spec[t.key])}
              onChange={(e) => onChange({ ...spec, [t.key]: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-200"
            />
            {t.label}
          </label>
        ))}
      </div>

      <button
        onClick={onOpenCorpus}
        className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        <BookOpen className="h-4 w-4" />
        Statute corpus ({corpus.length} sections)
      </button>

      <button
        onClick={onRun}
        disabled={running}
        className="mt-auto flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Play className="h-4 w-4" />
        {running ? 'Running pipeline…' : hasResult ? 'Re-run evaluation' : 'Run evaluation'}
      </button>

      {showCorpus && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => setShowCorpus(false)}>
          <div
            className="flex max-h-[80vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <div className="flex items-center gap-2">
                <ScrollText className="h-5 w-5 text-slate-500" />
                <h3 className="font-semibold text-slate-900">Statute corpus</h3>
                <span className="text-xs text-slate-500">{corpus.length} verbatim sections</span>
              </div>
              <button onClick={() => setShowCorpus(false)} className="rounded p-1 hover:bg-slate-100" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid gap-3">
                {corpus.map((s) => (
                  <div key={s.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="rounded bg-slate-900 px-1.5 py-0.5 text-xs text-white">{s.statuteId}</code>
                      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">{s.section}</code>
                      <span className="text-xs text-slate-500">{s.statuteName} · {s.jurisdiction}</span>
                      {s.mandatory && (
                        <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
                          mandatory
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">“{s.quote}”</p>
                    {s.topics.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {s.topics.map((t) => (
                          <span key={t} className="rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">
                New sections added by simulated amendments appear here automatically.
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
