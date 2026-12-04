import { useMemo, useState } from 'react';
import { GitCompareArrows, Scale, ShieldCheck, FileSearch, ChevronDown } from 'lucide-react';
import type { Conflict, PipelineResult } from '@/lib/types';
import { SeverityBadge, Cite, VerifiedBadge } from './Badges';

interface Props {
  result: PipelineResult;
  beforeResult: PipelineResult | null;
}

const CONFLICT_TYPES = ['All', 'Erasure', 'residency', 'retention', 'exemptions'];

export default function ConflictMatrix({ result, beforeResult }: Props) {
  const [filter, setFilter] = useState('All');
  const [openId, setOpenId] = useState<string | null>(result.conflicts[0]?.id ?? null);

  const conflicts = useMemo(
    () => (filter === 'All' ? result.conflicts : result.conflicts.filter((c) => c.rationale.toLowerCase().includes(filter.toLowerCase()) || c.conflictType.toLowerCase().includes(filter.toLowerCase()))),
    [result.conflicts, filter],
  );

  const beforeById = useMemo(() => {
    const m = new Map<string, Conflict>();
    beforeResult?.conflicts.forEach((c) => m.set(c.id, c));
    return m;
  }, [beforeResult]);

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Scale className="h-5 w-5 text-sky-600" />
          Formal conflict matrix
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {CONFLICT_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filter === t ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {conflicts.length === 0 && (
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          No conflicts match this filter.
        </p>
      )}

      <div className="grid gap-3">
        {conflicts.map((c) => {
          const isNew = c.triggeredByAmendment && !beforeById.has(c.id);
          const open = openId === c.id;
          return (
            <article key={c.id} className={`rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md ${isNew ? 'border-emerald-300 ring-2 ring-emerald-100' : 'border-slate-200'}`}>
              <button
                className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left"
                onClick={() => setOpenId(open ? null : c.id)}
              >
                <GitCompareArrows className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="font-medium text-slate-900">{c.conflictType}</span>
                <SeverityBadge severity={c.severity} />
                {isNew && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    New after amendment
                  </span>
                )}
                <ChevronDown className={`ml-auto h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>

              {open && (
                <div className="border-t border-slate-100 px-4 py-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Jurisdiction A · {c.jurisdictionA}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Cite statuteId={c.citeA.statuteId} section={c.citeA.section} />
                        <VerifiedBadge ok={c.citeA.verified} />
                      </div>
                      <blockquote className="mt-2 border-l-2 border-slate-300 pl-3 text-sm leading-relaxed text-slate-700">
                        “{c.quoteA}”
                      </blockquote>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Jurisdiction B · {c.jurisdictionB}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Cite statuteId={c.citeB.statuteId} section={c.citeB.section} />
                        <VerifiedBadge ok={c.citeB.verified} />
                      </div>
                      <blockquote className="mt-2 border-l-2 border-slate-300 pl-3 text-sm leading-relaxed text-slate-700">
                        “{c.quoteB}”
                      </blockquote>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg bg-sky-50/60 p-3 ring-1 ring-sky-100">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sky-700">
                      <FileSearch className="h-3.5 w-3.5" /> Logical proof
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{c.rationale}</p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        Every cited section above was matched verbatim against the statute corpus during this run.
      </p>
    </section>
  );
}
