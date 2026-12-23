import React, { useEffect, useState } from 'react';
import { Briefcase, Plus, Trash2, ExternalLink, Printer } from 'lucide-react';
import { apiFetch } from '../api';
import { User } from '../types';

interface CareerItem {
  id?: number;
  title: string;
  itemType: 'SKILL' | 'CERTIFICATION' | 'INTERNSHIP' | 'HACKATHON' | 'RESUME';
  organization: string;
  status: string;
  deadline: string;
  officialUrl: string;
  details: string;
}

interface Props {
  user: User;
}

const OFFICIAL_OPPORTUNITIES = [
  { name: 'AICTE National Internship Portal', url: 'https://internship.aicte-india.org/', desc: 'Verified government and industry internships for Indian engineering & degree students.' },
  { name: 'Smart India Hackathon (SIH)', url: 'https://www.sih.gov.in/', desc: 'National hackathon initiative by Ministry of Education & AICTE.' },
  { name: 'Google Summer of Code (GSoC)', url: 'https://summerofcode.withgoogle.com/', desc: 'Global open-source software development mentorship for university students.' },
];

export const CareerHubView: React.FC<Props> = ({ user }) => {
  const [items, setItems] = useState<CareerItem[]>([]);
  const [title, setTitle] = useState('');
  const [itemType, setItemType] = useState<CareerItem['itemType']>('SKILL');
  const [org, setOrg] = useState('');
  const [deadline, setDeadline] = useState('');
  const [url, setUrl] = useState('');

  const load = async () => {
    setItems(await apiFetch<CareerItem[]>('/api/career'));
  };

  useEffect(() => { load(); }, []);

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await apiFetch('/api/career', {
      method: 'POST',
      body: JSON.stringify({
        title, itemType, organization: org, status: 'IN_PROGRESS', deadline, officialUrl: url, details: '',
      }),
    });
    setTitle('');
    setOrg('');
    setUrl('');
    load();
  };

  const remove = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/career/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545] flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-[#0056D2]" /> Career Hub & Portfolio
          </h1>
          <p className="text-xs text-[#64748B]">
            Track technical skills, certifications, internships, hackathons, and generate your academic resume.
          </p>
        </div>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-[#0056D2] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
          <Printer className="w-4 h-4" /> Print Resume Summary
        </button>
      </div>

      <form onSubmit={addItem} className="p-4 rounded-xl bg-white border border-[#DCE3EC] grid grid-cols-1 md:grid-cols-12 gap-3 no-print">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Skill, Certification, or Internship Title" className="md:col-span-3 px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs" />
        <select value={itemType} onChange={(e) => setItemType(e.target.value as any)} className="md:col-span-2 px-2.5 py-2 border border-[#DCE3EC] rounded-lg text-xs">
          <option value="SKILL">Skill</option>
          <option value="CERTIFICATION">Certification</option>
          <option value="INTERNSHIP">Internship</option>
          <option value="HACKATHON">Hackathon</option>
        </select>
        <input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Organization / Platform" className="md:col-span-2 px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs" />
        <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="md:col-span-2 px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs" />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Official URL (optional)" className="md:col-span-2 px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs" />
        <button type="submit" className="md:col-span-1 bg-[#0056D2] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 py-2 cursor-pointer">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Tracked Career Items + Resume Preview */}
        <div className="lg:col-span-8 space-y-5">
          <div className="p-6 rounded-xl bg-white border border-[#DCE3EC] shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#0B2545] border-b border-[#DCE3EC] pb-2">
              {user.name} — Academic Resume Summary
            </h2>
            <p className="text-xs text-[#64748B]">
              {user.degree || 'B.Tech'} in {user.branch} • {user.university} • {user.semester} • {user.email}
            </p>
            <div className="space-y-2 pt-2">
              {items.length === 0 && <p className="text-xs text-[#64748B]">Add skills, certifications, and internships above to populate your career tracker.</p>}
              {items.map((item) => (
                <div key={item.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] flex items-center justify-between gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-[#EAF2FC] text-[#0056D2] text-[10px] font-bold">{item.itemType}</span>
                    <p className="text-xs font-bold text-[#0B2545] mt-1">{item.title}</p>
                    <p className="text-[11px] text-[#64748B]">{item.organization} {item.deadline ? `• Deadline: ${item.deadline}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2 no-print">
                    {item.officialUrl && (
                      <a href={item.officialUrl} target="_blank" rel="noreferrer" className="text-[#0056D2]"><ExternalLink className="w-4 h-4" /></a>
                    )}
                    <button onClick={() => remove(item.id)} className="text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Official Opportunities */}
        <div className="lg:col-span-4 space-y-3 no-print">
          <h2 className="text-sm font-bold text-[#0B2545]">Verified Official Directories</h2>
          {OFFICIAL_OPPORTUNITIES.map((o) => (
            <a
              key={o.name}
              href={o.url}
              target="_blank"
              rel="noreferrer"
              className="block p-4 rounded-xl bg-white border border-[#DCE3EC] hover:border-[#0056D2] transition space-y-1"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#0B2545]">
                <span>{o.name}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#0056D2]" />
              </div>
              <p className="text-[11px] text-[#64748B]">{o.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
