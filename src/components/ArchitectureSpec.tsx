import { Landmark, ScrollText, Workflow, ShieldCheck } from 'lucide-react';
import type { PipelineResult } from '@/lib/types';
import { Cite, VerifiedBadge } from './Badges';

export default function ArchitectureSpec({ result }: { result: PipelineResult }) {
  const { architecture, citationAudit } = result;
  const fabricated = citationAudit.filter((e) => e.status === 'fabricated');

  return (
    <section className="grid gap-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Landmark className="h-5 w-5 text-sky-600" />
          {architecture.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{architecture.summary}</p>

        <h4 className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Workflow className="h-4 w-4 text-sky-600" /> Engineering components
        </h4>
        <div className="mt-2 grid gap-3 md:grid-cols-2">
          {architecture.components.map((comp) => (
            <div key={comp.name} className="rounded-lg border border-slate-200 p-3">
              <p className="text-sm font-semibold text-slate-900">{comp.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{comp.purpose}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {comp.citations.map((r) => (
                  <Cite key={r.statuteId + r.section} statuteId={r.statuteId} section={r.section} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <ScrollText className="h-5 w-5 text-sky-600" />
          Policy specification
        </h3>
        <div className="mt-3 grid gap-3">
          {architecture.policyRules.map((rule) => (
            <div key={rule.id} className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
              <p className="text-sm font-medium text-slate-900">{rule.rule}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                <span className="font-medium text-slate-500">Why: </span>
                {rule.rationale}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {rule.citations.map((r) => (
                  <Cite key={rule.id + r.statuteId + r.section} statuteId={r.statuteId} section={r.section} />
                ))}
              </div>
            </div>
          ))}
        </div>
        {architecture.dataFlowNotes.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {architecture.dataFlowNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Citation audit log</h3>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          {citationAudit.filter((e) => e.status === 'verified').length} citation(s) verified verbatim
          {fabricated.length > 0 && (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 ring-1 ring-red-200">
              {fabricated.length} fabricated — draft blocked
            </span>
          )}
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-4">Raw citation</th>
                <th className="py-2 pr-4">Resolved statute</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {citationAudit.map((e, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="py-2 pr-4"><code className="text-xs">{e.raw}</code></td>
                  <td className="py-2 pr-4 text-slate-600">{e.resolvedTo ?? '—'}</td>
                  <td className="py-2"><VerifiedBadge ok={e.status === 'verified'} /></td>
                </tr>
              ))}
              {citationAudit.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-3 text-slate-500">No citations emitted in this run.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
