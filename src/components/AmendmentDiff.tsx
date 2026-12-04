import { GitCompareArrows, CircleCheck, CircleX, MinusCircle } from 'lucide-react';
import type { DiffSnapshot } from '@/lib/types';
import { Cite, SeverityBadge } from './Badges';

function Row({ label, before, after }: { label: string; before: string | number; after: string | number }) {
  const changed = before !== after;
  return (
    <div className="grid gap-2 md:grid-cols-2">
      <div className={`rounded-lg p-3 text-sm ${changed ? 'bg-red-50 ring-1 ring-red-200' : 'bg-slate-50 ring-1 ring-slate-200'}`}>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Before · {label}</p>
        <p className="mt-1 text-slate-700">{before}</p>
      </div>
      <div className={`rounded-lg p-3 text-sm ${changed ? 'bg-emerald-50 ring-1 ring-emerald-200' : 'bg-slate-50 ring-1 ring-slate-200'}`}>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">After · {label}</p>
        <p className="mt-1 text-slate-700">{after}</p>
      </div>
    </div>
  );
}

export default function AmendmentDiff({ snapshot }: { snapshot: DiffSnapshot }) {
  const { before, after, impact } = snapshot;
  const beforeIds = new Set(before.conflicts.map((c) => c.id));
  const afterIds = new Set(after.conflicts.map((c) => c.id));
  const newConflicts = after.conflicts.filter((c) => !beforeIds.has(c.id));
  const resolvedConflicts = before.conflicts.filter((c) => !afterIds.has(c.id));

  return (
    <section className="grid gap-4">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-emerald-900">
          <GitCompareArrows className="h-5 w-5" />
          Amendment impact diff
        </h3>
        <p className="mt-1 text-sm text-emerald-900/80">
          {impact.amendment.label} — injected mid-run; the pipeline re-evaluated automatically.
        </p>
        <p className="mt-2 rounded-lg bg-white/70 p-3 text-sm leading-relaxed text-slate-700">
          {impact.amendment.summary}
        </p>
      </div>

      <Row
        label="Detected conflicts"
        before={before.conflicts.length}
        after={after.conflicts.length}
      />
      <Row
        label="Architecture components"
        before={before.architecture.components.length}
        after={after.architecture.components.length}
      />
      <Row
        label="Policy rules"
        before={before.architecture.policyRules.length}
        after={after.architecture.policyRules.length}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-red-900">
            <CircleX className="h-4 w-4" /> Newly triggered conflicts
          </h4>
          {newConflicts.length === 0 && <p className="mt-2 text-sm text-slate-600">None.</p>}
          <ul className="mt-2 grid gap-2">
            {newConflicts.map((c) => (
              <li key={c.id} className="rounded-lg bg-white p-2.5 text-sm ring-1 ring-red-100">
                <p className="font-medium text-slate-900">{c.conflictType}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <SeverityBadge severity={c.severity} />
                  <Cite statuteId={c.citeA.statuteId} section={c.citeA.section} />
                  <Cite statuteId={c.citeB.statuteId} section={c.citeB.section} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-amber-900">
            <MinusCircle className="h-4 w-4" /> Resolved / updated specs
          </h4>
          {resolvedConflicts.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No conflicts were resolved by this amendment.</p>
          ) : (
            <ul className="mt-2 grid gap-2">
              {resolvedConflicts.map((c) => (
                <li key={c.id} className="rounded-lg bg-white p-2.5 text-sm ring-1 ring-amber-100">
                  {c.conflictType}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-slate-500">
            Architecture components and policy rules were re-drafted against the amended corpus; counts above reflect the updated spec.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
            <CircleCheck className="h-4 w-4" /> Unchanged mandatory rights
          </h4>
          <ul className="mt-2 grid gap-1.5">
            {impact.unchangedRights.map((r) => (
              <li key={r} className="flex items-center gap-1.5 text-sm text-emerald-900">
                <CircleCheck className="h-3.5 w-3.5 text-emerald-600" /> {r}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-emerald-800/70">
            The guardrail confirms the amendment and re-drafted spec leave every mandatory statutory right intact.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h4 className="text-sm font-semibold text-slate-900">Statutory text added by the amendment</h4>
        {impact.addedSections.map((s) => (
          <div key={s.id} className="mt-2 rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              <code className="rounded bg-slate-900 px-1.5 py-0.5 text-xs text-white">{s.statuteId}</code>
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">{s.section}</code>
              <span className="text-xs text-slate-500">{s.statuteName} · {s.jurisdiction}</span>
            </div>
            <blockquote className="mt-2 border-l-2 border-emerald-400 pl-3 text-sm leading-relaxed text-slate-700">
              “{s.quote}”
            </blockquote>
          </div>
        ))}
      </div>
    </section>
  );
}
