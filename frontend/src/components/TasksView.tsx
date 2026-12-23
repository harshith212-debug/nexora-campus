import React, { useEffect, useState } from 'react';
import { CheckSquare, Plus, Trash2, Repeat, Calendar, Flag } from 'lucide-react';
import { apiFetch } from '../api';
import { TaskItem } from '../types';

export const TasksView: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [viewMode, setViewMode] = useState<'board' | 'daily' | 'weekly' | 'monthly' | 'completed'>('board');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [category, setCategory] = useState('Study');
  const [recurring, setRecurring] = useState<'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY'>('NONE');
  const [draggedId, setDraggedId] = useState<number | null>(null);

  const loadTasks = async () => {
    const data = await apiFetch<TaskItem[]>('/api/tasks');
    setTasks(data);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await apiFetch('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title,
        description: '',
        dueDate: dueDate || null,
        priority,
        category,
        status: 'TODO',
        recurring,
        labels: category,
      }),
    });
    setTitle('');
    loadTasks();
  };

  const updateStatus = async (task: TaskItem, status: 'TODO' | 'IN_PROGRESS' | 'DONE') => {
    await apiFetch(`/api/tasks/${task.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...task, status }),
    });
    loadTasks();
  };

  const deleteTask = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/tasks/${id}`, { method: 'DELETE' });
    loadTasks();
  };

  const today = new Date().toISOString().slice(0, 10);
  const weekAhead = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const monthAhead = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

  const filteredList = tasks.filter((t) => {
    if (viewMode === 'completed') return t.status === 'DONE';
    if (viewMode === 'daily') return t.status !== 'DONE' && (!t.dueDate || t.dueDate <= today);
    if (viewMode === 'weekly') return t.status !== 'DONE' && (!t.dueDate || t.dueDate <= weekAhead);
    if (viewMode === 'monthly') return t.status !== 'DONE' && (!t.dueDate || t.dueDate <= monthAhead);
    return true;
  });

  const priorityColor = (p: string) => {
    if (p === 'URGENT') return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    if (p === 'HIGH') return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    if (p === 'MEDIUM') return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-400" /> Daily Task Planner
          </h1>
          <p className="text-xs text-slate-400">Drag-and-drop Kanban board, daily/weekly/monthly planning & recurring tasks</p>
        </div>
        <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'board', label: 'Kanban Board' },
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                viewMode === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add Task Form */}
      <form onSubmit={addTask} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task, assignment, or exam prep item..."
          className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value as any)} className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs">
          <option value="LOW">Low Priority</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs">
          <option value="Study">Study</option>
          <option value="Assignment">Assignment</option>
          <option value="Exam">Exam</option>
          <option value="Project">Project</option>
          <option value="Personal">Personal</option>
        </select>
        <select value={recurring} onChange={(e) => setRecurring(e.target.value as any)} className="md:col-span-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs">
          <option value="NONE">Once</option>
          <option value="DAILY">Daily</option>
          <option value="WEEKLY">Weekly</option>
          <option value="MONTHLY">Monthly</option>
        </select>
        <button type="submit" className="md:col-span-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-1 py-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['TODO', 'IN_PROGRESS', 'DONE'] as const).map((col) => {
            const colTasks = tasks.filter((t) => t.status === col);
            return (
              <div
                key={col}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  const dragged = tasks.find((t) => t.id === draggedId);
                  if (dragged) updateStatus(dragged, col);
                  setDraggedId(null);
                }}
                className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 min-h-[360px]"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold tracking-wider text-slate-300">
                    {col === 'TODO' ? 'TO DO' : col === 'IN_PROGRESS' ? 'IN PROGRESS' : 'COMPLETED'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] text-slate-400">{colTasks.length}</span>
                </div>
                <div className="space-y-2.5">
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => setDraggedId(t.id || null)}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/40 cursor-grab active:cursor-grabbing space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-xs font-medium ${t.status === 'DONE' ? 'line-through text-slate-500' : ''}`}>{t.title}</p>
                        <button onClick={() => deleteTask(t.id)} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className={`px-2 py-0.5 rounded border ${priorityColor(t.priority)}`}>
                          <Flag className="w-2.5 h-2.5 inline mr-1" />{t.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">{t.category}</span>
                        {t.dueDate && (
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 flex items-center gap-1">
                            <Calendar className="w-2.5 h-2.5" /> {t.dueDate}
                          </span>
                        )}
                        {t.recurring !== 'NONE' && (
                          <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 flex items-center gap-1">
                            <Repeat className="w-2.5 h-2.5" /> {t.recurring}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
          {filteredList.length === 0 && <p className="text-xs text-slate-500">No tasks in this view.</p>}
          {filteredList.map((t) => (
            <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={t.status === 'DONE'}
                  onChange={() => updateStatus(t, t.status === 'DONE' ? 'TODO' : 'DONE')}
                  className="accent-indigo-500 cursor-pointer"
                />
                <div>
                  <p className={`text-xs font-medium ${t.status === 'DONE' ? 'line-through text-slate-500' : ''}`}>{t.title}</p>
                  <p className="text-[11px] text-slate-400">{t.category} • Due: {t.dueDate || 'No date'} • {t.priority}</p>
                </div>
              </div>
              <button onClick={() => deleteTask(t.id)} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
