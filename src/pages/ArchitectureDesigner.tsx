import { Blocks, CircleCheck, ShieldX } from 'lucide-react';
import type { PipelineResult } from '@/lib/types';
import { Cite, EmptyState, DemoTag } from '@/components/Badges';

export default function ArchitectureDesigner({ result }: { result: PipelineResult | null }) {
  if (!result) {
    return (
      <EmptyState
        title="No architecture drafted yet"
        body="Run a regulatory analysis. The Architecture Resolution Agent drafts components only when every citation can be verified against the corpus."
      />
    );
  }
  const { architecture, blocked } = result;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Blocks className="h-5 w-5 text-sky-600" /> {architecture.title}
        </h2>
        <DemoTag demo={result.demoData} />
        {blocked && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200">
            <ShieldX className="h-3.5 w-3.5" /> Draft blocked — unverified citations
          </span>
        )}
      </div>
      <p className="max-w-3xl text-sm leading-relaxed text-slate-600">{architecture.summary}</p>

      <div className="grid gap-3 md:grid-cols-2">
        {architecture.components.map((comp) => (
          <div key={comp.name} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <CircleCheck className="h-4 w-4 text-emerald-600" />
              <p className="font-semibold text-slate-900">{comp.name}</p>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{comp.purpose}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {comp.citations.map((r) => <Cite key={r.statuteId + r.section} r={r} />)}
            </div>
          </div>
        ))}
      </div>

      {architecture.dataFlowNotes.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold">Data flow notes</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {architecture.dataFlowNotes.map((n) => <li key={n}>{n}</li>)}
          </ul>
        </div>
      )}

      <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
        Workarounds are engineering proposals with cited statutory bases. LexForge never claims a workaround is legally compliant without sufficient evidence; where evidence is missing the claim is shown as unverified.
      </p>
    </div>
  );
}
