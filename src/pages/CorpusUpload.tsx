import { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { CorpusDocument, StatuteSection } from '@/lib/types';
import { Cite } from '@/components/Badges';

interface Props {
  corpus: StatuteSection[];
  documents: CorpusDocument[];
  onAddSections: (sections: StatuteSection[], docName: string) => void;
  onAddDocument: (doc: CorpusDocument) => void;
}

interface ParsedSection {
  statuteId: string;
  statuteName: string;
  jurisdiction: string;
  section: string;
  quote: string;
}

// Accepts a simple structured text format, one block per section:
// statuteId | statuteName | jurisdiction | section
// quote text (may span lines until a blank line)
function parseSections(text: string): ParsedSection[] {
  const out: ParsedSection[] = [];
  const blocks = text.split(/\n\s*\n/);
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const head = lines[0].split('|').map((p) => p.trim());
    if (head.length < 4) continue;
    out.push({
      statuteId: head[0],
      statuteName: head[1],
      jurisdiction: head[2],
      section: head[3],
      quote: lines.slice(1).join(' '),
    });
  }
  return out;
}

export default function CorpusUpload({ corpus, documents, onAddSections, onAddDocument }: Props) {
  const [text, setText] = useState('');
  const [docName, setDocName] = useState('');
  const [jurisdiction, setJurisdiction] = useState('European Union');
  const [status, setStatus] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    const lower = file.name.toLowerCase();
    let body = '';
    if (lower.endsWith('.txt') || lower.endsWith('.md')) {
      body = await file.text();
    } else if (lower.endsWith('.pdf') || lower.endsWith('.docx')) {
      body = '';
      setStatus(
        `${file.name}: automatic text extraction for ${lower.endsWith('.pdf') ? 'PDF' : 'DOCX'} is unavailable in-browser. Paste the relevant sections below, or register the document and add sections manually.`,
      );
    } else {
      setStatus(file.name + ': unsupported file type. Upload PDF, DOCX or TXT.');
      return;
    }

    const doc: CorpusDocument = {
      id: crypto.randomUUID(),
      name: file.name,
      kind: lower.endsWith('.pdf') ? 'PDF' : lower.endsWith('.docx') ? 'DOCX' : 'TXT',
      sizeBytes: file.size,
      extractedText: body || null,
      status: body ? 'extracted' : 'manual_entry_required',
      createdAt: new Date().toISOString(),
    };
    onAddDocument(doc);
    if (body) {
      setText((prev) => (prev ? prev + '\n\n' : '') + body);
      setDocName((d) => d || file.name);
    }
  };

  const handleImport = async () => {
    const parsed = parseSections(text);
    if (parsed.length === 0) {
      setStatus('No sections parsed. Use one block per section: statuteId | statuteName | jurisdiction | section, then the verbatim quote.');
      return;
    }
    const sections: StatuteSection[] = parsed.map((p) => ({
      id: crypto.randomUUID(),
      statuteId: p.statuteId,
      statuteName: p.statuteName,
      jurisdiction: p.jurisdiction || jurisdiction,
      section: p.section,
      quote: p.quote,
      topics: [],
      protectedRights: [],
      mandatory: false,
      sourceDoc: docName || null,
    }));
    onAddSections(sections, docName || 'pasted text');
    setStatus(`Imported ${sections.length} section(s) into the corpus. They are now citable and verifiable.`);
    setText('');
  };

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold">Upload regulatory documents</h3>
        <p className="mt-1 text-sm text-slate-500">PDF, DOCX and TXT. Text files are parsed in-browser; PDF/DOCX are registered for manual section entry.</p>

        <label
          className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition-colors hover:border-sky-400 hover:bg-sky-50/50"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) void handleFile(f);
          }}
        >
          <Upload className="h-8 w-8 text-slate-400" />
          <span className="mt-2 text-sm font-medium text-slate-600">Drop a file or click to browse</span>
          <input
            type="file"
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
        </label>

        {status && (
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {status}
          </p>
        )}

        <h4 className="mt-5 text-sm font-semibold text-slate-800">Registered documents</h4>
        {documents.length === 0 ? (
          <p className="mt-1 text-sm text-slate-500">Nothing uploaded yet. The built-in demonstration corpus is always available for citation.</p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {documents.map((d) => (
              <li key={d.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-sm">
                <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate font-medium text-slate-800">{d.name}</span>
                <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-500">
                  {d.status === 'extracted' ? (
                    <><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> text extracted</>
                  ) : (
                    <>manual entry required</>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold">Add verbatim statute sections</h3>
        <p className="mt-1 text-sm text-slate-500">
          One block per section. First line: <code className="rounded bg-slate-100 px-1">statuteId | statuteName | jurisdiction | section</code>, then the verbatim quote. Only exact text you paste is stored — LexForge never generates statutory language.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
            placeholder="Source document name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          <input
            value={jurisdiction}
            onChange={(e) => setJurisdiction(e.target.value)}
            placeholder="Default jurisdiction"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
        </div>
        <textarea
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'GDPR-Art20 | GDPR | European Union | Art. 20(1)
The data subject shall have the right to receive the personal data concerning him or her, which he or she has provided to a controller, in a structured, commonly used and machine-readable format.'}
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs leading-relaxed focus:border-sky-500 focus:outline-none"
        />
        <button
          onClick={handleImport}
          className="mt-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Import sections
        </button>

        <h4 className="mt-5 text-sm font-semibold text-slate-800">Current corpus ({corpus.length} sections)</h4>
        <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-2 py-1.5">Statute ID</th>
                <th className="px-2 py-1.5">Section</th>
                <th className="px-2 py-1.5">Jurisdiction</th>
              </tr>
            </thead>
            <tbody>
              {corpus.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-2 py-1.5"><Cite r={{ statuteId: s.statuteId, section: '', verified: true }} /></td>
                  <td className="px-2 py-1.5 text-slate-700">{s.section}</td>
                  <td className="px-2 py-1.5 text-slate-500">{s.jurisdiction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
