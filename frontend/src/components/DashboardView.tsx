import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare, Clock, BookOpen, Code2, GraduationCap, Calendar as CalendarIcon,
  Calculator, LineChart, Cpu, BarChart3, Table, Timer, Plus, ChevronLeft, ChevronRight,
  SlidersHorizontal, FileText, Check
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { apiFetch } from '../api';
import { User } from '../types';

interface Props {
  user: User;
  onUserUpdate: (u: User) => void;
}

export const DashboardView: React.FC<Props> = ({ user, onUserUpdate }) => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [customizing, setCustomizing] = useState(false);
  const [quickTask, setQuickTask] = useState('');
  const [addingTask, setAddingTask] = useState(false);
  const [calMonthOffset, setCalMonthOffset] = useState(0);

  const allWidgets = [
    { id: 'tasks', label: "Today's Tasks" },
    { id: 'subjects', label: 'Subject Progress' },
    { id: 'timetable', label: 'Today’s Timetable' },
    { id: 'exams', label: 'Upcoming Exams' },
    { id: 'activity', label: 'Weekly Study Activity' },
    { id: 'notes', label: 'Recent Notes' },
    { id: 'projects', label: 'Recent Code Projects' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'tools', label: 'Quick-Access Tools' },
  ];

  let activeWidgets: string[] = [];
  try {
    activeWidgets = JSON.parse(user.dashboardWidgetsJson || '[]');
  } catch {
    activeWidgets = allWidgets.map((w) => w.id);
  }
  const hasWidget = (id: string) => activeWidgets.length === 0 || activeWidgets.includes(id);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/dashboard');
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const toggleTaskDone = async (task: any) => {
    await apiFetch(`/api/tasks/${task.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...task, status: task.status === 'DONE' ? 'TODO' : 'DONE' }),
    });
    loadDashboard();
  };

  const addQuickTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTask.trim()) return;
    await apiFetch('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: quickTask.trim(),
        description: '',
        dueDate: new Date().toISOString().slice(0, 10),
        priority: 'MEDIUM',
        category: 'Study',
        status: 'TODO',
        recurring: 'NONE',
        labels: 'Today',
      }),
    });
    setQuickTask('');
    setAddingTask(false);
    loadDashboard();
  };

  const toggleWidget = async (id: string) => {
    const next = activeWidgets.includes(id)
      ? activeWidgets.filter((w) => w !== id)
      : [...activeWidgets, id];
    const updated = await apiFetch<User>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ dashboardWidgetsJson: JSON.stringify(next) }),
    });
    onUserUpdate(updated);
  };

  const daysUntil = (dateStr: string) => {
    const diff = Math.ceil((new Date(dateStr).getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
    if (diff <= 0) return 'Today';
    if (diff === 1) return '1 day';
    return `${diff} days`;
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading || !data) {
    return <div className="p-8 text-center text-sm text-[#64748B]">Loading your EduSphere workspace...</div>;
  }

  const subjects: any[] = data.subjects || [];
  const tasks: any[] = data.todaysTasks || [];
  const doneCount = tasks.filter((t) => t.status === 'DONE').length;
  const studyHours = Math.floor((data.todayStudyMinutes || 0) / 60);
  const studyMins = (data.todayStudyMinutes || 0) % 60;

  let scale: { grade: string; min: number; points: number }[] = [];
  try { scale = JSON.parse(user.gradingScaleJson || '[]'); } catch {}
  const gradeForPct = (pct: number) => scale.find((r) => pct >= r.min)?.points ?? 0;
  const totalCredits = subjects.reduce((a, s) => a + (s.credits || 0), 0);
  const weightedPts = subjects.reduce((a, s) => {
    const pct = ((s.internalMarks + s.examMarks) / Math.max(1, s.maxInternalMarks + s.maxExamMarks)) * 100;
    return a + gradeForPct(pct) * (s.credits || 0);
  }, 0);
  const cgpa = totalCredits > 0 ? (weightedPts / totalCredits).toFixed(2) : '—';

  const now = new Date();
  const calDate = new Date(now.getFullYear(), now.getMonth() + calMonthOffset, 1);
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const monthLabel = calDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const eventDatesSet = new Set((data.upcomingEvents || []).map((ev: any) => ev.eventDate));

  return (
    <div className="space-y-6 nx-dashboard max-w-7xl mx-auto">
      {/* University Header Card */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] dark:border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#0056D2]">
            {greeting()}, {user.name.split(' ')[0]}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B2545] dark:text-white">
            Student Academic Dashboard
          </h1>
          <p className="text-xs text-[#64748B]">
            Study. Code. Plan. Create. Achieve.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#EAF2FC] dark:bg-slate-800 border border-[#DCE3EC] text-xs font-medium text-[#0B2545] dark:text-slate-200">
            <span>{user.university}</span>
            <span className="text-[#64748B]">•</span>
            <span>{user.branch}</span>
            <span className="text-[#64748B]">•</span>
            <span className="text-[#0056D2] font-semibold">{user.semester}</span>
          </div>

          <button
            onClick={() => setCustomizing(!customizing)}
            className="px-3.5 py-2 rounded-lg border border-[#DCE3EC] bg-white dark:bg-slate-900 hover:bg-[#EAF2FC] text-xs font-semibold flex items-center gap-1.5 cursor-pointer text-[#0B2545] dark:text-slate-200"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0056D2]" />
            Customize
          </button>
        </div>
      </div>

      {customizing && (
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] flex flex-wrap gap-2 shadow-sm">
          {allWidgets.map((w) => {
            const on = hasWidget(w.id);
            return (
              <button
                key={w.id}
                onClick={() => toggleWidget(w.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  on ? 'bg-[#0056D2] text-white border-[#0056D2]' : 'bg-[#F8FAFC] border-[#DCE3EC] text-[#64748B]'
                }`}
              >
                {on ? '✓ ' : '+ '}{w.label}
              </button>
            );
          })}
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: "Today's Tasks", val: `${doneCount} / ${tasks.length}`, icon: CheckSquare, path: '/planner' },
          { label: 'Study Time Today', val: `${studyHours}h ${studyMins}m`, icon: Clock, path: '/focus' },
          { label: 'Saved Notes', val: String((data.recentNotes || []).length), icon: BookOpen, path: '/notes' },
          { label: 'Code Projects', val: String((data.recentCodeProjects || []).length), icon: Code2, path: '/compiler' },
          { label: 'CGPA (Est.)', val: cgpa, icon: GraduationCap, path: '/academics' },
        ].map((kpi) => (
          <button
            key={kpi.label}
            onClick={() => navigate(kpi.path)}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] dark:border-slate-800 shadow-sm hover:border-[#0056D2] flex items-center gap-3.5 text-left transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-[#EAF2FC] text-[#0056D2] flex items-center justify-center shrink-0">
              <kpi.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-[#64748B] font-medium">{kpi.label}</p>
              <p className="text-lg font-bold text-[#0B2545] dark:text-white">{kpi.val}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Main 12-Col Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {hasWidget('tasks') && (
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-[#0056D2]" /> Today's Tasks
                  </h2>
                  <button
                    onClick={() => setAddingTask(!addingTask)}
                    className="px-3 py-1 rounded-lg bg-[#0056D2] hover:bg-[#1D4ED8] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Add Task
                  </button>
                </div>

                {addingTask && (
                  <form onSubmit={addQuickTask} className="flex gap-2">
                    <input
                      value={quickTask}
                      onChange={(e) => setQuickTask(e.target.value)}
                      placeholder="Task title..."
                      className="flex-1 bg-[#F8FAFC] border border-[#DCE3EC] rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#0056D2]"
                    />
                    <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#0056D2] text-white text-xs font-semibold cursor-pointer">Save</button>
                  </form>
                )}

                <div className="space-y-2">
                  {tasks.length === 0 && (
                    <p className="text-xs text-[#64748B] py-2">No tasks scheduled for today.</p>
                  )}
                  {tasks.map((t: any) => {
                    const isDone = t.status === 'DONE';
                    return (
                      <div
                        key={t.id}
                        onClick={() => toggleTaskDone(t)}
                        className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border cursor-pointer transition ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800'
                            : 'bg-[#F8FAFC] border-[#DCE3EC] hover:border-[#0056D2]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-400'
                          }`}>
                            {isDone && <Check className="w-3 h-3" />}
                          </span>
                          <span className={`text-xs font-medium truncate ${isDone ? 'line-through text-[#64748B]' : ''}`}>
                            {t.title}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#64748B] shrink-0">{t.category}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {hasWidget('subjects') && (
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#0056D2]" /> Subject Progress & Attendance
                  </h2>
                  <button onClick={() => navigate('/academics')} className="text-xs text-[#0056D2] hover:underline font-semibold cursor-pointer">
                    Academics →
                  </button>
                </div>

                <div className="space-y-3 pt-1">
                  {subjects.length === 0 && (
                    <p className="text-xs text-[#64748B] py-2">Add subjects in Academics to track progress.</p>
                  )}
                  {subjects.slice(0, 5).map((s: any) => {
                    const pct = Math.round(((s.internalMarks + s.examMarks) / Math.max(1, s.maxInternalMarks + s.maxExamMarks)) * 100);
                    const att = s.totalClasses > 0 ? Math.round((s.attendedClasses / s.totalClasses) * 100) : 100;
                    return (
                      <div key={s.id} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium truncate">{s.name}</span>
                          <span className="text-[#64748B] shrink-0 ml-2">{pct}% • Att {att}%</span>
                        </div>
                        <div className="w-full h-2 bg-[#EAF2FC] rounded-full overflow-hidden">
                          <div className="h-full bg-[#0056D2] rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {hasWidget('activity') && (
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-[#0B2545] dark:text-white">Weekly Study Activity (Minutes)</h2>
                <button onClick={() => navigate('/focus')} className="text-xs text-[#0056D2] hover:underline font-semibold cursor-pointer">
                  Focus Workspace →
                </button>
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.weeklyActivity || []}>
                    <XAxis dataKey="day" stroke="#64748B" fontSize={11} />
                    <YAxis stroke="#64748B" fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="minutes" fill="#0056D2" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {hasWidget('timetable') && (
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-[#0056D2]" /> Timetable
                  </h2>
                  <button onClick={() => navigate('/academics')} className="text-xs text-[#0056D2] hover:underline font-semibold cursor-pointer">
                    Full Schedule →
                  </button>
                </div>
                {subjects.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No class slots added yet.</p>
                ) : (
                  <div className="divide-y divide-[#DCE3EC] text-xs">
                    {subjects.slice(0, 4).map((s: any) => (
                      <div key={s.id} className="py-2 flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-[#64748B] shrink-0">{s.timetableSlot || 'TBD'}</span>
                        <span className="font-medium truncate flex-1 text-right">{s.code} • {s.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hasWidget('exams') && (
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-[#0056D2]" /> Upcoming Exams
                  </h2>
                  <button onClick={() => navigate('/exam-preparation')} className="text-xs text-[#0056D2] hover:underline font-semibold cursor-pointer">
                    Exam Center →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {(data.upcomingExams || []).length === 0 && <p className="text-xs text-[#64748B]">No upcoming exams scheduled.</p>}
                  {(data.upcomingExams || []).slice(0, 3).map((ex: any) => (
                    <div key={ex.id} className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC]">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{ex.title}</p>
                        <p className="text-[11px] text-[#64748B]">{ex.eventDate}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-[#EAF2FC] text-[#0056D2] text-[11px] font-semibold shrink-0 ml-2">
                        {daysUntil(ex.eventDate)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {hasWidget('notes') && (
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#0056D2]" /> Recent Notes
                  </h2>
                  <button onClick={() => navigate('/notes')} className="text-xs text-[#0056D2] hover:underline font-semibold cursor-pointer">
                    View All →
                  </button>
                </div>
                <div className="space-y-2">
                  {(data.recentNotes || []).length === 0 && <p className="text-xs text-[#64748B]">No notes created yet.</p>}
                  {(data.recentNotes || []).slice(0, 3).map((n: any) => (
                    <button
                      key={n.id}
                      onClick={() => navigate('/notes')}
                      className="w-full text-left p-2.5 rounded-lg bg-[#F8FAFC] hover:border-[#0056D2] border border-[#DCE3EC] transition cursor-pointer"
                    >
                      <p className="text-xs font-semibold truncate">{n.title}</p>
                      <p className="text-[11px] text-[#64748B]">{n.subject} • {n.unit}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasWidget('projects') && (
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2545] dark:text-white flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-[#0056D2]" /> Recent Code Projects
                  </h2>
                  <button onClick={() => navigate('/compiler')} className="text-xs text-[#0056D2] hover:underline font-semibold cursor-pointer">
                    Code Hub →
                  </button>
                </div>
                <div className="space-y-2">
                  {(data.recentCodeProjects || []).length === 0 && <p className="text-xs text-[#64748B]">No saved code projects yet.</p>}
                  {(data.recentCodeProjects || []).slice(0, 3).map((c: any) => (
                    <button
                      key={c.id}
                      onClick={() => navigate('/compiler')}
                      className="w-full text-left p-2.5 rounded-lg bg-[#F8FAFC] hover:border-[#0056D2] border border-[#DCE3EC] flex items-center justify-between transition cursor-pointer"
                    >
                      <span className="text-xs font-semibold truncate">{c.title}</span>
                      <span className="px-2 py-0.5 rounded bg-[#EAF2FC] text-[#0056D2] text-[10px] font-mono uppercase">
                        {c.language}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          {hasWidget('calendar') && (
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0B2545] dark:text-white flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#0056D2]" /> Calendar
                </h2>
                <div className="flex items-center gap-1">
                  <button onClick={() => setCalMonthOffset((o) => o - 1)} className="p-1 rounded hover:bg-[#EAF2FC] cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-xs font-semibold px-1">{monthLabel}</span>
                  <button onClick={() => setCalMonthOffset((o) => o + 1)} className="p-1 rounded hover:bg-[#EAF2FC] cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <span key={d} className="text-[#64748B] font-medium py-1">{d}</span>
                ))}
                {Array.from({ length: firstDay }).map((_, i) => <span key={`e-${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                  const isToday = calMonthOffset === 0 && dayNum === now.getDate();
                  const hasEv = eventDatesSet.has(iso);
                  return (
                    <div key={dayNum} className="flex flex-col items-center py-1">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-medium ${
                        isToday ? 'bg-[#0056D2] text-white font-bold' : ''
                      }`}>
                        {dayNum}
                      </span>
                      {hasEv && <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] mt-0.5" />}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[#DCE3EC] space-y-2">
                {(data.upcomingEvents || []).slice(0, 3).map((ev: any) => (
                  <div key={ev.id} className="flex items-center gap-2.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-[#0056D2] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{ev.title}</p>
                      <p className="text-[11px] text-[#64748B]">{ev.eventDate} • {ev.startTime}</p>
                    </div>
                  </div>
                ))}
                <button onClick={() => navigate('/planner')} className="w-full text-center text-xs text-[#0056D2] hover:underline font-semibold pt-1 cursor-pointer">
                  Open Full Planner & Calendar →
                </button>
              </div>
            </div>
          )}

          {hasWidget('tools') && (
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE3EC] shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#0B2545] dark:text-white">Quick-Access Tools</h2>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: 'Calculator', icon: Calculator, path: '/engineering-tools' },
                  { label: 'Graph Plotter', icon: LineChart, path: '/engineering-tools' },
                  { label: 'Logic Gates', icon: Cpu, path: '/engineering-tools' },
                  { label: 'DSA Visualizer', icon: BarChart3, path: '/engineering-tools' },
                  { label: 'Truth Table', icon: Table, path: '/engineering-tools' },
                  { label: 'Focus Timer', icon: Timer, path: '/focus' },
                ].map((tool) => (
                  <button
                    key={tool.label}
                    onClick={() => navigate(tool.path)}
                    className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] hover:border-[#0056D2] flex flex-col items-center justify-center gap-1.5 text-center transition cursor-pointer"
                  >
                    <tool.icon className="w-4 h-4 text-[#0056D2]" />
                    <span className="text-[11px] font-medium leading-tight">{tool.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
