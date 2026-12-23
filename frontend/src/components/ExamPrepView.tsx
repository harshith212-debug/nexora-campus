import React, { useEffect, useState } from 'react';
import { Award, Calendar, CheckCircle2, HelpCircle, BarChart2 } from 'lucide-react';
import { apiFetch } from '../api';
import { AcademicEvent, Quiz, StudyPlan } from '../types';

export const ExamPrepView: React.FC = () => {
  const [exams, setExams] = useState<AcademicEvent[]>([]);
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [vivaIdx, setVivaIdx] = useState(0);
  const [showVivaAns, setShowVivaAns] = useState(false);

  const VIVA_CARDS = [
    { q: 'What is the difference between a Process and a Thread?', a: 'A process has its own isolated memory space, whereas threads within the same process share heap/code memory and communicate faster.' },
    { q: 'Why does Dijkstra’s algorithm fail with negative edge weights?', a: 'Once a vertex is finalized as shortest, Dijkstra assumes no subsequent path can reduce its distance, which negative edges can violate.' },
    { q: 'What is 3NF in Database Normalization?', a: 'A relation is in 3NF if it is in 2NF and has no transitive functional dependencies of non-prime attributes on a candidate key.' },
  ];

  useEffect(() => {
    Promise.all([
      apiFetch<AcademicEvent[]>('/api/calendar'),
      apiFetch<StudyPlan[]>('/api/study-plans'),
      apiFetch<Quiz[]>('/api/quizzes'),
    ]).then(([ev, sp, q]) => {
      setExams(ev.filter((e) => e.eventType === 'EXAM'));
      setPlans(sp);
      setQuizzes(q);
    });
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[#0B2545] flex items-center gap-2">
          <Award className="w-6 h-6 text-[#0056D2]" /> Examination Preparation Center
        </h1>
        <p className="text-xs text-[#64748B]">
          Exam schedules, syllabus coverage, mock quizzes, viva practice, and historical topic frequency analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Upcoming Exams */}
        <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-[#0B2545] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0056D2]" /> Examination Schedule
          </h2>
          {exams.length === 0 && <p className="text-xs text-[#64748B]">No exams scheduled in Calendar yet.</p>}
          {exams.map((ex) => (
            <div key={ex.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC]">
              <p className="text-xs font-bold text-[#0B2545]">{ex.title}</p>
              <p className="text-[11px] text-[#64748B]">{ex.subject} • {ex.eventDate} ({ex.startTime})</p>
            </div>
          ))}
        </div>

        {/* Syllabus Coverage */}
        <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-[#0B2545] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0056D2]" /> Syllabus Coverage Tracker
          </h2>
          {plans.length === 0 && <p className="text-xs text-[#64748B]">Create a study plan to track syllabus units.</p>}
          {plans.map((p) => {
            let topics: any[] = [];
            try { topics = JSON.parse(p.topicsJson || '[]'); } catch {}
            const done = topics.filter((t) => t.completed).length;
            const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
            return (
              <div key={p.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{p.title}</span>
                  <span className="text-[#0056D2]">{pct}%</span>
                </div>
                <div className="w-full h-2 bg-[#EAF2FC] rounded-full overflow-hidden">
                  <div className="h-full bg-[#0056D2]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Viva Practice */}
        <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-[#0B2545] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#0056D2]" /> Viva & Oral Practice
          </h2>
          <div
            onClick={() => setShowVivaAns(!showVivaAns)}
            className="p-4 rounded-lg bg-[#EAF2FC] border border-[#DCE3EC] cursor-pointer min-h-[110px] flex flex-col justify-center"
          >
            <p className="text-xs font-bold text-[#0B2545]">{VIVA_CARDS[vivaIdx].q}</p>
            {showVivaAns ? (
              <p className="text-xs text-[#172033] mt-2 pt-2 border-t border-[#DCE3EC]">{VIVA_CARDS[vivaIdx].a}</p>
            ) : (
              <p className="text-[11px] text-[#0056D2] mt-2">Click to reveal answer</p>
            )}
          </div>
          <div className="flex justify-between text-xs">
            <button onClick={() => { setVivaIdx((vivaIdx - 1 + VIVA_CARDS.length) % VIVA_CARDS.length); setShowVivaAns(false); }} className="px-3 py-1 rounded border border-[#DCE3EC] cursor-pointer">Prev</button>
            <button onClick={() => { setVivaIdx((vivaIdx + 1) % VIVA_CARDS.length); setShowVivaAns(false); }} className="px-3 py-1 rounded bg-[#0056D2] text-white cursor-pointer">Next Question</button>
          </div>
        </div>
      </div>

      {/* Practice Performance & Historical Frequency Note */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-[#0B2545] flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-[#0056D2]" /> Mock Quiz Performance
          </h2>
          {quizzes.map((q) => (
            <div key={q.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] flex justify-between text-xs">
              <span className="font-semibold">{q.title}</span>
              <span className="text-[#0056D2] font-mono">Best: {q.bestScore} • Attempts: {q.attempts}</span>
            </div>
          ))}
        </div>

        <div className="p-5 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-2">
          <h2 className="text-sm font-bold text-[#0B2545]">Historical Topic Frequency (Reference Only)</h2>
          <p className="text-xs text-[#64748B]">
            Note: Historical frequency reflects past question paper appearances, not a prediction of future exam questions.
          </p>
          <div className="space-y-1.5 pt-2 text-xs">
            <div className="flex justify-between p-2 rounded bg-[#F8FAFC] border border-[#DCE3EC]"><span>Graph Traversals & Shortest Paths</span><span className="font-semibold text-[#0056D2]">Frequent in past papers</span></div>
            <div className="flex justify-between p-2 rounded bg-[#F8FAFC] border border-[#DCE3EC]"><span>Deadlock & Banker's Algorithm</span><span className="font-semibold text-[#0056D2]">Frequent in past papers</span></div>
            <div className="flex justify-between p-2 rounded bg-[#F8FAFC] border border-[#DCE3EC]"><span>Database Normalization (3NF/BCNF)</span><span className="font-semibold text-[#0056D2]">Common in past papers</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};
