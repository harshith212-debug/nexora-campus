import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Plus, Save, Trash2, Printer } from 'lucide-react';
import { apiFetch } from '../api';

interface DocRecord {
  id?: number;
  title: string;
  docType: 'LAB_RECORD' | 'ASSIGNMENT' | 'PROJECT_REPORT' | 'PRESENTATION';
  subject: string;
  experimentNo: string;
  experimentDate: string;
  contentJson: string;
}

export const DocumentsView: React.FC = () => {
  const [docs, setDocs] = useState<DocRecord[]>([]);
  const [active, setActive] = useState<DocRecord | null>(null);
  const [fields, setFields] = useState({
    aim: '',
    requirements: '',
    theory: '',
    algorithm: '',
    program: '',
    output: '',
    observations: '',
    result: '',
  });

  const load = async () => {
    const list = await apiFetch<DocRecord[]>('/api/documents');
    setDocs(list);
    if (list.length > 0 && !active) openDoc(list[0]);
  };

  useEffect(() => { load(); }, []);

  const openDoc = (d: DocRecord) => {
    setActive(d);
    try {
      const parsed = JSON.parse(d.contentJson || '{}');
      setFields({
        aim: parsed.aim || '',
        requirements: parsed.requirements || '',
        theory: parsed.theory || '',
        algorithm: parsed.algorithm || '',
        program: parsed.program || '',
        output: parsed.output || '',
        observations: parsed.observations || '',
        result: parsed.result || '',
      });
    } catch {}
  };

  const createDoc = async () => {
    const created = await apiFetch<DocRecord>('/api/documents', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Experiment — Binary Search Implementation',
        docType: 'LAB_RECORD',
        subject: 'Data Structures Lab',
        experimentNo: 'Exp-01',
        experimentDate: new Date().toISOString().slice(0, 10),
        contentJson: JSON.stringify({ aim: 'To implement and verify Binary Search on a sorted array.' }),
      }),
    });
    setDocs([created, ...docs]);
    openDoc(created);
  };

  const saveDoc = async () => {
    if (!active?.id) return;
    const updated = await apiFetch<DocRecord>(`/api/documents/${active.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...active, contentJson: JSON.stringify(fields) }),
    });
    setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setActive(updated);
  };

  const deleteDoc = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/documents/${id}`, { method: 'DELETE' });
    const next = docs.filter((d) => d.id !== id);
    setDocs(next);
    if (next[0]) openDoc(next[0]);
    else setActive(null);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545] flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-[#0056D2]" /> Laboratory Record & Document Workspace
          </h1>
          <p className="text-xs text-[#64748B]">
            Build structured lab records, assignments, and project reports with your actual code and verified outputs.
          </p>
        </div>
        <button onClick={createDoc} className="px-4 py-2 rounded-lg bg-[#0056D2] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> New Lab Record
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-3 space-y-2 no-print">
          {docs.length === 0 && (
            <div className="p-4 rounded-xl bg-white border border-[#DCE3EC] text-xs text-[#64748B]">
              No lab records yet. Click <strong>New Lab Record</strong> to begin.
            </div>
          )}
          {docs.map((d) => (
            <button
              key={d.id}
              onClick={() => openDoc(d)}
              className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                active?.id === d.id ? 'bg-[#EAF2FC] border-[#0056D2]' : 'bg-white border-[#DCE3EC]'
              }`}
            >
              <span className="text-[10px] font-bold text-[#0056D2]">{d.experimentNo} • {d.docType}</span>
              <p className="text-xs font-bold text-[#0B2545] mt-1">{d.title}</p>
              <p className="text-[11px] text-[#64748B]">{d.subject}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-9 bg-white border border-[#DCE3EC] rounded-xl p-6 space-y-4">
          {!active ? (
            <p className="text-sm text-[#64748B]">Select or create a laboratory record or academic document.</p>
          ) : (
            <>
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-[#DCE3EC] pb-4 no-print">
                <input value={active.title} onChange={(e) => setActive({ ...active, title: e.target.value })} className="text-lg font-bold text-[#0B2545] flex-1 focus:outline-none" />
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg border border-[#DCE3EC] text-xs font-semibold flex items-center gap-1 cursor-pointer">
                    <Printer className="w-3.5 h-3.5" /> Export PDF
                  </button>
                  <button onClick={saveDoc} className="px-3.5 py-1.5 rounded-lg bg-[#0056D2] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>
                  <button onClick={() => deleteDoc(active.id)} className="p-2 rounded-lg border border-rose-200 text-rose-600 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input value={active.subject} onChange={(e) => setActive({ ...active, subject: e.target.value })} placeholder="Subject" className="px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs" />
                <input value={active.experimentNo} onChange={(e) => setActive({ ...active, experimentNo: e.target.value })} placeholder="Experiment No." className="px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs" />
                <input type="date" value={active.experimentDate} onChange={(e) => setActive({ ...active, experimentDate: e.target.value })} className="px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['aim', 'requirements', 'theory', 'algorithm', 'program', 'output', 'observations', 'result'] as const).map((key) => (
                  <div key={key} className={key === 'program' || key === 'output' ? 'md:col-span-2' : ''}>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2545] mb-1">{key}</label>
                    <textarea
                      value={fields[key]}
                      onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
                      rows={key === 'program' ? 5 : 3}
                      placeholder={`Enter actual ${key}...`}
                      className={`w-full p-2.5 border border-[#DCE3EC] rounded-lg text-xs bg-[#F8FAFC] ${key === 'program' || key === 'output' ? 'font-mono' : ''}`}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
