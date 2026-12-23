import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Copy, Plus, Trash2, Sparkles } from 'lucide-react';
import { apiFetch } from '../api';

type Mode = 'explain' | 'debug' | 'summarize' | 'quiz' | 'mindmap';
type Message = { role: 'user' | 'assistant'; text: string; provider?: string; error?: boolean };
const MODES: {id: Mode; label: string}[] = [
  {id:'explain',label:'Explain'}, {id:'debug',label:'Debug'},
  {id:'summarize',label:'Summarize'}, {id:'quiz',label:'Quiz'}, {id:'mindmap',label:'Mind map'}
];

export const AssistantPageView: React.FC = () => {
  const [mode,setMode] = useState<Mode>('explain');
  const [prompt,setPrompt] = useState('');
  const [messages,setMessages] = useState<Message[]>([]);
  const [loading,setLoading] = useState(false);
  const [context,setContext] = useState('');
  const [showContext,setShowContext] = useState(false);
  const [copyIndex,setCopyIndex] = useState<number|null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth',block:'nearest'});},[messages,loading]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const question=prompt.trim(); if(!question || loading)return;
    setMessages(prev=>[...prev,{role:'user',text:question}]);setPrompt('');setLoading(true);
    try {
      const res=await apiFetch('/api/ai/assist',{method:'POST',body:JSON.stringify({mode,prompt:question,context})});
      setMessages(prev=>[...prev,{role:'assistant',text:String(res.reply||'No response was returned.'),provider:res.providerMode}]);
    } catch(err:unknown) {
      setMessages(prev=>[...prev,{role:'assistant',text:err instanceof Error?err.message:'Unable to reach the AI service.',error:true}]);
    } finally {setLoading(false)}
  };
  return <div className="nx-chat" aria-label="Nexora AI conversation">
    <header className="nx-chat-header">
      <div className="nx-chat-brand"><span className="nx-chat-mark"><Bot size={21}/></span><div><h1>Nexora AI</h1><p>Optional academic assistant · Responses may contain errors</p></div></div>
      <button type="button" className="nx-chat-new" onClick={()=>{setMessages([]);setPrompt('');}} title="Start a new chat"><Plus size={17}/> New chat</button>
    </header>
    <div className="nx-chat-modes" aria-label="Assistant modes">{MODES.map(m=><button key={m.id} type="button" aria-pressed={mode===m.id} onClick={()=>setMode(m.id)}>{m.label}</button>)}</div>
    <div className="nx-chat-thread" aria-live="polite">
      {messages.length===0&&<div className="nx-chat-welcome"><div className="nx-chat-orb" aria-hidden="true"><Sparkles size={31}/></div><h2>What would you like to learn?</h2><p>Ask about your subjects, code, notes or exam preparation.</p><div className="nx-chat-suggestions">{['Explain binary search with an example','Help me understand Java threads','Quiz me on logic gates'].map(q=><button key={q} type="button" onClick={()=>setPrompt(q)}>{q}</button>)}</div></div>}
      {messages.map((m,i)=><div key={i} className={`nx-chat-message ${m.role==='user'?'from-user':'from-ai'} ${m.error?'has-error':''}`}><div className="nx-chat-role">{m.role==='user'?'You':'Nexora AI'}{m.provider&&<span> · {m.provider}</span>}</div><div className="nx-chat-text">{m.text}</div>{m.role==='assistant'&&!m.error&&<button className="nx-chat-copy" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(m.text);setCopyIndex(i);}catch{setCopyIndex(null);}}}><Copy size={13}/>{copyIndex===i?'Copied':'Copy'}</button>}</div>)}
      {loading&&<div className="nx-chat-message from-ai"><div className="nx-chat-role">Nexora AI</div><div className="nx-chat-thinking" role="status" aria-label="Waiting for AI response"><i/><i/><i/><span>Thinking…</span></div></div>}
      <div ref={bottomRef}/>
    </div>
    <form className="nx-chat-compose" onSubmit={submit}>
      {showContext&&<textarea value={context} onChange={e=>setContext(e.target.value)} rows={2} placeholder="Optional study context or code snippet" aria-label="Additional context"/>}
      <div className="nx-chat-input-row"><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.currentTarget.form?.requestSubmit();}}} rows={2} placeholder="Message Nexora AI…" aria-label="Your question"/><button type="submit" disabled={loading||!prompt.trim()} aria-label="Send message"><Send size={19}/></button></div>
      <div className="nx-chat-compose-footer"><button type="button" onClick={()=>setShowContext(v=>!v)} aria-expanded={showContext}>{showContext?'Hide':'Add'} context</button><span>Enter to send · Shift+Enter for new line</span></div>
    </form>
  </div>;
};
