import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, BookOpen, Code2, Calendar, GitFork, Cpu, Library,
  Users, Briefcase, Bot, Search, ArrowRight, ChevronDown, Mail, ShieldCheck, Zap, BarChart3, Star
} from 'lucide-react';

interface Props {
  isAuthenticated: boolean;
}

const MAIN_OPTIONS = [
  { title: 'Study Hub', desc: 'Subjects, syllabus, notebooks & revision', icon: BookOpen, path: '/study' },
  { title: 'Code Hub', desc: 'Compiler, coding notebooks & SQL playground', icon: Code2, path: '/compiler' },
  { title: 'Planner', desc: 'Daily tasks, calendar & study schedules', icon: Calendar, path: '/planner' },
  { title: 'Academics', desc: 'GPA, attendance, marks & timetable', icon: GraduationCap, path: '/academics' },
  { title: 'Mind Maps', desc: 'Concept maps, flowcharts & diagrams', icon: GitFork, path: '/mindmaps' },
  { title: 'Engineering Tools', desc: 'DSA, digital logic, math & PDF tools', icon: Cpu, path: '/engineering-tools' },
  { title: 'Resources', desc: 'Textbooks, NPTEL, SWAYAM & NDLI', icon: Library, path: '/resources' },
  { title: 'Collaboration', desc: 'Team projects, Kanban & shared notes', icon: Users, path: '/collaboration' },
  { title: 'Career Hub', desc: 'Resume, skills, internships & hackathons', icon: Briefcase, path: '/career' },
  { title: 'AI Assistant', desc: 'Optional study & debugging support', icon: Bot, path: '/assistant' },
];

const FAQS = [
  {
    q: 'Does Nexora Campus require AI to work?',
    a: 'No. Every core feature—notes, task planner, code compiler, SQL playground, mind maps, calculators, and academic tracking—works completely independently without AI.',
  },
  {
    q: 'Which programming languages are supported in Code Hub?',
    a: 'Code Hub supports C, C++, Java, Python, HTML, CSS, JavaScript (with live preview), and SQL through the configured execution service; server-side execution requires a secure deployment.',
  },
  {
    q: 'Can I customize my university grading and attendance rules?',
    a: 'Yes. In Academics and Settings, you can configure your institution’s minimum attendance percentage and grading scale.',
  },
  {
    q: 'Is my academic data private?',
    a: 'Yes. Your notes, code projects, and academic records are tied to your authenticated account, and you can export or delete your data anytime.',
  },
];

