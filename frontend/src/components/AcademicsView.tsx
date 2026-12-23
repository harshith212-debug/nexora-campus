import React, { useEffect, useState } from 'react';
import { GraduationCap, Plus, Trash2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { apiFetch } from '../api';
import { SubjectRecord, User } from '../types';

interface Props {
  user: User;
}

export const AcademicsView: React.FC<Props> = ({ user }) => {
  const [subjects, setSubjects] = useState<SubjectRecord[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [semester, setSemester] = useState(user.semester || 'Semester 4');
  const [credits, setCredits] = useState(4);
  const [slot, setSlot] = useState('Mon/Wed 10:00');

  const load = async () => {
    setSubjects(await apiFetch<SubjectRecord[]>('/api/academics/subjects'));
  };

  useEffect(() => {
    load();
  }, []);

  const addSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    await apiFetch('/api/academics/subjects', {
      method: 'POST',
      body: JSON.stringify({
        code, name, semester, credits,
        attendedClasses: 0, totalClasses: 0,
        internalMarks: 0, maxInternalMarks: 40,
        examMarks: 0, maxExamMarks: 60,
        timetableSlot: slot,
      }),
    });
    setCode('');
    setName('');
    load();
  };

  const updateSubject = async (s: SubjectRecord) => {
    await apiFetch(`/api/academics/subjects/${s.id}`, {
      method: 'PUT',
      body: JSON.stringify(s),
    });
    load();
  };

  const remove = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/academics/subjects/${id}`, { method: 'DELETE' });
    load();
  };

  let scale: { grade: string; min: number; points: number }[] = [];
  try { scale = JSON.parse(user.gradingScaleJson || '[]'); } catch {}

  const gradeForPct = (pct: number) => {
    for (const row of scale) {
      if (pct >= row.min) return row;
    }
    return { grade: 'F', points: 0 };
  };

  const totalCredits = subjects.reduce((acc, s) => acc + s.credits, 0);
  const weightedPoints = subjects.reduce((acc, s) => {
    const pct = ((s.internalMarks + s.examMarks) / Math.max(1, s.maxInternalMarks + s.maxExamMarks)) * 100;
    return acc + gradeForPct(pct).points * s.credits;
  }, 0);
  const gpa = totalCredits > 0 ? (weightedPoints / totalCredits).toFixed(2) : '0.00';

  const chartData = subjects.map((s) => ({
    code: s.code,
    scorePct: Math.round(((s.internalMarks + s.examMarks) / Math.max(1, s.maxInternalMarks + s.maxExamMarks)) * 100),
    attendancePct: s.totalClasses > 0 ? Math.round((s.attendedClasses / s.totalClasses) * 100) : 100,
  }));

  const minAtt = user.minAttendancePct || 75;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-emerald-400" /> Academic Management
          </h1>
          <p className="text-xs text-slate-400">
            Attendance calculator (Rule: {minAtt}%), GPA/CGPA tracker, internal & exam marks, and timetable
          </p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <span className="text-slate-400">Total Credits: </span>
            <strong className="text-cyan-400">{totalCredits}</strong>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <span className="text-slate-400">Computed GPA/CGPA: </span>
            <strong className="text-emerald-400 text-sm">{gpa}</strong>
          </div>
        </div>
      </div>

      {/* Add Subject */}
      <form onSubmit={addSubject} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (CS404)" className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Subject Name" className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="Semester" className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input type="number" min="1" max="10" value={credits} onChange={(e) => setCredits(Number(e.target.value))} placeholder="Credits" className="md:col-span-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs" />
        <input value={slot} onChange={(e) => setSlot(e.target.value)} placeholder="Timetable Slot" className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <button type="submit" className="md:col-span-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-1 py-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {/* Subjects Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-950 text-slate-400">
            <tr>
              <th className="p-3">Subject</th>
              <th className="p-3">Timetable</th>
              <th className="p-3">Credits</th>
              <th className="p-3">Attendance (Att / Tot)</th>
              <th className="p-3">Status</th>
              <th className="p-3">Internal / Exam</th>
              <th className="p-3">Grade</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s) => {
              const attPct = s.totalClasses > 0 ? (s.attendedClasses / s.totalClasses) * 100 : 100;
              const scorePct = ((s.internalMarks + s.examMarks) / Math.max(1, s.maxInternalMarks + s.maxExamMarks)) * 100;
              const grade = gradeForPct(scorePct);
              const classesNeeded = attPct < minAtt
                ? Math.ceil((minAtt * s.totalClasses - 100 * s.attendedClasses) / (100 - minAtt))
                : 0;
              return (
                <tr key={s.id} className="border-t border-slate-800/70">
                  <td className="p-3">
                    <div className="font-semibold">{s.code} • {s.name}</div>
                    <div className="text-[10px] text-slate-500">{s.semester}</div>
                  </td>
                  <td className="p-3 text-slate-300">{s.timetableSlot}</td>
                  <td className="p-3">{s.credits}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateSubject({ ...s, attendedClasses: s.attendedClasses + 1, totalClasses: s.totalClasses + 1 })}
                        className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 cursor-pointer"
                      >+P</button>
                      <button
                        onClick={() => updateSubject({ ...s, totalClasses: s.totalClasses + 1 })}
                        className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 cursor-pointer"
                      >+A</button>
                      <span className="font-mono ml-1">{s.attendedClasses}/{s.totalClasses} ({attPct.toFixed(0)}%)</span>
                    </div>
                  </td>
                  <td className="p-3">
                    {attPct >= minAtt ? (
                      <span className="text-emerald-400">Safe</span>
                    ) : (
                      <span className="text-rose-400">Need {classesNeeded} classes</span>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={s.internalMarks}
                        onChange={(e) => updateSubject({ ...s, internalMarks: Number(e.target.value) })}
                        className="w-12 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center"
                      />
                      <span>/</span>
                      <input
                        type="number"
                        value={s.examMarks}
                        onChange={(e) => updateSubject({ ...s, examMarks: Number(e.target.value) })}
                        className="w-12 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center"
                      />
                      <span className="text-slate-500">({scorePct.toFixed(0)}%)</span>
                    </div>
                  </td>
                  <td className="p-3 font-bold text-cyan-400">{grade.grade} ({grade.points})</td>
                  <td className="p-3">
                    <button onClick={() => remove(s.id)} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Performance Chart */}
      <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
        <h2 className="text-sm font-semibold mb-3">Academic Performance & Attendance Visualization (%)</h2>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="code" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', fontSize: '12px' }} />
              <Bar dataKey="scorePct" name="Score %" fill="#6366f1" radius={[6, 6, 0, 0]} />
              <Bar dataKey="attendancePct" name="Attendance %" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
