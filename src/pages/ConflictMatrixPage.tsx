import { useMemo, useState } from 'react';
import { Scale, ChevronDown, ShieldX } from 'lucide-react';
import type { Conflict, PipelineResult } from '@/lib/types';
import { SeverityBadge, KindBadge, Cite, VerifiedBadge, EmptyState, DemoTag } from '@/components/Badges';

interface Props {
  result: PipelineResult | null;
  beforeResult: PipelineResult | null;
}

const KIND_FILTERS = ['all', 'direct', 'tension'] as const;

export default function ConflictMatrixPage({ result, beforeResult }: Props) {
  const [kind, setKind] = useState<(typeof KIND_FILTERS)[number]>('all');
  const [severity, setSeverity] = useState<'all' | Conflict['severity']>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const conflicts = useMemo(() => {
    if (!result) return [];
    return result.conflicts.filter(
      (c) => (kind === 'all' || c.kind === kind) && (severity === 'all' || c.severity === severity),
    );
  }, [result, kind, severity]);

  const beforeById = useMemo(() => {
    const m = new Map<string, Conflict>();
    beforeResult?.conflicts.forEach((c) => m.set(c.id, c));
    return m;
  }, [beforeResult]);

  if (!result) {
    return (
      <EmptyState
        title="No analysis to show"
        body="Run a regulatory analysis first. Conflicts only appear here once every cited provision has been verified against the corpus."
      />
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Scale className="h-5 w-5 text-sky-600" /> Clause-level conflict matrix
        </h2>
        <DemoTag demo={result.demoData} />
        <div className="ml-auto flex flex-wrap gap-1.5">
          {KIND_FILTERS.map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${kind === k ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              {k === 'all' ? 'All findings' : k === 'direct' ? 'Direct conflicts' : 'Operational tensions'}
            </button>
          ))}
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value as typeof severity)}
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
            aria-label="Filter by severity"
          >
            <option value="all">All severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
          </select>
        </div>
      </div>

      {conflicts.length === 0 && (
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          No findings match this filter.
        </p>
      )}

      <div className="grid gap-3">
        {conflicts.map((c) => {
          const isNew = c.triggeredByAmendment && !beforeById.has(c.id);
          const open = openId === c.id;
          const bothVerified = c.citeA.verified && c.citeB.verified;
          return (
            <article key={c.id} className={`rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md ${isNew ? 'border-emerald-300 ring-2 ring-emerald-100' : 'border-slate-200'}`}>
              <button className="flex w-full flex-wrap items-center gap-2.5 px-4 py-3 text-left" onClick={() => setOpenId(open ? null : c.id)}>
                <Scale className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="font-medium text-slate-900">{c.conflictType}</span>
                <KindBadge kind={c.kind} />
                <SeverityBadge severity={c.severity} />
                {isNew && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">New after amendment</span>}
                {!bothVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                    <ShieldX className="h-3 w-3" /> Unsupported claim
                  </span>
                )}
                <ChevronDown className={`ml-auto h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>

              {open && (
                <div className="border-t border-slate-100 px-4 py-4">
                  {!bothVerified && (
                    <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800 ring-1 ring-red-200">
                      UNVERIFIED — NO SUPPORTING EVIDENCE. One or both cited provisions were not found in the corpus, so this claim is rejected and must not be relied on.
                    </p>
                  )}
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Jurisdiction A · {c.jurisdictionA}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Cite r={c.citeA} />
                        <VerifiedBadge ok={c.citeA.verified} />
                      </div>
                      <blockquote className="mt-2 border-l-2 border-slate-300 pl-3 text-sm leading-relaxed text-slate-700">“{c.quoteA}”</blockquote>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Jurisdiction B · {c.jurisdictionB}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Cite r={c.citeB} />
                        <VerifiedBadge ok={c.citeB.verified} />
                      </div>
                      <blockquote className="mt-2 border-l-2 border-slate-300 pl-3 text-sm leading-relaxed text-slate-700">“{c.quoteB}”</blockquote>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg bg-sky-50/60 p-3 ring-1 ring-sky-100">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">Logical proof</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{c.rationale}</p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