export const LandingView: React.FC<Props> = ({ isAuthenticated }) => {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleFeatureClick = (path: string) => {
    if (isAuthenticated) {
      navigate(path);
    } else {
      navigate(`/signin?redirect=${encodeURIComponent(path)}`);
    }
  };

  const filteredOptions = searchQuery.trim()
    ? MAIN_OPTIONS.filter(
        (o) =>
          o.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          o.desc.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="theme-dark university-landing nx-landing min-h-screen bg-white text-[#172033]">
      {/* Clean White University Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#DCE3EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-[#0056D2] flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="text-base font-bold tracking-tight text-[#0B2545] block leading-none">Nexora Campus</span>
              <span className="text-[10px] text-[#64748B]">Student Academic Workspace</span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
            <a href="#top" className="text-[#0056D2] font-semibold border-b-2 border-[#0056D2] py-5">Home</a>
            <a href="#features" className="hover:text-[#0056D2] transition">Features</a>
            <a href="#resources" className="hover:text-[#0056D2] transition">Resources</a>
            <a href="#students" className="hover:text-[#0056D2] transition">For Students</a>
            <a href="#about" className="hover:text-[#0056D2] transition">About</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search Nexora Campus"
                className="p-2 rounded-lg border border-[#DCE3EC] text-[#64748B] hover:text-[#0056D2] hover:bg-[#EAF2FC] transition cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-12 w-72 bg-white border border-[#DCE3EC] rounded-lg shadow-lg p-2 z-50">
                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search workspaces & tools..."
                    className="w-full px-3 py-2 text-xs border border-[#DCE3EC] rounded-md focus:outline-none focus:border-[#0056D2]"
                  />
                  {filteredOptions.length > 0 && (
                    <div className="mt-1.5 max-h-48 overflow-y-auto divide-y divide-[#DCE3EC]/60">
                      {filteredOptions.map((o) => (
                        <button
                          key={o.path}
                          onClick={() => handleFeatureClick(o.path)}
                          className="w-full text-left px-2.5 py-2 text-xs hover:bg-[#EAF2FC] flex items-center gap-2 cursor-pointer"
                        >
                          <o.icon className="w-3.5 h-3.5 text-[#0056D2]" />
                          <span className="font-medium text-[#172033]">{o.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 rounded-lg bg-[#0056D2] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition cursor-pointer"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/signin')}
                  className="px-4 py-2 rounded-lg border border-[#DCE3EC] text-[#172033] hover:bg-[#EAF2FC] text-sm font-semibold transition cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="px-4 py-2 rounded-lg bg-[#0056D2] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Full-Width Hero Section with Realistic Campus Photograph & Navy Overlay */}
      <section id="top" className="campus-hero relative bg-[#0B2545] text-white overflow-hidden">
        <img
          src="/images/sapphire-hero.webp"
          alt="University student working on a laptop at a campus desk"
          className="campus-hero-photo"
        />
        <div className="absolute inset-0 hero-shade" />

        <div className="campus-hero-content relative mx-auto px-5 sm:px-8">
          <div className="campus-hero-copy space-y-4">
            <span className="inline-block px-3 py-1 rounded-md bg-[#1D4ED8]/40 border border-white/20 text-xs font-semibold tracking-wide uppercase text-[#EAF2FC]">
              One Workspace. Every Student Need.
            </span>

            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              Study, Code, Plan and Achieve.
            </h1>

            <p className="text-base sm:text-lg text-white leading-relaxed">
              A complete academic workspace for students to learn, practise, organise and grow.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => navigate(isAuthenticated ? '/dashboard' : '/register')}
                className="px-6 py-3 rounded-lg bg-white hover:bg-[#EAF2FC] text-[#0B2545] text-sm font-semibold flex items-center gap-2 transition cursor-pointer shadow-sm"
              >
                Get Started
              </button>
              <a
                href="#features"
                className="px-6 py-3 rounded-lg border border-white/40 hover:bg-white/10 text-white text-sm font-semibold transition"
              >
                Explore Features
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="landing-wide mx-auto px-4 sm:px-6 py-4 relative z-10">
        <div className="feature-directory grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {MAIN_OPTIONS.map((item) => (
            <button key={item.path} onClick={() => handleFeatureClick(item.path)} className="feature-link group">
              <item.icon className="feature-icon text-[#0056D2] shrink-0" />
              <div className="min-w-0 text-left">
                <h2 className="text-sm font-bold text-[#0B2545]">{item.title}</h2>
                <p className="text-xs text-[#475569] leading-snug mt-1">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
      <section id="about" className="landing-wide mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 about-campus grid sm:grid-cols-2 overflow-hidden rounded-xl bg-[#F8FAFC]">
          <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold text-[#0B2545]">About <span className="text-[#0056D2]">Nexora Campus</span></h2>
            <div className="w-12 h-1 bg-[#0056D2]" />
            <p className="text-sm leading-relaxed">Nexora Campus is an all-in-one academic workspace designed for students to study, code, plan, create and achieve their academic and career goals in one place.</p>
            <a href="#students" className="inline-flex items-center gap-2 rounded-md bg-[#0056D2] px-4 py-2 text-sm font-semibold text-white">Learn More <ArrowRight className="w-4 h-4" /></a>
          </div>
          <img src="/images/campus-about-v2.webp" alt="Nexora Campus on a laptop with textbooks" className="w-full h-full object-cover" loading="lazy" />
        </div>
        <div className="lg:col-span-2 rounded-xl bg-[#EFF5FC] p-6">
          <h2 className="text-xl font-bold text-[#0B2545] mb-5">Why Choose <span className="text-[#0056D2]">Nexora Campus?</span></h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {icon: Zap, title: 'All-in-One Platform', desc: 'Study, code, plan & manage'},
              {icon: BarChart3, title: 'Track Progress', desc: 'Monitor academics & goals'},
              {icon: ShieldCheck, title: 'Student Focused', desc: 'Built for university life'},
              {icon: Star, title: 'Free Resources', desc: 'Explore learning materials'},
            ].map(({icon: Icon, title, desc}) => <div key={title} className="flex items-start gap-3"><Icon className="w-8 h-8 text-[#0056D2] shrink-0"/><div><h3 className="text-sm font-bold">{title}</h3><p className="text-xs mt-1 text-[#475569]">{desc}</p></div></div>)}
          </div>
        </div>
      </section>

      {/* How Nexora Campus Works */}
      <section id="students" className="bg-white border-y border-[#DCE3EC] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0056D2]">How Nexora Campus Works</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B2545]">Connected Learning From Day One to Exams</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Organize Subjects', desc: 'Set up your semester subjects, syllabus units, timetable, and institution attendance rules.' },
              { step: '02', title: 'Study & Practise', desc: 'Write structured notes, build mind maps, run C/C++/Java/Python/SQL code, and use engineering simulators.' },
              { step: '03', title: 'Plan & Prepare', desc: 'Track assignments on Kanban boards, schedule revision automatically, and take mock quizzes.' },
              { step: '04', title: 'Collaborate & Grow', desc: 'Build lab records, manage team projects, and track internships and career milestones.' },
            ].map((s) => (
              <div key={s.step} className="p-6 rounded-xl bg-[#F8FAFC] border border-[#DCE3EC] space-y-3">
                <span className="inline-block px-2.5 py-1 rounded bg-[#0B2545] text-white text-xs font-bold">{s.step}</span>
                <h3 className="text-base font-bold text-[#0B2545]">{s.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Educational Resources */}
      <section id="resources" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0056D2]">Verified Academic Portals</span>
            <h2 className="text-2xl font-bold text-[#0B2545] mt-1">Direct Access to Official Educational Platforms</h2>
          </div>
          <button
            onClick={() => handleFeatureClick('/resources')}
            className="text-sm font-semibold text-[#0056D2] hover:underline flex items-center gap-1 cursor-pointer"
          >
            Open Resource Hub <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'NPTEL', desc: 'IIT & IISc online engineering courses and certifications.', url: 'https://nptel.ac.in/' },
            { name: 'SWAYAM', desc: 'Government of India MOOCs from school to postgraduate level.', url: 'https://swayam.gov.in/' },
            { name: 'Virtual Labs', desc: 'Interactive remote science and engineering lab simulations.', url: 'https://www.vlab.co.in/' },
            { name: 'National Digital Library of India', desc: 'Centralized repository of textbooks, papers, and theses.', url: 'https://ndl.iitkgp.ac.in/' },
            { name: 'AICTE India', desc: 'Official technical education initiatives and internship portals.', url: 'https://www.aicte-india.org/' },
            { name: 'Skill India Digital', desc: 'Verified technical courses and skill certification programs.', url: 'https://www.skillindiadigital.gov.in/' },
          ].map((p) => (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-xl bg-white border border-[#DCE3EC] hover:border-[#0056D2] transition flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0056D2]">
                  <ShieldCheck className="w-4 h-4" /> Verified Official Portal
                </div>
                <h3 className="text-sm font-bold text-[#0B2545] mt-2">{p.name}</h3>
                <p className="text-xs text-[#64748B] mt-1">{p.desc}</p>
              </div>
              <span className="text-xs font-semibold text-[#0056D2]">Visit Official Site →</span>
            </a>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white border-t border-[#DCE3EC] py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[#0B2545]">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div key={idx} className="border border-[#DCE3EC] rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between text-sm font-semibold text-[#0B2545] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#64748B] transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs text-[#64748B] leading-relaxed border-t border-[#DCE3EC]/60 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer className="bg-[#0B2545] text-slate-300 py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <GraduationCap className="w-5 h-5 text-[#EAF2FC]" /> Nexora Campus
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              One Workspace. Every Student Need. Study. Code. Plan. Create. Achieve.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Workspaces</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => handleFeatureClick('/study')} className="hover:text-white cursor-pointer">Study Hub</button></li>
              <li><button onClick={() => handleFeatureClick('/compiler')} className="hover:text-white cursor-pointer">Code Hub</button></li>
              <li><button onClick={() => handleFeatureClick('/academics')} className="hover:text-white cursor-pointer">Academic Hub</button></li>
              <li><button onClick={() => handleFeatureClick('/engineering-tools')} className="hover:text-white cursor-pointer">Engineering Tools</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Support</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> support@edusphere.edu</li>
              <li><a href="#about" className="hover:text-white">About Nexora Campus</a></li>
              <li><a href="#resources" className="hover:text-white">Official Portals</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Legal</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="text-slate-300">Privacy Policy — Student Data First</span></li>
              <li><span className="text-slate-300">Terms of Service — Academic Use</span></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-wrap justify-between items-center text-xs text-slate-400">
          <span>© 2026 Nexora Campus. All rights reserved.</span>
          <span>Study. Code. Plan. Create. Achieve.</span>
        </div>
      </footer>
    </div>
  );
};
