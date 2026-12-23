import React, { useEffect, useState } from 'react';
import { GraduationCap, Layers, Code2, Users, CheckCircle2 } from 'lucide-react';

const MESSAGES = [
  'Preparing your workspace...',
  'Loading study resources...',
  'Initializing coding tools...',
  'Opening your notes...',
  'Getting your planner ready...',
];

interface Props {
  message?: string;
}

export const LoadingScreen: React.FC<Props> = ({ message }) => {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (message) return;
    const timer = setInterval(() => {
      setMsgIdx((i) => (i + 1) % MESSAGES.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [message]);

  return (
    <div className="theme-dark sapphire-loading min-h-screen bg-white relative overflow-hidden flex flex-col items-center justify-center p-6 text-[#172033]">
      {/* Subtle Navy Corner Curves */}
      <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[#0B2545]/10 pointer-events-none" />
      <div className="absolute -top-16 -left-16 w-44 h-44 rounded-full bg-[#0B2545] pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-[#0B2545]/10 pointer-events-none" />
      <div className="absolute -bottom-16 -right-16 w-44 h-44 rounded-full bg-[#0B2545] pointer-events-none" />

      {/* Top Centered Logo */}
      <div className="flex items-center gap-3 mb-8 relative z-10">
        <div className="w-10 h-10 rounded-lg bg-[#0B2545] flex items-center justify-center text-white">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div>
          <span aria-live="polite" className="text-xl font-bold tracking-tight text-[#0B2545] block leading-none">Nexora Campus</span>
          <span className="text-[11px] text-[#64748B]">Student Academic Workspace</span>
        </div>
      </div>

      <img src="/images/sapphire-student.webp" alt="Student working on a laptop beside textbooks" className="w-full max-w-2xl object-contain mb-6 relative z-10" />

      <h1 aria-live="polite" className="text-xl font-bold text-[#0B2545] mb-1 relative z-10">
        {message || MESSAGES[msgIdx]}
      </h1>
      <p className="text-xs text-[#64748B] mb-5 relative z-10">
        Setting up your tools, notes, and academic resources.
      </p>

      {/* Blue Progress Bar */}
      <div role="progressbar" aria-label="Loading workspace" className="w-full max-w-md h-2 bg-[#EAF2FC] rounded-full overflow-hidden mb-6 border border-[#DCE3EC] relative z-10">
        <div className="h-full w-2/5 bg-[#0056D2] rounded-full animate-progress-bar" />
      </div>

      {/* 3 Status Steps */}
      <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#172033] relative z-10">
        <span className="flex items-center gap-1.5 font-medium">
          <Layers className="w-3.5 h-3.5 text-[#0B2545]" /> Loading Resources
        </span>
        <span className="flex items-center gap-1.5 font-medium">
          <Code2 className="w-3.5 h-3.5 text-[#0B2545]" /> Initializing Tools
        </span>
        <span className="flex items-center gap-1.5 font-medium">
          <Users className="w-3.5 h-3.5 text-[#0B2545]" /> Setting up Workspace
        </span>
      </div>
    </div>
  );
};
