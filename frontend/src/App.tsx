import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap, Search, Sun, Moon, LogOut, ChevronDown, Wifi, WifiOff, Bot, LayoutDashboard, BookOpen, Code2, NotebookPen, CalendarDays, GitFork, Cpu, Library, Briefcase, Users, FileText, ClipboardCheck, Timer, Settings
} from 'lucide-react';
import { apiFetch, getToken, setToken } from './api';
import { User } from './types';
import { LoadingScreen } from './components/LoadingScreen';
import { LandingView } from './components/LandingView';
import { AuthPages } from './components/AuthPages';
import { DashboardView } from './components/DashboardView';
import { StudyHubView } from './components/StudyHubView';
import { NotesView } from './components/NotesView';
import { PlannerHubView } from './components/PlannerHubView';
import { CodeIdeView } from './components/CodeIdeView';
import { MindMapView } from './components/MindMapView';
import { AcademicsView } from './components/AcademicsView';
import { ToolsView } from './components/ToolsView';
import { ExamPrepView } from './components/ExamPrepView';
import { DocumentsView } from './components/DocumentsView';
import { ResourcesView } from './components/ResourcesView';
import { CareerHubView } from './components/CareerHubView';
import { FocusView } from './components/FocusView';
import { ProjectsView } from './components/ProjectsView';
import { AssistantPageView } from './components/AssistantPageView';
import { SettingsView } from './components/SettingsView';
import { ExtraWorkspace } from './components/ExtraWorkspace';
import { AiSidebar } from './components/AiSidebar';

const PRIMARY_NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/study', label: 'Study Hub', icon: BookOpen },
  { path: '/compiler', label: 'Code Hub', icon: Code2 },
  { path: '/notes', label: 'Notes', icon: NotebookPen },
  { path: '/planner', label: 'Planner', icon: CalendarDays },
  { path: '/academics', label: 'Academics', icon: GraduationCap },
  { path: '/mindmaps', label: 'Mind Maps', icon: GitFork },
  { path: '/engineering-tools', label: 'Tools', icon: Cpu },
];

const MORE_NAV = [
  { path: '/advanced', label: 'Advanced Workspace', icon: Cpu },
  { path: '/exam-preparation', label: 'Exam Preparation', icon: ClipboardCheck },
  { path: '/documents', label: 'Lab Records & Docs', icon: FileText },
  { path: '/resources', label: 'Resource Library', icon: Library },
  { path: '/career', label: 'Career Hub', icon: Briefcase },
  { path: '/projects', label: 'Projects', icon: Users },
  { path: '/collaboration', label: 'Collaboration', icon: Users },
  { path: '/focus', label: 'Focus Workspace', icon: Timer },
  { path: '/assistant', label: 'AI Assistant (Optional)', icon: Bot },
  { path: '/settings', label: 'Settings & Profile', icon: Settings },
];

const ALL_SEARCH_TARGETS = [...PRIMARY_NAV, ...MORE_NAV];

