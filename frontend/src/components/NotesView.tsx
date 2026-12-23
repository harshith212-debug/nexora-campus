import React, { useEffect, useState } from 'react';
import {
  Bookmark, Plus, Search, Trash2, Upload, Printer, Sparkles,
  Table, Code, Sigma, GitBranch, Highlighter, Save, FileText
} from 'lucide-react';
import { apiFetch } from '../api';
import { Note, User } from '../types';

interface Props {
  user: User;
}

export const NotesView: React.FC<Props> = ({ user }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selected, setSelected] = useState<Note | null>(null);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [highlightInput, setHighlightInput] = useState('');

  const loadNotes = async () => {
    const data = await apiFetch<Note[]>('/api/notes');
    setNotes(data);
    if (!selected && data.length > 0) setSelected(data[0]);
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const createNote = async () => {
    const created = await apiFetch<Note>('/api/notes', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Untitled Study Note',
        subject: 'General',
        semester: user.semester || 'Semester 4',
        unit: 'Unit 1',
        content: '# New Study Note\n\nStart writing your concepts here...\n',
        tags: '',
        bookmarked: false,
        aiGenerated: false,
        highlightsJson: '[]',
        attachmentsJson: '[]',
      }),
    });
    setNotes([created, ...notes]);
    setSelected(created);
  };

  const saveNote = async (noteToSave: Note) => {
    if (!noteToSave.id) return;
    setSaving(true);
    try {
      const updated = await apiFetch<Note>(`/api/notes/${noteToSave.id}`, {
        method: 'PUT',
        body: JSON.stringify(noteToSave),
      });
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      setSelected(updated);
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/notes/${id}`, { method: 'DELETE' });
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    setSelected(next[0] || null);
  };

  const insertSnippet = (snippet: string) => {
    if (!selected) return;
    setSelected({ ...selected, content: (selected.content || '') + '\n' + snippet + '\n' });
  };

  const addHighlight = () => {
    if (!selected || !highlightInput.trim()) return;
    let list: string[] = [];
    try { list = JSON.parse(selected.highlightsJson || '[]'); } catch {}
    list.push(highlightInput.trim());
    const next = { ...selected, highlightsJson: JSON.stringify(list) };
    setSelected(next);
    setHighlightInput('');
    saveNote(next);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selected || !e.target.files?.[0]) return;
    const fd = new FormData();
    fd.append('file', e.target.files[0]);
    const uploaded = await apiFetch('/api/files/upload', { method: 'POST', body: fd });
    let list: any[] = [];
    try { list = JSON.parse(selected.attachmentsJson || '[]'); } catch {}
    list.push(uploaded);
    const next = { ...selected, attachmentsJson: JSON.stringify(list) };
    setSelected(next);
    saveNote(next);
  };

  const generateAiNotes = async () => {
    if (!selected) return;
    setAiLoading(true);
    try {
      const res = await apiFetch('/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'notes',
          prompt: `${selected.title} (${selected.subject} - ${selected.unit})`,
          context: selected.content,
        }),
      });
      const next = {
        ...selected,
        aiGenerated: true,
        content: (selected.content || '') + '\n\n' + res.reply,
      };
      setSelected(next);
    } finally {
      setAiLoading(false);
    }
  };

  const subjects = ['All', ...Array.from(new Set(notes.map((n) => n.subject).filter(Boolean)))];
  const filtered = notes.filter((n) => {
    if (subjectFilter !== 'All' && n.subject !== subjectFilter) return false;
    if (onlyBookmarked && !n.bookmarked) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.tags.toLowerCase().includes(q)
      );
    }
    return true;
  });

  let highlights: string[] = [];
  let attachments: any[] = [];
  if (selected) {
    try { highlights = JSON.parse(selected.highlightsJson || '[]'); } catch {}
    try { attachments = JSON.parse(selected.attachmentsJson || '[]'); } catch {}
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-8rem)]">
      {/* Left List */}
      <div className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col overflow-hidden no-print">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" /> Smart Notes
          </h2>
          <button
            onClick={createNote}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New Note
          </button>
        </div>

        <div className="relative mb-3">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search across all notes..."
            className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex gap-2 mb-3">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={() => setOnlyBookmarked(!onlyBookmarked)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs flex items-center gap-1 cursor-pointer ${
              onlyBookmarked ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" /> Saved
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filtered.map((n) => (
            <button
              key={n.id}
              onClick={() => setSelected(n)}
              className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                selected?.id === n.id
                  ? 'bg-indigo-600/15 border-indigo-500/50'
                  : 'bg-slate-950/60 border-slate-800/70 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold truncate">{n.title}</p>
                {n.bookmarked && <Bookmark className="w-3.5 h-3.5 text-amber-400 shrink-0 fill-amber-400" />}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {n.subject} • {n.semester} • {n.unit}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col overflow-hidden">
        {!selected ? (
          <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
            Select or create a note to begin.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800 no-print">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <input
                  value={selected.title}
                  onChange={(e) => setSelected({ ...selected, title: e.target.value })}
                  className="bg-transparent text-lg font-bold focus:outline-none w-full"
                />
                {selected.aiGenerated && (
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[10px] font-medium shrink-0">
                    AI-Assisted (Editable)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const next = { ...selected, bookmarked: !selected.bookmarked };
                    setSelected(next);
                    saveNote(next);
                  }}
                  className={`p-2 rounded-xl border transition cursor-pointer ${
                    selected.bookmarked ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'border-slate-800 text-slate-400'
                  }`}
                  title="Bookmark"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-2.5 py-2 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Export PDF
                </button>
                {user.aiEnabled && (
                  <button
                    onClick={generateAiNotes}
                    disabled={aiLoading}
                    className="px-2.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {aiLoading ? 'Generating...' : 'AI Structure'}
                  </button>
                )}
                <button
                  onClick={() => saveNote(selected)}
                  disabled={saving}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => deleteNote(selected.id)}
                  className="p-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Metadata row */}
            <div className="grid grid-cols-3 gap-2 py-2.5 border-b border-slate-800/70 no-print">
              <input
                value={selected.subject}
                onChange={(e) => setSelected({ ...selected, subject: e.target.value })}
                placeholder="Subject"
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                value={selected.semester}
                onChange={(e) => setSelected({ ...selected, semester: e.target.value })}
                placeholder="Semester"
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs"
              />
              <input
                value={selected.unit}
                onChange={(e) => setSelected({ ...selected, unit: e.target.value })}
                placeholder="Unit"
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>

            {/* Insert Toolbar */}
            <div className="flex flex-wrap items-center gap-2 py-2 border-b border-slate-800/70 no-print">
              <button onClick={() => insertSnippet('| Column 1 | Column 2 |\n|---|---|\n| Value A | Value B |')} className="px-2 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-[11px] flex items-center gap-1 cursor-pointer">
                <Table className="w-3 h-3 text-cyan-400" /> Table
              </button>
              <button onClick={() => insertSnippet('$$E = mc^2$$')} className="px-2 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-[11px] flex items-center gap-1 cursor-pointer">
                <Sigma className="w-3 h-3 text-emerald-400" /> Formula
              </button>
              <button onClick={() => insertSnippet('```python\n# Code example\nprint("Hello EduSphere")\n```')} className="px-2 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-[11px] flex items-center gap-1 cursor-pointer">
                <Code className="w-3 h-3 text-indigo-400" /> Code Block
              </button>
              <button onClick={() => insertSnippet('```mermaid\nflowchart LR\n  Input --> Process --> Output\n```')} className="px-2 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-[11px] flex items-center gap-1 cursor-pointer">
                <GitBranch className="w-3 h-3 text-purple-400" /> Diagram
              </button>
              <label className="px-2 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-[11px] flex items-center gap-1 cursor-pointer">
                <Upload className="w-3 h-3 text-amber-400" /> Upload PDF/Image
                <input type="file" accept=".pdf,image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {/* Main Textarea */}
            <textarea
              value={selected.content}
              onChange={(e) => setSelected({ ...selected, content: e.target.value })}
              className="flex-1 w-full bg-slate-950/60 rounded-xl p-4 mt-3 text-sm font-mono leading-relaxed focus:outline-none border border-slate-800/70 resize-none"
              placeholder="Write structured study notes, formulas, code snippets, and tables..."
            />

            {/* Highlights & Attachments */}
            <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 no-print">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <Highlighter className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-xs font-semibold">Key Highlights</span>
                </div>
                <div className="flex gap-1.5 mb-2">
                  <input
                    value={highlightInput}
                    onChange={(e) => setHighlightInput(e.target.value)}
                    placeholder="Add important concept..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs"
                  />
                  <button onClick={addHighlight} className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-xs cursor-pointer">Add</button>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
                  {highlights.map((h, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-200 text-[11px]">
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold block mb-1.5">Attachments ({attachments.length})</span>
                <div className="space-y-1 max-h-20 overflow-y-auto">
                  {attachments.map((a, i) => (
                    <a
                      key={i}
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block text-xs text-cyan-400 hover:underline truncate"
                    >
                      📎 {a.originalName} ({Math.round((a.size || 0) / 1024)} KB)
                    </a>
                  ))}
                  {attachments.length === 0 && <p className="text-[11px] text-slate-500">No PDFs or images attached yet.</p>}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
