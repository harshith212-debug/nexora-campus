import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, FileText, Code2, GitFork, CheckSquare, Layers,
  HelpCircle, ArrowRight, Plus, Bookmark
} from 'lucide-react';
import { apiFetch } from '../api';
import {
  SubjectRecord, Note, CodeProject, MindMap, TaskItem, FlashcardDeck, Quiz
} from '../types';

export const StudyHubView: React.FC = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<SubjectRecord[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<SubjectRecord | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [programs, setPrograms] = useState<CodeProject[]>([]);
  const [mindMaps, setMindMaps] = useState<MindMap[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [doubtText, setDoubtText] = useState('');
  const [doubts, setDoubts] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      apiFetch<SubjectRecord[]>('/api/academics/subjects'),
      apiFetch<Note[]>('/api/notes'),
      apiFetch<CodeProject[]>('/api/code/projects'),
      apiFetch<MindMap[]>('/api/mindmaps'),
      apiFetch<TaskItem[]>('/api/tasks'),
      apiFetch<FlashcardDeck[]>('/api/flashcards'),
      apiFetch<Quiz[]>('/api/quizzes'),
    ]).then(([subs, n, p, mm, t, d, q]) => {
      setSubjects(subs);
      if (subs.length > 0) setSelectedSubject(subs[0]);
      setNotes(n);
      setPrograms(p);
      setMindMaps(mm);
      setTasks(t);
      setDecks(d);
      setQuizzes(q);
    });
  }, []);

  const subjName = selectedSubject?.name?.toLowerCase() || '';
  const subjCode = selectedSubject?.code?.toLowerCase() || '';
  const matchesSubject = (text?: string) => {
    if (!selectedSubject) return true;
    const t = (text || '').toLowerCase();
    return t.includes(subjName) || t.includes(subjCode) || subjName.includes(t);
  };

  const subjNotes = notes.filter((n) => matchesSubject(n.subject));
  const subjMaps = mindMaps.filter((m) => matchesSubject(m.subject));
  const subjTasks = tasks.filter((t) => matchesSubject(t.labels) || matchesSubject(t.title));
  const subjDecks = decks.filter((d) => matchesSubject(d.subject));
  const subjQuizzes = quizzes.filter((q) => matchesSubject(q.subject));

  const addDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtText.trim()) return;
    setDoubts([doubtText.trim(), ...doubts]);
    setDoubtText('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545] flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#0056D2]" /> Study Hub — Connected Subject Workspace
          </h1>
          <p className="text-xs text-[#64748B]">
            Navigate between notes, code programs, mind maps, flashcards, quizzes, and revision tasks within a single subject context.
          </p>
        </div>
        <button
          onClick={() => navigate('/academics')}
          className="px-4 py-2 rounded-lg bg-[#0056D2] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Manage Subjects & Semesters
        </button>
      </div>

      {/* Subject Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {subjects.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedSubject(s)}
            className={`px-4 py-2 rounded-lg border text-xs font-semibold transition cursor-pointer ${
              selectedSubject?.id === s.id
                ? 'bg-[#0056D2] text-white border-[#0056D2]'
                : 'bg-white border-[#DCE3EC] text-[#0B2545] hover:border-[#0056D2]'
            }`}
          >
            {s.code} • {s.name}
          </button>
        ))}
        {subjects.length === 0 && (
          <div className="p-4 rounded-xl bg-white border border-[#DCE3EC] text-xs text-[#64748B] w-full">
            No subjects configured yet. Add your semester subjects in <button onClick={() => navigate('/academics')} className="text-[#0056D2] font-semibold underline cursor-pointer">Academics</button>.
          </div>
        )}
      </div>

      {selectedSubject && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Subject Overview & Connected Actions */}
          <div className="lg:col-span-8 space-y-5">
            <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056D2]">
                  {selectedSubject.semester} • {selectedSubject.credits} Credits
                </span>
                <h2 className="text-xl font-bold text-[#0B2545] mt-0.5">{selectedSubject.code} — {selectedSubject.name}</h2>
                <p className="text-xs text-[#64748B] mt-1">Timetable: {selectedSubject.timetableSlot || 'Not set'}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => navigate('/notes')} className="px-3 py-1.5 rounded-lg bg-[#EAF2FC] text-[#0056D2] text-xs font-semibold cursor-pointer">Open Notes</button>
                <button onClick={() => navigate('/compiler')} className="px-3 py-1.5 rounded-lg bg-[#EAF2FC] text-[#0056D2] text-xs font-semibold cursor-pointer">Open Code IDE</button>
                <button onClick={() => navigate('/mindmaps')} className="px-3 py-1.5 rounded-lg bg-[#EAF2FC] text-[#0056D2] text-xs font-semibold cursor-pointer">Open Mind Maps</button>
                <button onClick={() => navigate('/exam-preparation')} className="px-3 py-1.5 rounded-lg bg-[#EAF2FC] text-[#0056D2] text-xs font-semibold cursor-pointer">Exam Prep</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Connected Notes */}
              <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0B2545] flex items-center gap-2"><FileText className="w-4 h-4 text-[#0056D2]" /> Subject Notes ({subjNotes.length})</h3>
                  <button onClick={() => navigate('/notes')} className="text-xs font-semibold text-[#0056D2] cursor-pointer">Open →</button>
                </div>
                {subjNotes.length === 0 && <p className="text-xs text-[#64748B]">No notes linked to this subject yet.</p>}
                {subjNotes.map((n) => (
                  <div key={n.id} onClick={() => navigate('/notes')} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] hover:border-[#0056D2] cursor-pointer flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold">{n.title}</p>
                      <p className="text-[11px] text-[#64748B]">{n.unit}</p>
                    </div>
                    {n.bookmarked && <Bookmark className="w-3.5 h-3.5 text-[#0056D2]" />}
                  </div>
                ))}
              </div>

              {/* Connected Mind Maps */}
              <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0B2545] flex items-center gap-2"><GitFork className="w-4 h-4 text-[#0056D2]" /> Mind Maps ({subjMaps.length})</h3>
                  <button onClick={() => navigate('/mindmaps')} className="text-xs font-semibold text-[#0056D2] cursor-pointer">Open →</button>
                </div>
                {subjMaps.length === 0 && <p className="text-xs text-[#64748B]">No mind maps linked to this subject yet.</p>}
                {subjMaps.map((m) => (
                  <div key={m.id} onClick={() => navigate('/mindmaps')} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] hover:border-[#0056D2] cursor-pointer">
                    <p className="text-xs font-semibold">{m.title}</p>
                  </div>
                ))}
              </div>

              {/* Connected Assignments & Tasks */}
              <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0B2545] flex items-center gap-2"><CheckSquare className="w-4 h-4 text-[#0056D2]" /> Tasks & Assignments ({subjTasks.length})</h3>
                  <button onClick={() => navigate('/planner')} className="text-xs font-semibold text-[#0056D2] cursor-pointer">Planner →</button>
                </div>
                {subjTasks.length === 0 && <p className="text-xs text-[#64748B]">No tasks tagged with this subject.</p>}
                {subjTasks.map((t) => (
                  <div key={t.id} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] flex justify-between text-xs">
                    <span className="font-medium">{t.title}</span>
                    <span className="text-[#64748B]">{t.dueDate || t.status}</span>
                  </div>
                ))}
              </div>

              {/* Connected Programs */}
              <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0B2545] flex items-center gap-2"><Code2 className="w-4 h-4 text-[#0056D2]" /> Coding Programs ({programs.length})</h3>
                  <button onClick={() => navigate('/compiler')} className="text-xs font-semibold text-[#0056D2] cursor-pointer">Compiler →</button>
                </div>
                {programs.slice(0, 3).map((p) => (
                  <div key={p.id} onClick={() => navigate('/compiler')} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] hover:border-[#0056D2] cursor-pointer flex justify-between text-xs">
                    <span className="font-medium">{p.title}</span>
                    <span className="px-2 py-0.5 rounded bg-[#EAF2FC] text-[#0056D2] font-mono text-[10px] uppercase">{p.language}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Flashcards, Quizzes, Doubt Notebook */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-[#0B2545] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0056D2]" /> Flashcards & Quizzes
              </h3>
              <p className="text-xs text-[#64748B]">
                {subjDecks.length} flashcard deck(s) • {subjQuizzes.length} practice quiz(zes)
              </p>
              <button onClick={() => navigate('/engineering-tools')} className="w-full py-2 rounded-lg bg-[#EAF2FC] text-[#0056D2] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer">
                Practice Flashcards & Quizzes <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-[#0B2545] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#0056D2]" /> Doubt Notebook
              </h3>
              <form onSubmit={addDoubt} className="flex gap-2">
                <input
                  value={doubtText}
                  onChange={(e) => setDoubtText(e.target.value)}
                  placeholder="Record a concept doubt to clarify..."
                  className="flex-1 px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs"
                />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#0056D2] text-white text-xs font-semibold cursor-pointer">Add</button>
              </form>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {doubts.length === 0 && <p className="text-xs text-[#64748B]">No open doubts recorded for this subject.</p>}
                {doubts.map((d, i) => (
                  <div key={i} className="p-2 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] text-xs">{d}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
