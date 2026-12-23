import React, { useState } from 'react';
import { Settings, Download, Trash2, Save, Palette, Sparkles, Accessibility, AlertCircle } from 'lucide-react';
import { apiFetch } from '../api';
import { User } from '../types';

interface Props {
  user: User;
  onUserUpdate: (u: User) => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<Props> = ({ user, onUserUpdate, onLogout }) => {
  const [form, setForm] = useState<User>({ ...user });
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('nx-theme') || 'dark');
  const [motion, setMotion] = useState(() => localStorage.getItem('nx-motion') || 'balanced');
  const [font, setFont] = useState(() => localStorage.getItem('nx-font') || 'medium');
  const updatePreference = (key: string, value: string) => { localStorage.setItem(key, value); window.dispatchEvent(new Event('nx-preferences-change')); };
  const changeTheme = (value: string) => { setTheme(value); updatePreference('nx-theme', value); document.documentElement.dataset.nxTheme = value; window.dispatchEvent(new Event('nx-theme-change')); }; 

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError(''); setSavedMsg('');
    try {
      if (!form.name.trim()) throw new Error('Please enter your name.');
      if (form.dailyGoalMinutes < 0 || form.dailyGoalMinutes > 1440) throw new Error('Daily study goal must be between 0 and 1440 minutes.');
      if (form.minAttendancePct < 0 || form.minAttendancePct > 100) throw new Error('Attendance percentage must be between 0 and 100.');
      const updated = await apiFetch<User>('/api/auth/profile', {method:'PUT',body:JSON.stringify(form)});
      onUserUpdate(updated); setSavedMsg('Profile saved successfully.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save profile. Check your connection.'); }
    finally { setSaving(false); }
  };

  const exportAll = async () => {
    setError('');
    try {
      const data = await apiFetch('/api/auth/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href=url; a.download='nexora-campus-export.json'; a.click();
      window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    } catch(err) {setError(err instanceof Error ? err.message : 'Export failed.');}
  };

  const deleteAccount = async () => {
    if (!confirm('Permanently delete your Nexora Campus account and all notes, tasks, and projects? This cannot be undone.')) return;
    try { await apiFetch('/api/auth/account', { method: 'DELETE' }); onLogout(); } catch(err) { setError(err instanceof Error ? err.message : 'Unable to delete account.'); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" /> Settings & Preferences
        </h1>
        <p className="text-xs text-slate-400">Manage student profile, institution grading/attendance rules, AI toggle, and data export</p>
      </div>

      <section className="nx-settings-panel space-y-5" aria-label="Appearance and accessibility">
        <div className="flex items-center gap-2"><Palette size={19} className="text-sky-400"/><h2 className="font-semibold">Appearance · Black Sapphire 2.0</h2></div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-2 text-sm">Theme
            <select className="nx-settings-select" value={theme} onChange={e=>changeTheme(e.target.value)}><option value="dark">Black Sapphire</option><option value="light">Crystal Light</option></select>
          </label>
          <label className="space-y-2 text-sm"><span className="flex items-center gap-1"><Sparkles size={15}/> Motion</span>
            <select className="nx-settings-select" value={motion} onChange={e=>{setMotion(e.target.value);updatePreference('nx-motion',e.target.value)}}><option value="calm">Calm</option><option value="balanced">Balanced (recommended)</option><option value="cinematic">Cinematic</option><option value="off">Off</option></select>
          </label>
          <label className="space-y-2 text-sm"><span className="flex items-center gap-1"><Accessibility size={15}/> Text size</span>
            <select className="nx-settings-select" value={font} onChange={e=>{setFont(e.target.value);updatePreference('nx-font',e.target.value)}}><option value="small">Compact</option><option value="medium">Comfortable</option><option value="large">Large</option></select>
          </label>
        </div>
        <p className="text-xs text-slate-400">Appearance preferences apply immediately on this device. System reduced-motion preferences always take priority.</p>
      </section>
      <form onSubmit={save} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">University / School</label>
            <input value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Degree</label>
            <input value={form.degree || 'B.Tech'} onChange={(e) => setForm({ ...form, degree: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Font Size</label>
            <select value={form.fontSize || 'medium'} onChange={(e) => setForm({ ...form, fontSize: e.target.value as any })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs">
              <option value="small">Small</option>
              <option value="medium">Medium (Default)</option>
              <option value="large">Large</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Language</label>
            <select value={form.language || 'en'} onChange={(e) => setForm({ ...form, language: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs">
              <option value="en">English</option>
              <option value="te">Telugu (Coming Soon)</option>
              <option value="hi">Hindi (Coming Soon)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Branch / Major</label>
            <input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Current Semester</label>
            <input value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Daily Study Goal (Minutes)</label>
            <input type="number" value={form.dailyGoalMinutes} onChange={(e) => setForm({ ...form, dailyGoalMinutes: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Minimum Attendance Rule (%)</label>
            <input type="number" value={form.minAttendancePct} onChange={(e) => setForm({ ...form, minAttendancePct: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
          </div>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
          <div>
            <p className="text-xs font-semibold">Enable Optional AI Assistant</p>
            <p className="text-[11px] text-slate-400">All core Nexora Campus features work independently even when disabled.</p>
          </div>
          <input
            type="checkbox"
            checked={form.aiEnabled}
            onChange={(e) => setForm({ ...form, aiEnabled: e.target.checked })}
            className="w-4 h-4 accent-purple-500 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Profile'}
          </button>
          {savedMsg && <span className="text-xs text-emerald-400">{savedMsg}</span>}
        </div>
      </form>
      {error && <p role="alert" className="flex items-center gap-2 text-sm text-rose-300"><AlertCircle size={16}/>{error}</p>}

      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <button onClick={exportAll} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium flex items-center gap-2 cursor-pointer">
          <Download className="w-4 h-4 text-cyan-400" /> Export All Student Data (JSON)
        </button>
        <button onClick={deleteAccount} className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2 cursor-pointer">
          <Trash2 className="w-4 h-4" /> Delete Account & Data
        </button>
      </div>
    </div>
  );
};
