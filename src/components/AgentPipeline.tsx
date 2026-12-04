import { CheckCircle2, Loader2, Circle, Ban, ShieldCheck, ListChecks } from 'lucide-react';
import type { AgentStep } from '@/lib/types';
import { GuardrailBadge } from './Badges';

const ICONS: Record<AgentStep['status'], typeof Circle> = {
  pending: Circle,
  running: Loader2,
  done: CheckCircle2,
  blocked: Ban,
};

const COLORS: Record<AgentStep['status'], string> = {
  pending: 'text-slate-300',
  running: 'text-sky-600 animate-spin',
  done: 'text-emerald-600',
  blocked: 'text-red-600',
};

export default function AgentPipeline({ steps, guardrails }: { steps: AgentStep[]; guardrails: AgentStep extends never ? never : import('@/lib/types').GuardrailCheck[] }) {
  const allDone = steps.every((s) => s.status === 'done' || s.status === 'blocked');

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <ListChecks className="h-5 w-5 text-sky-600" />
          Agent pipeline
        </h3>
        <ol className="mt-3 relative border-l border-slate-200 pl-5">
          {steps.map((s, i) => {
            const Icon = ICONS[s.status];
            return (
              <li key={s.id} className={`relative ${i < steps.length - 1 ? 'pb-5' : ''}`}>
                <span className="absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full bg-white">
                  <Icon className={`h-5 w-5 ${COLORS[s.status]}`} />
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  {s.name}
                  {s.status === 'running' && <span className="ml-2 text-xs font-normal text-sky-600">working…</span>}
                  {s.durationMs != null && s.status === 'done' && (
                    <span className="ml-2 text-xs font-normal text-slate-400">{s.durationMs} ms</span>
                  )}
                </p>
                <p className="text-xs text-slate-500">{s.role}</p>
                {s.detail && <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.detail}</p>}
              </li>
            );
          })}
        </ol>
        {allDone && (
          <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-500">
            Stages are simulated deterministically in-browser; all analysis is reproducible from the corpus and feature profile.
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          Statutory rights protection check
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Non-negotiable: no draft may modify, weaken, or omit a mandatory statutory right for business convenience.
        </p>
        <div className="mt-3 grid gap-2">
          {guardrails.map((g) => (
            <GuardrailBadge key={g.id} check={g} />
          ))}
          {guardrails.length === 0 && (
            <p className="text-sm text-slate-500">Guardrail checks run after the pipeline completes.</p>
          )}
        </div>
      </div>
    </section>
  );
}
