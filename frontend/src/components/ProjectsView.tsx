import React, { useEffect, useState } from 'react';
import { FolderKanban, Plus, Trash2, GitBranch, CheckCircle2, Users } from 'lucide-react';
import { apiFetch } from '../api';
import { ProjectWorkspace } from '../types';

export const ProjectsView: React.FC = () => {
  const [projects, setProjects] = useState<ProjectWorkspace[]>([]);
  const [active, setActive] = useState<ProjectWorkspace | null>(null);
  const [newTask, setNewTask] = useState('');
  const [assignee, setAssignee] = useState('Me');
  const [newMilestone, setNewMilestone] = useState('');

  const load = async () => {
    const list = await apiFetch<ProjectWorkspace[]>('/api/projects');
    setProjects(list);
    if (list.length > 0 && !active) setActive(list[0]);
  };

  useEffect(() => {
    load();
  }, []);

  const createProject = async () => {
    const created = await apiFetch<ProjectWorkspace>('/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        title: 'New Academic Project',
        description: 'Describe your project goals and deliverables...',
        projectType: 'Academic',
        repoUrl: '',
        milestonesJson: '[]',
        tasksJson: '[]',
        notes: '',
        filesJson: '[]',
        membersJson: '["Owner"]',
      }),
    });
    setProjects([created, ...projects]);
    setActive(created);
  };

  const saveProject = async (p: ProjectWorkspace) => {
    if (!p.id) return;
    const updated = await apiFetch<ProjectWorkspace>(`/api/projects/${p.id}`, {
      method: 'PUT',
      body: JSON.stringify(p),
    });
    setProjects((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    setActive(updated);
  };

  const deleteProject = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/projects/${id}`, { method: 'DELETE' });
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    setActive(next[0] || null);
  };

  const tasks: any[] = active ? JSON.parse(active.tasksJson || '[]') : [];
  const milestones: any[] = active ? JSON.parse(active.milestonesJson || '[]') : [];
  const members: string[] = active ? JSON.parse(active.membersJson || '[]') : [];

  const addTask = () => {
    if (!active || !newTask.trim()) return;
    const next = [...tasks, { id: String(Date.now()), title: newTask.trim(), assignee, status: 'TODO' }];
    setNewTask('');
    saveProject({ ...active, tasksJson: JSON.stringify(next) });
  };

  const moveTask = (id: string, status: string) => {
    if (!active) return;
    const next = tasks.map((t) => (t.id === id ? { ...t, status } : t));
    saveProject({ ...active, tasksJson: JSON.stringify(next) });
  };

  const addMilestone = () => {
    if (!active || !newMilestone.trim()) return;
    const next = [...milestones, { title: newMilestone.trim(), done: false }];
    setNewMilestone('');
    saveProject({ ...active, milestonesJson: JSON.stringify(next) });
  };

  const toggleMilestone = (idx: number) => {
    if (!active) return;
    const next = milestones.map((m, i) => (i === idx ? { ...m, done: !m.done } : m));
    saveProject({ ...active, milestonesJson: JSON.stringify(next) });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-rose-400" /> Project Management Workspace
          </h1>
          <p className="text-xs text-slate-400">Kanban boards, milestones, team allocation, GitHub links, and project notes</p>
        </div>
        <button onClick={createProject} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-3 space-y-2">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setActive(p)}
              className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                active?.id === p.id ? 'bg-indigo-600/15 border-indigo-500/50' : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300">{p.projectType}</span>
              <p className="text-sm font-semibold mt-1.5">{p.title}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-9 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-5">
          {!active ? (
            <p className="text-sm text-slate-500">Select or create a project workspace.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-3 items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex-1 min-w-[220px] space-y-1">
                  <input value={active.title} onChange={(e) => setActive({ ...active, title: e.target.value })} className="bg-transparent text-lg font-bold w-full focus:outline-none" />
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                    <input value={active.repoUrl} onChange={(e) => setActive({ ...active, repoUrl: e.target.value })} placeholder="https://github.com/..." className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs w-72" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => saveProject(active)} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium cursor-pointer">Save</button>
                  <button onClick={() => deleteProject(active.id)} className="p-2 rounded-xl bg-rose-500/10 text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Users className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400">Team:</span>
                {members.map((m, i) => <span key={i} className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200">{m}</span>)}
              </div>

              {/* Add Kanban Task */}
              <div className="flex flex-wrap gap-2">
                <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="New project task..." className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
                <input value={assignee} onChange={(e) => setAssignee(e.target.value)} placeholder="Assignee" className="w-32 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
                <button onClick={addTask} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium cursor-pointer">+ Add Task</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(['TODO', 'IN_PROGRESS', 'DONE'] as const).map((col) => (
                  <div key={col} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <h4 className="text-[11px] font-bold text-slate-400">{col.replace('_', ' ')}</h4>
                    {tasks.filter((t) => t.status === col).map((t) => (
                      <div key={t.id} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                        <p className="text-xs font-medium">{t.title}</p>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>@{t.assignee}</span>
                          <select value={t.status} onChange={(e) => moveTask(t.id, e.target.value)} className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5">
                            <option value="TODO">TODO</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="DONE">DONE</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Milestones & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold">Milestones</h3>
                  <div className="flex gap-2">
                    <input value={newMilestone} onChange={(e) => setNewMilestone(e.target.value)} placeholder="Add milestone..." className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs" />
                    <button onClick={addMilestone} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs cursor-pointer">Add</button>
                  </div>
                  {milestones.map((m, i) => (
                    <div key={i} onClick={() => toggleMilestone(i)} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs cursor-pointer">
                      <CheckCircle2 className={`w-4 h-4 ${m.done ? 'text-emerald-400' : 'text-slate-600'}`} />
                      <span className={m.done ? 'line-through text-slate-500' : ''}>{m.title}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold">Project Notes</h3>
                  <textarea
                    value={active.notes}
                    onChange={(e) => setActive({ ...active, notes: e.target.value })}
                    rows={5}
                    placeholder="Architecture decisions, meeting notes, deliverables..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
