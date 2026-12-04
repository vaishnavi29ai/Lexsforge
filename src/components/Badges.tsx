import { useState } from 'react';
import { ShieldCheck, ShieldAlert, ShieldQuestion } from 'lucide-react';
import type { Conflict, GuardrailCheck, CitationRef } from '@/lib/types';

export function SeverityBadge({ severity }: { severity: Conflict['severity'] }) {
  const styles: Record<Conflict['severity'], string> = {
    critical: 'bg-red-50 text-red-700 ring-red-200',
    high: 'bg-amber-50 text-amber-800 ring-amber-200',
    medium: 'bg-sky-50 text-sky-700 ring-sky-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${styles[severity]}`}>
      {severity}
    </span>
  );
}

export function KindBadge({ kind }: { kind: Conflict['kind'] }) {
  const styles = {
    direct: 'bg-red-50 text-red-700 ring-red-200',
    tension: 'bg-slate-100 text-slate-600 ring-slate-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${styles[kind]}`}>
      {kind === 'direct' ? 'Direct conflict' : 'Operational tension'}
    </span>
  );
}

export function GuardrailBadge({ check }: { check: GuardrailCheck }) {
  const icon =
    check.status === 'pass' ? <ShieldCheck className="h-4 w-4 text-emerald-600" />
    : check.status === 'fail' ? <ShieldAlert className="h-4 w-4 text-red-600" />
    : <ShieldQuestion className="h-4 w-4 text-amber-600" />;
  const styles: Record<GuardrailCheck['status'], string> = {
    pass: 'bg-emerald-50 text-emerald-900 ring-emerald-200',
    fail: 'bg-red-50 text-red-900 ring-red-200',
    warning: 'bg-amber-50 text-amber-900 ring-amber-200',
  };
  return (
    <div className={`flex items-start gap-2 rounded-lg px-3 py-2 ring-1 ${styles[check.status]}`}>
      <span className="mt-0.5">{icon}</span>
      <div>
        <p className="text-sm font-medium">{check.label}</p>
        <p className="text-xs leading-relaxed opacity-80">{check.detail}</p>
      </div>
    </div>
  );
}

export function VerifiedBadge({ ok, label }: { ok: boolean; label?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${
        ok ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'
      }`}
    >
      <ShieldCheck className="h-3.5 w-3.5" />
      {label ?? (ok ? 'Verified' : 'Unverified')}
    </span>
  );
}

export function UnverifiedNotice({ what }: { what: string }) {
  return (
    <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800 ring-1 ring-red-200">
      <ShieldX className="h-4 w-4 shrink-0" />
      UNVERIFIED — NO SUPPORTING EVIDENCE · {what}
    </p>
  );
}

export function Cite({ r }: { r: CitationRef }) {
  return (
    <code
      className={`rounded px-1.5 py-0.5 text-xs ring-1 ${
        r.verified ? 'bg-slate-100 text-slate-700 ring-slate-200' : 'bg-red-50 text-red-700 ring-red-200'
      }`}
    >
      {r.statuteId} · {r.section}
    </code>
  );
}

export function DemoTag({ demo }: { demo: boolean }) {
  if (!demo) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-200">
      DEMO DATA
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
      <p className="font-medium text-slate-700">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-slate-500">{body}</p>
    </div>
  );
}

export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  return [on, () => setOn((v) => !v), setOn] as const;
}
