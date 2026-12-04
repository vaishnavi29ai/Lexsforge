import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FilePlus2, Upload, Scale, Blocks, FileText, Sparkles, Vault, History,
  AlertTriangle, Landmark, ShieldAlert, Loader2, CheckCircle2, Circle, Ban, FileWarning,
  BadgeCheck, ShieldX, Activity, Globe2, ScrollText,
} from 'lucide-react';
import type {
  AgentStep, Amendment, AuditEvent, CorpusDocument, DiffSnapshot, FeatureSpec,
  GuardrailCheck, PipelineResult, StatuteSection,
} from '@/lib/types';
import { IDLE, EMPTY_STEPS } from '@/lib/pipelineState';
import { DEFAULT_AMENDMENTS } from '@/lib/corpus';
import { runPipeline } from '@/lib/engine';
import { dbSelect, dbInsert } from '@/lib/supabase';
import { pages } from '@/lib/pages';
import Overview from '@/pages/Overview';
import NewAnalysis from '@/pages/NewAnalysis';
import CorpusUpload from '@/pages/CorpusUpload';
import ConflictMatrixPage from '@/pages/ConflictMatrixPage';
import ArchitectureDesigner from '@/pages/ArchitectureDesigner';
import PolicyGenerator from '@/pages/PolicyGenerator';
import AmendmentSimulator from '@/pages/AmendmentSimulator';
import EvidenceVault from '@/pages/EvidenceVault';
import AuditHistory from '@/pages/AuditHistory';

const ICONS: Record<string, typeof LayoutDashboard> = {
  overview: LayoutDashboard, analysis: FilePlus2, corpus: Upload, conflicts: Scale,
  architecture: Blocks, policy: FileText, amendments: Sparkles, evidence: Vault, audit: History,
};

