import React, { useEffect, useState } from 'react';
import { CalendarClock, Plus, RefreshCw, Trash2, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../api';
import { StudyPlan } from '../types';

interface Topic {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  hours: number;
  completed: boolean;
}

interface ScheduleSlot {
  date: string;
  topicTitle: string;
  hours: number;
}

export const StudyPlannerView: React.FC = () => {
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [active, setActive] = useState<StudyPlan | null>(null);
  const [newTopic, setNewTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [hours, setHours] = useState(2);

  const load = async () => {
    const list = await apiFetch<StudyPlan[]>('/api/study-plans');
    setPlans(list);
    if (list.length > 0 && !active) setActive(list[0]);
  };

  useEffect(() => {
    load();
  }, []);

  const createPlan = async () => {
    const exam = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const created = await apiFetch<StudyPlan>('/api/study-plans', {
      method: 'POST',
      body: JSON.stringify({
        title: 'New Exam Preparation Plan',
        subject: 'Computer Science',
        examDate: exam,
        dailyHours: 2.5,
        topicsJson: '[]',
        scheduleJson: '[]',
      }),
    });
    setPlans([created, ...plans]);
    setActive(created);
  };

  const savePlan = async (plan: StudyPlan) => {
    if (!plan.id) return;
    const updated = await apiFetch<StudyPlan>(`/api/study-plans/${plan.id}`, {
      method: 'PUT',
      body: JSON.stringify(plan),
    });
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setActive(updated);
  };

  const deletePlan = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/study-plans/${id}`, { method: 'DELETE' });
    const next = plans.filter((p) => p.id !== id);
    setPlans(next);
    setActive(next[0] || null);
  };

  const parseTopics = (p: StudyPlan | null): Topic[] => {
    if (!p) return [];
    try { return JSON.parse(p.topicsJson || '[]'); } catch { return []; }
  };

  const parseSchedule = (p: StudyPlan | null): ScheduleSlot[] => {
    if (!p) return [];
    try { return JSON.parse(p.scheduleJson || '[]'); } catch { return []; }
  };

  const addTopic = () => {
    if (!active || !newTopic.trim()) return;
    const topics = parseTopics(active);
    topics.push({ id: String(Date.now()), title: newTopic.trim(), difficulty, hours, completed: false });
    setNewTopic('');
    savePlan({ ...active, topicsJson: JSON.stringify(topics) });
  };

  const toggleTopic = (id: string) => {
    if (!active) return;
    const topics = parseTopics(active).map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    savePlan({ ...active, topicsJson: JSON.stringify(topics) });
  };

  const generateSchedule = () => {
    if (!active) return;
    const pending = parseTopics(active).filter((t) => !t.completed);
    const weight = { Hard: 1.5, Medium: 1.0, Easy: 0.75 };
    pending.sort((a, b) => weight[b.difficulty] - weight[a.difficulty]);

    const schedule: ScheduleSlot[] = [];
    let dayOffset = 0;
    let remainingToday = Math.max(0.5, active.dailyHours || 2);

    for (const t of pending) {
      let remHours = t.hours;
      while (remHours > 0) {
        const alloc = Math.min(remHours, remainingToday);
        const d = new Date(Date.now() + dayOffset * 86400000).toISOString().slice(0, 10);
        schedule.push({ date: d, topicTitle: t.title, hours: Number(alloc.toFixed(1)) });
        remHours -= alloc;
        remainingToday -= alloc;
        if (remainingToday <= 0.01) {
          dayOffset++;
          remainingToday = Math.max(0.5, active.dailyHours || 2);
        }
      }
    }
    savePlan({ ...active, scheduleJson: JSON.stringify(schedule) });
  };

  const topics = parseTopics(active);
  const schedule = parseSchedule(active);
  const completedCount = topics.filter((t) => t.completed).length;
  const pct = topics.length ? Math.round((completedCount / topics.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-cyan-400" /> Smart Study Planner
          </h1>
          <p className="text-xs text-slate-400">Build syllabus-based preparation schedules and reschedule unfinished topics</p>
        </div>
        <button onClick={createPlan} className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> New Study Plan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2">
          {plans.map((p) => (
            <button
              key={p.id}
              onClick={() => setActive(p)}
              className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                active?.id === p.id ? 'bg-indigo-600/15 border-indigo-500/50' : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800/60'
              }`}
            >
              <p className="text-sm font-semibold">{p.title}</p>
              <p className="text-xs text-slate-400 mt-1">{p.subject} • Exam: {p.examDate}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-5">
          {!active ? (
            <p className="text-sm text-slate-500">Create or select a study plan.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input value={active.title} onChange={(e) => setActive({ ...active, title: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold" />
                <input value={active.subject} onChange={(e) => setActive({ ...active, subject: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
                <input type="date" value={active.examDate} onChange={(e) => setActive({ ...active, examDate: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
                <div className="flex gap-2">
                  <input type="number" step="0.5" min="0.5" value={active.dailyHours} onChange={(e) => setActive({ ...active, dailyHours: Number(e.target.value) })} className="w-20 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs" title="Daily Hours" />
                  <button onClick={() => savePlan(active)} className="flex-1 bg-indigo-600 text-white rounded-xl text-xs font-medium cursor-pointer">Save</button>
                  <button onClick={() => deletePlan(active.id)} className="p-2 rounded-xl bg-rose-500/10 text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium">Syllabus Completion</span>
                  <span className="text-emerald-400 font-mono">{pct}% ({completedCount}/{topics.length})</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Add syllabus topic or unit..." className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as any)} className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs">
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
                <input type="number" min="1" value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-20 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs" />
                <button onClick={addTopic} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium cursor-pointer">+ Add Topic</button>
                <button onClick={generateSchedule} className="px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                  <RefreshCw className="w-3.5 h-3.5" /> Generate / Reschedule
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-300">Syllabus Topics</h3>
                  {topics.map((t) => (
                    <div key={t.id} onClick={() => toggleTopic(t.id)} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-indigo-500/40">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className={`w-4 h-4 ${t.completed ? 'text-emerald-400' : 'text-slate-600'}`} />
                        <span className={`text-xs ${t.completed ? 'line-through text-slate-500' : ''}`}>{t.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{t.difficulty} • {t.hours}h</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-300">Generated Daily Schedule</h3>
                  {schedule.length === 0 && <p className="text-xs text-slate-500">Click "Generate / Reschedule" to build your plan.</p>}
                  <div className="max-h-60 overflow-y-auto space-y-1.5">
                    {schedule.map((s, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                        <span className="font-mono text-cyan-400">{s.date}</span>
                        <span className="font-medium truncate mx-2 flex-1">{s.topicTitle}</span>
                        <span className="text-slate-400">{s.hours}h</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
