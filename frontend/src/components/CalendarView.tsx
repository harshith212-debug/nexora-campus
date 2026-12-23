import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, Plus, Trash2, MapPin, Clock } from 'lucide-react';
import { apiFetch } from '../api';
import { AcademicEvent } from '../types';

export const CalendarView: React.FC = () => {
  const [events, setEvents] = useState<AcademicEvent[]>([]);
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState<'EXAM' | 'ASSIGNMENT' | 'CLASS' | 'HACKATHON' | 'HOLIDAY'>('EXAM');
  const [subject, setSubject] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('09:00');
  const [location, setLocation] = useState('');

  const load = async () => {
    setEvents(await apiFetch<AcademicEvent[]>('/api/calendar'));
  };

  useEffect(() => {
    load();
  }, []);

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await apiFetch('/api/calendar', {
      method: 'POST',
      body: JSON.stringify({
        title,
        eventType,
        subject,
        eventDate,
        startTime,
        endTime: startTime,
        location,
        notes: '',
      }),
    });
    setTitle('');
    setSubject('');
    setLocation('');
    load();
  };

  const remove = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/calendar/${id}`, { method: 'DELETE' });
    load();
  };

  const badgeColor = (type: string) => {
    if (type === 'EXAM') return 'bg-rose-500/20 text-rose-300';
    if (type === 'ASSIGNMENT') return 'bg-amber-500/20 text-amber-300';
    if (type === 'HACKATHON') return 'bg-purple-500/20 text-purple-300';
    return 'bg-cyan-500/20 text-cyan-300';
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-rose-400" /> Academic Calendar
        </h1>
        <p className="text-xs text-slate-400">Track examinations, assignment submissions, classes, and hackathons</p>
      </div>

      <form onSubmit={addEvent} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event title (e.g. DBMS End-Sem)" className="md:col-span-3 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <select value={eventType} onChange={(e) => setEventType(e.target.value as any)} className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs">
          <option value="EXAM">Exam</option>
          <option value="ASSIGNMENT">Assignment</option>
          <option value="CLASS">Class</option>
          <option value="HACKATHON">Hackathon</option>
          <option value="HOLIDAY">Holiday</option>
        </select>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="md:col-span-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Hall / Link" className="md:col-span-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs" />
        <button type="submit" className="md:col-span-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-1 py-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((ev) => (
          <div key={ev.id} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeColor(ev.eventType)}`}>{ev.eventType}</span>
                <h3 className="text-sm font-semibold mt-2">{ev.title}</h3>
                {ev.subject && <p className="text-xs text-slate-400">{ev.subject}</p>}
              </div>
              <button onClick={() => remove(ev.id)} className="text-slate-500 hover:text-rose-400 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-2 border-t border-slate-800/70">
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {ev.eventDate} • {ev.startTime}</span>
              {ev.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {ev.location}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