export default function Shell() {
  const navigate = useNavigate();
  const location = useLocation();
  const page = pages.find((p) => p.path === location.pathname)?.id ?? 'overview';

  const [spec, setSpec] = useState<FeatureSpec>(IDLE.spec);
  const [corpus, setCorpus] = useState<StatuteSection[]>([]);
  const [documents, setDocuments] = useState<CorpusDocument[]>([]);
  const [amendments, setAmendments] = useState<Amendment[]>([]);
  const [steps, setSteps] = useState<AgentStep[]>(EMPTY_STEPS);
  const [guardrails, setGuardrails] = useState<GuardrailCheck[]>([]);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [beforeResult, setBeforeResult] = useState<PipelineResult | null>(null);
  const [snapshot, setSnapshot] = useState<DiffSnapshot | null>(null);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const logEvent = useCallback((kind: string, label: string, detail: string) => {
    setAudit((prev) => [
      { id: crypto.randomUUID(), at: new Date().toISOString(), kind, label, detail },
      ...prev,
    ]);
  }, []);

  useEffect(() => {
    (async () => {
      const [sec, amd, docs] = await Promise.all([
        dbSelect<StatuteSection>('statute_sections', 'statute_id'),
        dbSelect<Amendment>('amendments'),
        dbSelect<CorpusDocument>('corpus_documents'),
      ]);
      const base = (sec ?? SEED_FALLBACK) as StatuteSection[];
      setCorpus(base);
      if (docs) setDocuments(docs);
      setAmendments(amd && amd.length > 0 ? amd : DEFAULT_AMENDMENTS);
      logEvent('seed', 'Corpus loaded', base.length + ' statute sections available for citation verification.');
    })();
  }, [logEvent]);

  const run = useCallback(
    async (feature: FeatureSpec, corpusSnapshot: StatuteSection[], amendmentsSnapshot: Amendment[]) => {
      setRunning(true);
      setNotice(null);
      setSteps(EMPTY_STEPS.map((s) => ({ ...s, status: 'pending', detail: '' })));
      setGuardrails([]);
      logEvent('run', 'Analysis started', feature.featureName);

      const setStep = (id: string, patch: Partial<AgentStep>) =>
        setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

      const { result: res, impact } = await runPipeline(feature, corpusSnapshot, amendmentsSnapshot);
      setSteps((prev) =>
        prev.map((s) => ({
          ...s,
          status: s.id === 'reevaluator' && !impact ? 'pending' : 'done',
          detail: AGENT_DETAILS[s.id](res),
        })),
      );
      setGuardrails(res.guardrails);
      setResult(res);
      setRunning(false);
      logEvent(
        'run',
        'Analysis complete',
        res.conflicts.length + ' conflict(s), ' + res.citationAudit.filter((e) => e.status === 'verified').length + ' citations verified.',
      );
      await dbInsert('evaluations', {
        feature_name: feature.featureName,
        feature_description: feature.description,
        data_types: feature.dataTypes,
        regions: feature.regions,
        result: res,
      });
      return { res, impact };
    },
    [logEvent],
  );

  const injectAmendment = useCallback(
    async (amendment: Amendment) => {
      if (running) return;
      const saved = await dbInsert<Amendment>('amendments', {
        label: amendment.label,
        summary: amendment.summary,
        target_statute_id: amendment.targetStatuteId,
        target_section: amendment.targetSection,
        new_section: amendment.newSection,
        new_quote: amendment.newQuote,
        topics: amendment.topics,
      });
      const injected: Amendment = saved ?? { ...amendment, id: 'local-' + Date.now() };
      const amendedCorpus: StatuteSection[] = [
        ...corpus,
        {
          id: 'amended-' + injected.id,
          statuteId: injected.targetStatuteId,
          statuteName: corpus.find((s) => s.statuteId === injected.targetStatuteId)?.statuteName ?? injected.targetStatuteId,
          jurisdiction: corpus.find((s) => s.statuteId === injected.targetStatuteId)?.jurisdiction ?? 'Unknown',
          section: injected.newSection,
          quote: injected.newQuote,
          topics: injected.topics,
          protectedRights: [],
          mandatory: true,
        },
      ];
      setCorpus(amendedCorpus);
      setBeforeResult(result);
      setSnapshot(null);
      logEvent('amendment', 'Amendment injected', injected.label);
      const out = await run(spec, amendedCorpus, [injected]);
      if (!out) return;
      const impact = out.impact ?? {
        amendment: injected,
        newConflicts: [],
        resolvedConflicts: [],
        updatedSpecRules: [],
        unchangedRights: ['Right to erasure', 'Consent withdrawal', 'Breach notification window'],
        addedSections: amendedCorpus.slice(-1),
      };
      setSnapshot({
        id: injected.id,
        label: injected.label,
        before: beforeResult ?? out.res,
        after: out.res,
        impact: { ...impact, amendment: injected },
        at: new Date().toISOString(),
      });
      navigate('/amendments');
    },
    [corpus, result, beforeResult, run, spec, running, logEvent, navigate],
  );

  const nav = pages.map((p) => {
    const Icon = ICONS[p.id];
    return (
      <button
        key={p.path}
        onClick={() => navigate(p.path)}
        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
          page === p.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {p.label}
      </button>
    );
  });

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="hidden w-60 shrink-0 flex-col bg-slate-900 p-4 lg:flex">
        <div className="flex items-center gap-2 px-2 py-3">
          <Landmark className="h-6 w-6 text-sky-400" />
          <span className="text-lg font-bold tracking-tight text-white">LexForge</span>
        </div>
        <nav className="mt-4 grid gap-1">{nav}</nav>
        <div className="mt-auto rounded-lg bg-slate-800/70 p-3 text-xs leading-relaxed text-slate-400">
          LexForge generates compliance-engineering drafts, not formal legal counsel. All legal interpretations and proposed resolutions require qualified legal review.
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur">
          <select
            value={location.pathname}
            onChange={(e) => navigate(e.target.value)}
            className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm lg:hidden"
            aria-label="Navigate"
          >
            {pages.map((p) => (
              <option key={p.path} value={p.path}>{p.label}</option>
            ))}
          </select>
          <h1 className="text-base font-semibold">{pages.find((p) => p.id === page)?.label}</h1>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
              running
                ? 'bg-sky-50 text-sky-700 ring-sky-200'
                : result
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : 'bg-slate-100 text-slate-600 ring-slate-200'
            }`}
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Activity className="h-3.5 w-3.5" />}
            {running ? 'Agents running…' : result ? 'Evaluation complete' : 'Idle'}
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
            <ShieldAlert className="h-3.5 w-3.5" />
            Not formal legal counsel
          </span>
        </header>

        {notice && (
          <div className="mx-5 mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
            <FileWarning className="h-4 w-4" /> {notice}
          </div>
        )}

        <main className="min-w-0 flex-1 p-5">
          {page === 'overview' && (
            <Overview
              corpus={corpus}
              documents={documents}
              result={result}
              audit={audit}
              onNavigate={navigate}
            />
          )}
          {page === 'analysis' && (
            <NewAnalysis
              spec={spec}
              onChange={setSpec}
              corpus={corpus}
              onRun={() => run(spec, corpus, [])}
              running={running}
              steps={steps}
              guardrails={guardrails}
              result={result}
            />
          )}
          {page === 'corpus' && (
            <CorpusUpload
              corpus={corpus}
              documents={documents}
              onAddSections={(sections, docName) => {
                setCorpus((prev) => [...prev, ...sections]);
                logEvent('corpus', 'Sections added', sections.length + ' section(s) from ' + docName);
              }}
              onAddDocument={(doc) => {
                setDocuments((prev) => [doc, ...prev]);
                logEvent('corpus', 'Document registered', doc.name);
              }}
            />
          )}
          {page === 'conflicts' && <ConflictMatrixPage result={result} beforeResult={beforeResult} />}
          {page === 'architecture' && <ArchitectureDesigner result={result} />}
          {page === 'policy' && <PolicyGenerator result={result} />}
          {page === 'amendments' && (
            <AmendmentSimulator
              amendments={amendments}
              snapshot={snapshot}
              onInject={injectAmendment}
              running={running}
              hasResult={Boolean(result)}
            />
          )}
          {page === 'evidence' && <EvidenceVault result={result} corpus={corpus} />}
          {page === 'audit' && <AuditHistory audit={audit} result={result} snapshot={snapshot} />}
        </main>

        <footer className="border-t border-slate-200 bg-white px-5 py-3 text-center text-xs text-slate-500">
          <p className="inline-flex flex-wrap items-center justify-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            LexForge generates compliance-engineering drafts, not formal legal counsel. All legal interpretations and proposed resolutions require qualified legal review.
          </p>
        </footer>
      </div>
    </div>
  );
}

const AGENT_DETAILS: Record<string, (r: PipelineResult) => string> = {
  mapper: (r) => `Extracted ${r.feature.dataTypes.length} data categories across ${r.feature.regions.length} region(s).`,
  jurisdiction: (r) => `${new Set(r.applicableStatutes.map((s) => s.jurisdiction)).size} jurisdiction(s), ${r.applicableStatutes.length} applicable provisions.`,
  retrieval: (r) => `${r.applicableStatutes.length} verbatim sections retrieved from the corpus.`,
  obligations: (r) => `${r.mappedObligations.length} obligation area(s) mapped with verified citations.`,
  conflicts: (r) => `${r.conflicts.length} conflict(s) proven (${r.conflicts.filter((c) => c.kind === 'direct').length} direct).`,
  architecture: (r) => `${r.architecture.components.length} components drafted.`,
  validation: (r) =>
    r.blocked
      ? 'Blocked: unverified citations detected.'
      : `${r.citationAudit.filter((e) => e.status === 'verified').length} citations verified verbatim; all mandatory rights preserved.`,
  amendment: () => 'Monitoring — re-evaluates automatically when an amendment is injected.',
};

const SEED_FALLBACK: StatuteSection[] = [
  { id: 'f1', statuteId: 'GDPR-Art17', statuteName: 'GDPR', jurisdiction: 'European Union', section: 'Art. 17(1)', quote: 'The data subject shall have the right to obtain from the controller the erasure of personal data concerning him or her without undue delay and the controller shall have the obligation to erase personal data without undue delay where one of the following grounds applies.', topics: ['erasure', 'data_subject_rights'], protectedRights: ['right_to_erasure'], mandatory: true },
  { id: 'f2', statuteId: 'GDPR-Art17x3', statuteName: 'GDPR', jurisdiction: 'European Union', section: 'Art. 17(3)(b)', quote: 'Paragraphs 1 and 2 shall not apply to the extent that processing is necessary for compliance with a legal obligation which requires processing by Union or Member State law or for the performance of a task carried out in the public interest.', topics: ['erasure', 'legal_obligation_exemption'], protectedRights: [], mandatory: true },
  { id: 'f3', statuteId: 'GDPR-Art44', statuteName: 'GDPR', jurisdiction: 'European Union', section: 'Art. 44', quote: 'Any transfer of personal data which are undergoing processing or are intended for processing after transfer to a third country or to an international organisation shall take place only if the conditions laid down in this Chapter are complied with by the controller and processor.', topics: ['cross_border_transfer', 'localization'], protectedRights: [], mandatory: true },
  { id: 'f4', statuteId: 'GDPR-Art5-1e', statuteName: 'GDPR', jurisdiction: 'European Union', section: 'Art. 5(1)(e)', quote: 'Personal data shall be kept in a form which permits identification of data subjects for no longer than is necessary for the purposes for which the personal data are processed.', topics: ['retention', 'storage_limitation'], protectedRights: [], mandatory: true },
  { id: 'f5', statuteId: 'GDPR-Art33', statuteName: 'GDPR', jurisdiction: 'European Union', section: 'Art. 33(1)', quote: 'In the case of a personal data breach, the controller shall without undue delay and, where feasible, not later than 72 hours after having become aware of it, notify the personal data breach to the supervisory authority competent in accordance with Article 55.', topics: ['breach_notification'], protectedRights: ['breach_notification_window'], mandatory: true },
  { id: 'f6', statuteId: 'GDPR-Art7x3', statuteName: 'GDPR', jurisdiction: 'European Union', section: 'Art. 7(3)', quote: 'The data subject shall have the right to withdraw his or her consent at any time. It shall be as easy to withdraw as to give consent.', topics: ['consent'], protectedRights: ['consent_withdrawal'], mandatory: true },
  { id: 'f7', statuteId: 'DPDP-8x7', statuteName: 'DPDP Act 2023', jurisdiction: 'India', section: 'Sec. 8(7)', quote: 'A Data Fiduciary shall, before undertaking any processing that involves the transfer of personal data outside India, ensure that such transfer is in compliance with the requirements that may be prescribed by the Central Government regarding cross-border transfer of personal data.', topics: ['cross_border_transfer', 'localization'], protectedRights: [], mandatory: true },
  { id: 'f8', statuteId: 'DPDP-12', statuteName: 'DPDP Act 2023', jurisdiction: 'India', section: 'Sec. 12', quote: 'A Data Principal shall have the right to erasure of her personal data in accordance with the provisions of this Act, and the Data Fiduciary shall erase such personal data on receipt of a request, unless retention is necessary for compliance with any law for the time being in force in India.', topics: ['erasure', 'data_subject_rights'], protectedRights: ['right_to_erasure'], mandatory: true },
  { id: 'f9', statuteId: 'DPDP-17x1', statuteName: 'DPDP Act 2023', jurisdiction: 'India', section: 'Sec. 17(1)', quote: 'The provisions of this Act shall apply to the processing of digital personal data outside the territory of India, if such processing is in connection with any activity related to offering of goods or services to Data Principals within the territory of India.', topics: ['extraterritoriality'], protectedRights: [], mandatory: true },
  { id: 'f10', statuteId: 'EUAIA-10', statuteName: 'EU AI Act', jurisdiction: 'European Union', section: 'Art. 10(5)', quote: 'Providers shall ensure that logging is automatic and that logs are retained at least six months. Logs shall be made available to competent authorities upon request, in a form that does not compromise commercially confidential information.', topics: ['audit_logging', 'ai_governance'], protectedRights: [], mandatory: true },
  { id: 'f11', statuteId: 'EUAIA-12', statuteName: 'EU AI Act', jurisdiction: 'European Union', section: 'Art. 12(1)', quote: 'High-risk AI systems shall be designed and developed in such a way as to ensure a level of accuracy, robustness and cybersecurity appropriate to their intended purpose, including the technical characteristics of the system.', topics: ['ai_governance', 'security'], protectedRights: [], mandatory: true },
  { id: 'f12', statuteId: 'EUAIA-26x5', statuteName: 'EU AI Act', jurisdiction: 'European Union', section: 'Art. 26(5)', quote: 'Deployers of high-risk AI systems shall keep the logs generated by the high-risk AI system to the extent under their control for a period appropriate to the intended purpose of the system, and in no case less than six months.', topics: ['audit_logging', 'retention'], protectedRights: [], mandatory: true },
  { id: 'f13', statuteId: 'HIPAA-164312a', statuteName: 'HIPAA Security Rule', jurisdiction: 'United States', section: '45 CFR 164.312(a)(1)', quote: 'Implement technical policies and procedures for electronic information systems that maintain electronic protected health information to allow access only to those persons or software programs that have been properly authorized.', topics: ['access_control', 'security'], protectedRights: [], mandatory: true },
  { id: 'f14', statuteId: 'HIPAA-164312b', statuteName: 'HIPAA Security Rule', jurisdiction: 'United States', section: '45 CFR 164.312(b)', quote: 'Implement hardware, software, and procedural mechanisms that record and examine activity in information systems that contain or use electronic protected health information.', topics: ['audit_logging', 'security'], protectedRights: [], mandatory: true },
  { id: 'f15', statuteId: 'HIPAA-164514', statuteName: 'HIPAA Privacy Rule', jurisdiction: 'United States', section: '45 CFR 164.514(b)', quote: 'A covered entity may disclose a limited data set if it removes sixteen direct identifiers and the recipient agrees to the data use restrictions; a limited data set excludes direct identifiers including names, addresses, and telephone numbers.', topics: ['de_identification', 'disclosure'], protectedRights: [], mandatory: true },
  { id: 'f16', statuteId: 'CCPA-1798105', statuteName: 'CCPA as amended', jurisdiction: 'California, United States', section: '1798.105(a)', quote: 'A consumer shall have the right to request that a business delete any personal information about the consumer which the business has collected from the consumer, subject to the exceptions set forth in this section.', topics: ['erasure', 'data_subject_rights'], protectedRights: ['right_to_erasure'], mandatory: true },
  { id: 'f17', statuteId: 'CCPA-1798105e', statuteName: 'CCPA as amended', jurisdiction: 'California, United States', section: '1798.105(e)', quote: 'A business shall not be required to comply with a consumer request to delete personal information if it is necessary to maintain the consumer personal information to identify and repair errors, or to protect the security and integrity of the service, in which case the business may retain an internal summary of the information.', topics: ['erasure', 'retention_exemption'], protectedRights: [], mandatory: true },
  { id: 'f18', statuteId: 'CCPA-1798100', statuteName: 'CCPA as amended', jurisdiction: 'California, United States', section: '1798.100(d)', quote: 'A business that collects a consumer personal information shall at or before the point of collection inform the consumer as to the categories of personal information to be collected and the purposes for which they will be used.', topics: ['notice', 'transparency'], protectedRights: [], mandatory: true },
];
