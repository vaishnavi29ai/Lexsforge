import { FileText, ShieldCheck } from 'lucide-react';
import type { PipelineResult } from '@/lib/types';
import { Cite, VerifiedBadge, EmptyState, DemoTag } from '@/components/Badges';

export default function PolicyGenerator({ result }: { result: PipelineResult | null }) {
  if (!result) {
    return (
      <EmptyState
        title="No policy generated yet"
        body="Run a regulatory analysis. The policy generator emits only rules tied to verified provisions, with mandatory rights protected by construction."
      />
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <FileText className="h-5 w-5 text-sky-600" /> Generated policy specification
        </h2>
        <DemoTag demo={result.demoData} />
      </div>

      <div className="grid gap-3">
        {result.architecture.policyRules.map((rule) => (
          <div key={rule.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-xs font-semibold text-white">{rule.id}</span>
              <p className="text-sm font-medium text-slate-900">{rule.rule}</p>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              <span className="font-medium text-slate-500">Rationale: </span>
              {rule.rationale}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {rule.citations.map((r) => <Cite key={rule.id + r.statuteId + r.section} r={r} />)}
              <VerifiedBadge ok={rule.citations.every((r) => r.verified)} label={rule.citations.every((r) => r.verified) ? 'All citations verified' : 'Unverified'} />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <ShieldCheck className="h-4 w-4 text-emerald-600" /> Guardrails embedded in the policy
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Rule pol-001 makes every mandatory statutory right non-negotiable: erasure, consent withdrawal, and breach-notification windows can never be weakened for business convenience.
        </p>
      </div>
    </div>
  );
}
