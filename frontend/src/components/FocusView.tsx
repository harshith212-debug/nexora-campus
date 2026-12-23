import React, { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, CheckCircle, Coffee } from 'lucide-react';
import { apiFetch } from '../api';
import { FocusSession, User } from '../types';

interface Props {
  user: User;
}

export const FocusView: React.FC<Props> = ({ user }) => {
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [modeMinutes, setModeMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState('Data Structures & Algorithms');
  const [sessionType, setSessionType] = useState('POMODORO');
  const [breakAlert, setBreakAlert] = useState(false);

  const load = async () => {
    setSessions(await apiFetch<FocusSession[]>('/api/focus'));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setBreakAlert(true);
          recordSession(modeMinutes);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, modeMinutes]);

  const recordSession = async (mins: number) => {
    await apiFetch('/api/focus', {
      method: 'POST',
      body: JSON.stringify({ subject, durationMinutes: mins, sessionType }),
    });
    load();
  };

  const selectPreset = (mins: number, type: string) => {
    setRunning(false);
    setBreakAlert(false);
    setModeMinutes(mins);
    setSecondsLeft(mins * 60);
    setSessionType(type);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-xl font-bold flex items-center justify-center gap-2">
          <Timer className="w-5 h-5 text-emerald-400" /> Distraction-Free Focus Workspace
        </h1>
        <p className="text-xs text-slate-400">Pomodoro & Deep Work sessions tracked toward your {user.dailyGoalMinutes} min daily goal</p>
      </div>

      {breakAlert && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2"><Coffee className="w-4 h-4" /> Session complete! Take a 5-minute break, stretch, and hydrate.</span>
          <button onClick={() => setBreakAlert(false)} className="underline cursor-pointer">Dismiss</button>
        </div>
      )}

      <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 text-center space-y-6">
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => selectPreset(25, 'POMODORO')} className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${sessionType === 'POMODORO' ? 'bg-indigo-600 text-white' : 'bg-slate-800'}`}>Pomodoro (25m)</button>
          <button onClick={() => selectPreset(50, 'DEEP_WORK')} className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${sessionType === 'DEEP_WORK' ? 'bg-indigo-600 text-white' : 'bg-slate-800'}`}>Deep Work (50m)</button>
          <button onClick={() => selectPreset(15, 'CUSTOM')} className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${sessionType === 'CUSTOM' ? 'bg-indigo-600 text-white' : 'bg-slate-800'}`}>Sprint (15m)</button>
        </div>

        <div className="text-6xl sm:text-7xl font-mono font-bold tracking-wider text-cyan-400">
          {mm}:{ss}
        </div>

        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="What are you studying?"
          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-center w-72"
        />

        <div className="flex justify-center gap-3">
          <button
            onClick={() => setRunning(!running)}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start Focus'}
          </button>
          <button
            onClick={() => selectPreset(modeMinutes, sessionType)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button
            onClick={() => recordSession(modeMinutes)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" /> Log Session
          </button>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-semibold">Recent Study Sessions</h2>
          <span className="text-xs text-emerald-400 font-mono">Total Logged: {totalMinutes} min</span>
        </div>
        <div className="space-y-2 max-h-56 overflow-y-auto">
          {sessions.map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold">{s.subject}</span>
                <span className="text-slate-500 ml-2">({s.sessionType})</span>
              </div>
              <span className="font-mono text-cyan-400">{s.durationMinutes} min</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
