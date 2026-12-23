import React, { useState } from 'react';
import { CheckSquare, Calendar, CalendarClock } from 'lucide-react';
import { TasksView } from './TasksView';
import { CalendarView } from './CalendarView';
import { StudyPlannerView } from './StudyPlannerView';

export const PlannerHubView: React.FC = () => {
  const [tab, setTab] = useState<'tasks' | 'calendar' | 'study'>('tasks');

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545]">Student Planner & Schedule</h1>
          <p className="text-xs text-[#64748B]">Daily tasks, academic calendar, and rule-based smart study schedules</p>
        </div>
        <div className="flex gap-1.5 bg-white p-1 rounded-lg border border-[#DCE3EC]">
          <button onClick={() => setTab('tasks')} className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${tab === 'tasks' ? 'bg-[#0056D2] text-white' : 'text-[#64748B]'}`}>
            <CheckSquare className="w-3.5 h-3.5" /> Task Planner
          </button>
          <button onClick={() => setTab('calendar')} className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${tab === 'calendar' ? 'bg-[#0056D2] text-white' : 'text-[#64748B]'}`}>
            <Calendar className="w-3.5 h-3.5" /> Calendar
          </button>
          <button onClick={() => setTab('study')} className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${tab === 'study' ? 'bg-[#0056D2] text-white' : 'text-[#64748B]'}`}>
            <CalendarClock className="w-3.5 h-3.5" /> Smart Study Planner
          </button>
        </div>
      </div>

      {tab === 'tasks' && <TasksView />}
      {tab === 'calendar' && <CalendarView />}
      {tab === 'study' && <StudyPlannerView />}
    </div>
  );
};
