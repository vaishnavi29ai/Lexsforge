import { CheckCircle2, Circle, Loader2, Ban, Play, ShieldCheck } from 'lucide-react';
import type { AgentStep, FeatureSpec, GuardrailCheck, PipelineResult } from '@/lib/types';
import { PRESETS } from '@/components/PresetFeatures';
import { JURISDICTIONS, DATA_TYPES } from '@/lib/corpus';
import { GuardrailBadge } from '@/components/Badges';

interface Props {
  spec: FeatureSpec;
  onChange: (spec: FeatureSpec) => void;
  corpus: never[];
  onRun: () => void;
  running: boolean;
  steps: AgentStep[];
  guardrails: GuardrailCheck[];
  result: PipelineResult | null;
}

const TOGGLES: { key: keyof FeatureSpec; label: string }[] = [
  { key: 'crossBorder', label: 'Cross-border data flows' },
  { key: 'hasAi', label: 'AI / model processing' },
  { key: 'supportsErasure', label: 'Erasure requests handled' },
  { key: 'breachNotification', label: 'Breach notification in scope' },
  { key: 'consentGated', label: 'Consent-based processing' },
  { key: 'auditLogging', label: 'Audit logging in scope' },
];

const ICONS = { pending: Circle, running: Loader2, done: CheckCircle2, blocked: Ban } as const;
const COLORS = { pending: 'text-slate-300', running: 'text-sky-600 animate-spin', done: 'text-emerald-600', blocked: 'text-red-600' };

export default function NewAnalysis({ spec, onChange, onRun, running, steps, guardrails, result }: Props) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold">Feature under evaluation</h3>
        <div className="mt-3 grid gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => onChange(p.spec)}
              className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                spec.featureName === p.spec.featureName
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-xs font-medium text-slate-600" htmlFor="fa-name">Feature name</label>
        <input
          id="fa-name"
          value={spec.featureName}
          onChange={(e) => onChange({ ...spec, featureName: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
        />

        <label className="mt-3 block text-xs font-medium text-slate-600" htmlFor="fa-desc">Product description / data flows</label>
        <textarea
          id="fa-desc"
          rows={3}
          value={spec.description}
          onChange={(e) => onChange({ ...spec, description: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm leading-relaxed focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
        />

        <label className="mt-3 block text-xs font-medium text-slate-600" htmlFor="fa-regions">Jurisdictions</label>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {JURISDICTIONS.map((j) => {
            const on = spec.regions.includes(j);
            return (
              <button
                key={j}
                onClick={() =>
                  onChange({ ...spec, regions: on ? spec.regions.filter((r) => r !== j) : [...spec.regions, j] })
                }
                className={`rounded-full px-2.5 py-1 text-xs ring-1 transition-colors ${
                  on ? 'bg-sky-600 text-white ring-sky-600' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
                }`}
              >
                {j}
              </button>
            );
          })}
        </div>

        <label className="mt-3 block text-xs font-medium text-slate-600" htmlFor="fa-types">Data types</label>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {DATA_TYPES.map((d) => {
            const on = spec.dataTypes.includes(d);
            return (
              <button
                key={d}
                onClick={() =>
                  onChange({ ...spec, dataTypes: on ? spec.dataTypes.filter((t) => t !== d) : [...spec.dataTypes, d] })
                }
                className={`rounded-full px-2.5 py-1 text-xs ring-1 transition-colors ${
                  on ? 'bg-violet-600 text-white ring-violet-600' : 'bg-white text-slate-600 ring-slate-300 hover:bg-slate-50'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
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
          onClick={onRun}
          disabled={running}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          <Play className="h-4 w-4" />
          {running ? 'Agents running…' : 'Run 8-agent analysis'}
        </button>
        <p className="mt-2 text-xs text-slate-500">
          The pipeline runs fully in your browser against the loaded corpus — no external AI keys required.
        </p>
      </section>

      <section className="grid gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold">Agent execution progress</h3>
          <ol className="mt-3 border-l border-slate-200 pl-5">
            {steps.map((s, i) => {
              const Icon = ICONS[s.status];
              return (
                <li key={s.id} className={`relative ${i < steps.length - 1 ? 'pb-4' : ''}`}>
                  <span className="absolute -left-[29px] flex h-5 w-5 items-center justify-center rounded-full bg-white">
                    <Icon className={`h-4 w-4 ${COLORS[s.status]}`} />
                  </span>
                  <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.role}</p>
                  {s.detail && s.status !== 'pending' && <p className="mt-0.5 text-xs text-slate-600">{s.detail}</p>}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold">Statutory rights protection check</h3>
          <div className="mt-3 grid gap-2">
            {guardrails.length === 0 && <p className="text-sm text-slate-500">Guardrail results appear after a run.</p>}
            {guardrails.map((g) => <GuardrailBadge key={g.id} check={g} />)}
          </div>
        </div>

        {result && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
            <h3 className="flex items-center gap-2 font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4" /> Analysis complete
            </h3>
            <p className="mt-1 text-sm text-emerald-900/80">
              {result.conflicts.length} conflict(s) proven · {result.citationAudit.filter((e) => e.status === 'verified').length} citations verified ·
              {' '}{result.unverifiedCitations.length} unverified claim(s){result.blocked ? ' — draft blocked' : ''}.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
