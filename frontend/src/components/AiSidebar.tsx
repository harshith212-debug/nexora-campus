import React, { useState } from 'react';
import { Sparkles, X, Send, Copy, Check } from 'lucide-react';
import { apiFetch } from '../api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const AiSidebar: React.FC<Props> = ({ open, onClose }) => {
  const [mode, setMode] = useState<'explain' | 'debug' | 'summarize' | 'quiz' | 'mindmap'>('explain');
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [reply, setReply] = useState('');
  const [providerMode, setProviderMode] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({ mode, prompt, context }),
      });
      setReply(res.reply);
      setProviderMode(res.providerMode);
    } catch (err: any) {
      setReply('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyReply = () => {
    navigator.clipboard.writeText(reply);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <aside className="w-80 lg:w-96 border-l border-slate-800 bg-slate-900/95 flex flex-col h-full shrink-0 no-print">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-sm font-semibold">Optional AI Assistant</span>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <p className="text-[11px] text-slate-400">
          AI-generated outputs are clearly labeled and editable. Core EduSphere features work without AI.
        </p>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'explain', label: 'Explain Concept' },
            { id: 'debug', label: 'Debug Code' },
            { id: 'summarize', label: 'Summarize Notes' },
            { id: 'quiz', label: 'Practice Qs' },
            { id: 'mindmap', label: 'Mind Map Ideas' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id as any)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                mode === m.id ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-2.5">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="Ask a question, paste an error, or enter a topic..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none focus:border-purple-500"
          />
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={2}
            placeholder="Optional context (code snippet or note excerpt)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" /> {loading ? 'Thinking...' : 'Generate Draft'}
          </button>
        </form>

        {reply && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-semibold">
                AI-Generated (Editable) • {providerMode}
              </span>
              <button onClick={copyReply} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={10}
              className="w-full bg-slate-950 border border-purple-500/30 rounded-xl p-3 text-xs font-mono leading-relaxed"
            />
          </div>
        )}
      </div>
    </aside>
  );
};
