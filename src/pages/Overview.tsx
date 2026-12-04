import { Link } from 'react-router-dom';
import { Activity, Scale, ScrollText, Vault, History, ShieldCheck, FileText } from 'lucide-react';
import type { AuditEvent, CorpusDocument, PipelineResult, StatuteSection } from '@/lib/types';
import { EmptyState, DemoTag } from '@/components/Badges';

interface Props {
  corpus: StatuteSection[];
  documents: CorpusDocument[];
  result: PipelineResult | null;
  audit: AuditEvent[];
  onNavigate: (path: string) => void;
}

export default function Overview({ corpus, documents, result, audit, onNavigate }: Props) {
  const verified = result?.citationAudit.filter((e) => e.status === 'verified').length ?? 0;
  const direct = result?.conflicts.filter((c) => c.kind === 'direct').length ?? 0;

  const cards = [
    { label: 'Applicable provisions', value: result?.applicableStatutes.length ?? 0, icon: ScrollText, path: '/corpus' },
    { label: 'Proven conflicts', value: result?.conflicts.length ?? 0, sub: direct + ' direct', icon: Scale, path: '/conflicts' },
    { label: 'Citations verified', value: verified, icon: ShieldCheck, path: '/evidence' },
    { label: 'Corpus sections', value: corpus.length, sub: documents.length + ' document(s)', icon: FileText, path: '/corpus' },
  ];

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Compliance overview</h2>
          <p className="text-sm text-slate-500">
            {result ? 'Latest analysis: ' + result.feature.featureName : 'Run a regulatory analysis to populate this dashboard.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DemoTag demo={result?.demoData ?? true} />
          <button
            onClick={() => onNavigate('/analysis')}
            className="rounded-lg bg-sky-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >
            New analysis
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <button key={c.label} onClick={() => onNavigate(c.path)} className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{c.label}</p>
              <c.icon className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-semibold">{c.value}</p>
            {c.sub && <p className="text-xs text-slate-500">{c.sub}</p>}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold">
            <Activity className="h-4 w-4 text-sky-600" /> Agent pipeline status
          </h3>
          {result ? (
            <ul className="mt-3 grid gap-2 text-sm">
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Compliance validation: {verified} citations verified</li>
              <li className="flex items-center gap-2"><Scale className="h-4 w-4 text-sky-600" /> Conflict detection: {result.conflicts.length} finding(s)</li>
              <li className="flex items-center gap-2"><FileText className="h-4 w-4 text-sky-600" /> Architecture: {result.architecture.components.length} components, {result.architecture.policyRules.length} policy rules</li>
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No analysis run yet.</p>
          )}
          <Link to="/analysis" className="mt-3 inline-block text-sm font-medium text-sky-700 hover:underline">Open New Regulatory Analysis →</Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold">
            <History className="h-4 w-4 text-sky-600" /> Recent activity
          </h3>
          {audit.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No events recorded yet.</p>
          ) : (
            <ul className="mt-3 grid max-h-56 gap-2 overflow-y-auto text-sm">
              {audit.slice(0, 8).map((e) => (
                <li key={e.id} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                  <div>
                    <p className="font-medium text-slate-800">{e.label}</p>
                    <p className="text-xs text-slate-500">{e.detail} · {new Date(e.at).toLocaleTimeString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {!result && (
        <EmptyState
          title="Nothing analyzed yet"
          body="Start with the New Regulatory Analysis page. Every citation is verified against the statute corpus before any conflict claim is shown."
        />
      )}
    </div>
  );
}
