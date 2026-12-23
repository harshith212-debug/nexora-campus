import React, { useEffect, useState } from 'react';
import { Library, ExternalLink, Bookmark, Plus, ShieldCheck, Search } from 'lucide-react';
import { apiFetch } from '../api';
import { ResourceItem } from '../types';

export const ResourcesView: React.FC = () => {
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Textbook');
  const [subject, setSubject] = useState('Computer Science');
  const [url, setUrl] = useState('');

  const load = async () => {
    setItems(await apiFetch<ResourceItem[]>('/api/resources'));
  };

  useEffect(() => {
    load();
  }, []);

  const addResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    await apiFetch('/api/resources', {
      method: 'POST',
      body: JSON.stringify({
        title, category, url, subject,
        university: 'Custom', branch: 'All', semester: 'All', unit: 'All',
        description: 'Personal study bookmark', bookmarked: true,
      }),
    });
    setTitle('');
    setUrl('');
    load();
  };

  const toggleBookmark = async (r: ResourceItem) => {
    await apiFetch(`/api/resources/${r.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...r, bookmarked: !r.bookmarked }),
    });
    load();
  };

  const categories = ['All', 'Official Portal', 'Textbook', 'Lecture Notes', 'Question Paper', 'Programming', 'Video'];
  const filtered = items.filter((r) => {
    if (catFilter !== 'All' && r.category !== catFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.subject.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Library className="w-5 h-5 text-cyan-400" /> Digital Resource Library
        </h1>
        <p className="text-xs text-slate-400">
          Verified official portals (NPTEL, SWAYAM, Virtual Labs, NDLI) plus your textbooks, papers, and bookmarks
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search textbooks, courses, question papers..."
            className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs"
          />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs">
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <form onSubmit={addResource} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Resource Title" className="md:col-span-4 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs">
          <option>Textbook</option>
          <option>Lecture Notes</option>
          <option>Question Paper</option>
          <option>Programming</option>
          <option>Video</option>
        </select>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="md:col-span-3 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <button type="submit" className="md:col-span-1 bg-indigo-600 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-1 py-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => (
          <div key={r.id} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 ${r.official ? 'bg-emerald-500/20 text-emerald-300' : 'bg-indigo-500/20 text-indigo-300'}`}>
                  {r.official && <ShieldCheck className="w-3 h-3" />} {r.category}
                </span>
                <button onClick={() => toggleBookmark(r)} className="text-slate-400 hover:text-amber-400 cursor-pointer">
                  <Bookmark className={`w-4 h-4 ${r.bookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>
              </div>
              <h3 className="text-sm font-semibold mt-2">{r.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{r.description}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/70 text-[11px]">
              <span className="text-slate-500">{r.subject} • {r.semester}</span>
              <a href={r.url} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline flex items-center gap-1 font-medium">
                Open <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