const WorkspaceLayout: React.FC<{
  user: User;
  dark: boolean;
  setDark: (d: boolean) => void;
  onLogout: () => void;
  children: React.ReactNode;
}> = ({ user, dark, setDark, onLogout, children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [online, setOnline] = useState(navigator.onLine);
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const searchResults = query.trim()
    ? ALL_SEARCH_TARGETS.filter((t) => t.label.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <div className={`nx-app min-h-screen flex flex-col ${dark ? 'theme-dark bg-[#0B1426] text-slate-100' : 'theme-light bg-[#F8FAFC] text-[#172033]'}`}>
      {/* Horizontal University Header */}
      <header className={`sticky top-0 z-40 border-b ${dark ? 'bg-[#0B2545] border-slate-800' : 'bg-white border-[#DCE3EC]'} no-print`}>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2.5 cursor-pointer shrink-0">
              <div className="w-8 h-8 rounded-lg bg-[#0056D2] flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className={`font-bold text-base tracking-tight ${dark ? 'text-white' : 'text-[#0B2545]'}`}>Nexora Campus</span>
            </button>


          </div>

          <div className="flex items-center gap-2.5">
            {/* Global Search */}
            <div className="relative hidden sm:block w-56 lg:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search workspace (Ctrl+K)..."
                className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:border-[#0056D2] ${
                  dark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-[#F8FAFC] border-[#DCE3EC] text-[#172033]'
                }`}
              />
              {searchResults.length > 0 && (
                <div className={`absolute left-0 right-0 top-10 rounded-xl border shadow-lg p-1.5 z-50 ${dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-[#DCE3EC]'}`}>
                  {searchResults.map((r) => (
                    <button
                      key={r.path}
                      onClick={() => { navigate(r.path); setQuery(''); }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#EAF2FC] hover:text-[#0056D2] cursor-pointer"
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span
              className={`hidden md:flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium ${
                online ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}
              title={online ? 'Network available' : 'Offline Mode (Local data available; compiler & AI require internet)'}
            >
              {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {online ? 'Online' : 'Offline'}
            </span>

            {user.aiEnabled && (
              <button
                onClick={() => setAiOpen(!aiOpen)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  aiOpen ? 'bg-[#0056D2] text-white border-[#0056D2]' : 'border-[#DCE3EC] text-[#0056D2] hover:bg-[#EAF2FC]'
                }`}
              >
                <Bot className="w-3.5 h-3.5" /> AI
              </button>
            )}

            <button
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg border border-[#DCE3EC] hover:bg-[#EAF2FC] cursor-pointer"
              title="Toggle Light / Dark Mode"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[#64748B]" />}
            </button>

            <button
              onClick={() => navigate('/settings')}
              className="px-3 py-1.5 rounded-lg bg-[#EAF2FC] text-[#0B2545] text-xs font-bold cursor-pointer"
            >
              {user.name.split(' ')[0]}
            </button>

            <button onClick={onLogout} className="p-2 rounded-lg border border-[#DCE3EC] text-rose-600 hover:bg-rose-50 cursor-pointer" title="Sign Out">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav aria-label="Student workspaces" className="workspace-nav max-w-[1440px] mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {ALL_SEARCH_TARGETS.map((item) => (
            <button key={item.path} onClick={() => navigate(item.path)} aria-current={location.pathname === item.path ? 'page' : undefined} className={`workspace-nav-item shrink-0 flex flex-col items-center gap-1 px-3 py-3 text-xs font-medium ${location.pathname === item.path ? 'active' : ''}`}>
              <item.icon className="w-5 h-5" />{item.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="flex-1 flex min-h-0">
        <main className="nx-content flex-1 p-4 pb-24 md:p-6 md:pb-6 overflow-y-auto">{children}</main>
        {user.aiEnabled && <AiSidebar open={aiOpen} onClose={() => setAiOpen(false)} />}
      </div>
      <nav className="nx-mobile-dock" aria-label="Mobile navigation">
        {[
          { path: '/dashboard', label: 'Home', icon: LayoutDashboard },
          { path: '/study', label: 'Study', icon: BookOpen },
          { path: '/compiler', label: 'Code', icon: Code2 },
          { path: '/assistant', label: 'AI', icon: Bot },
          { path: '/settings', label: 'Profile', icon: Settings },
        ].filter(item => item.path !== '/assistant' || user.aiEnabled).map(item => (
          <button key={item.path} type="button" aria-current={location.pathname === item.path ? 'page' : undefined}
            onClick={() => navigate(item.path)} className={location.pathname === item.path ? 'active' : ''}>
            <item.icon size={19} aria-hidden="true"/><span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [booting, setBooting] = useState(true);
  const [dark, setDark] = useState(() => localStorage.getItem('nx-theme') !== 'light');
  useEffect(() => { localStorage.setItem('nx-theme', dark ? 'dark' : 'light'); document.documentElement.dataset.nxTheme = dark ? 'dark' : 'light'; }, [dark]);
  useEffect(() => { const sync = () => setDark(localStorage.getItem('nx-theme') !== 'light'); window.addEventListener('nx-theme-change', sync); return () => window.removeEventListener('nx-theme-change', sync); }, []);
  useEffect(() => { const apply = () => { document.documentElement.dataset.nxMotion = localStorage.getItem('nx-motion') || 'balanced'; document.documentElement.dataset.nxFont = localStorage.getItem('nx-font') || 'medium'; }; apply(); window.addEventListener('nx-preferences-change', apply); return () => window.removeEventListener('nx-preferences-change', apply); }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setBooting(false);
      return;
    }
    apiFetch<User>('/api/auth/me')
      .then((u) => {
        setUser(u);
        setDark(localStorage.getItem('nx-theme') !== 'light');
      })
      .catch(() => setToken(null))
      .finally(() => setBooting(false));
  }, []);

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  if (booting) {
    return <LoadingScreen />;
  }

  const protectedWrap = (node: React.ReactNode) =>
    user ? (
      <WorkspaceLayout user={user} dark={dark} setDark={setDark} onLogout={logout}>
        {node}
      </WorkspaceLayout>
    ) : (
      <Navigate to="/signin" replace />
    );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingView isAuthenticated={Boolean(user)} />} />
        <Route path="/signin" element={<AuthPages mode="signin" onSuccess={(u) => { setUser(u); setDark(localStorage.getItem('nx-theme') !== 'light'); }} />} />
        <Route path="/register" element={<AuthPages mode="register" onSuccess={(u) => { setUser(u); setDark(localStorage.getItem('nx-theme') !== 'light'); }} />} />

        <Route path="/advanced" element={protectedWrap(user && <ExtraWorkspace userId={user.id} />)} />
        <Route path="/dashboard" element={protectedWrap(user && <DashboardView user={user} onUserUpdate={setUser} />)} />
        <Route path="/study" element={protectedWrap(<StudyHubView />)} />
        <Route path="/compiler" element={protectedWrap(<CodeIdeView />)} />
        <Route path="/notes" element={protectedWrap(user && <NotesView user={user} />)} />
        <Route path="/mindmaps" element={protectedWrap(user && <MindMapView user={user} />)} />
        <Route path="/planner" element={protectedWrap(<PlannerHubView />)} />
        <Route path="/academics" element={protectedWrap(user && <AcademicsView user={user} />)} />
        <Route path="/engineering-tools" element={protectedWrap(<ToolsView />)} />
        <Route path="/exam-preparation" element={protectedWrap(<ExamPrepView />)} />
        <Route path="/documents" element={protectedWrap(<DocumentsView />)} />
        <Route path="/resources" element={protectedWrap(<ResourcesView />)} />
        <Route path="/career" element={protectedWrap(user && <CareerHubView user={user} />)} />
        <Route path="/projects" element={protectedWrap(<ProjectsView />)} />
        <Route path="/collaboration" element={protectedWrap(<ProjectsView />)} />
        <Route path="/focus" element={protectedWrap(user && <FocusView user={user} />)} />
        <Route path="/assistant" element={protectedWrap(<AssistantPageView />)} />
        <Route path="/profile" element={protectedWrap(user && <SettingsView user={user} onUserUpdate={setUser} onLogout={logout} />)} />
        <Route path="/settings" element={protectedWrap(user && <SettingsView user={user} onUserUpdate={setUser} onLogout={logout} />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
