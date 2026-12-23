import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../api';
import { FlashcardDeck, Quiz } from '../../types';

/* 10. Digital Whiteboard */
export const DigitalWhiteboard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState('#22d3ee');
  const [size, setSize] = useState(3);

  const start = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setDrawing(true);
  };

  const move = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const clear = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const download = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = 'whiteboard.png';
    a.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {['#22d3ee', '#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#ffffff'].map((c) => (
          <button key={c} onClick={() => setColor(c)} className={`w-6 h-6 rounded-full cursor-pointer ${color === c ? 'ring-2 ring-white' : ''}`} style={{ backgroundColor: c }} />
        ))}
        <input type="range" min="1" max="12" value={size} onChange={(e) => setSize(Number(e.target.value))} />
        <button onClick={clear} className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs cursor-pointer">Clear</button>
        <button onClick={download} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs cursor-pointer">Download PNG</button>
      </div>
      <canvas
        ref={canvasRef}
        width={820}
        height={380}
        onMouseDown={start}
        onMouseMove={move}
        onMouseUp={() => setDrawing(false)}
        onMouseLeave={() => setDrawing(false)}
        className="w-full bg-slate-950 border border-slate-800 rounded-2xl cursor-crosshair"
      />
    </div>
  );
};

/* 11. Flashcard Creator & Study Mode */
export const FlashcardsTool: React.FC = () => {
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [active, setActive] = useState<FlashcardDeck | null>(null);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');

  const load = async () => {
    const list = await apiFetch<FlashcardDeck[]>('/api/flashcards');
    setDecks(list);
    if (list.length && !active) setActive(list[0]);
  };
  useEffect(() => { load(); }, []);

  const createDeck = async () => {
    const d = await apiFetch<FlashcardDeck>('/api/flashcards', {
      method: 'POST',
      body: JSON.stringify({ title: 'New Flashcard Deck', subject: 'General', cardsJson: '[]' }),
    });
    setDecks([d, ...decks]);
    setActive(d);
    setCardIdx(0);
  };

  const addCard = async () => {
    if (!active || !front.trim() || !back.trim()) return;
    const cards = JSON.parse(active.cardsJson || '[]');
    cards.push({ front: front.trim(), back: back.trim() });
    const updated = await apiFetch<FlashcardDeck>(`/api/flashcards/${active.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...active, cardsJson: JSON.stringify(cards) }),
    });
    setDecks((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setActive(updated);
    setFront('');
    setBack('');
  };

  const cards: { front: string; back: string }[] = active ? JSON.parse(active.cardsJson || '[]') : [];
  const current = cards[cardIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <select
          value={active?.id ?? ''}
          onChange={(e) => {
            const f = decks.find((d) => d.id === Number(e.target.value));
            if (f) { setActive(f); setCardIdx(0); setFlipped(false); }
          }}
          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs"
        >
          {decks.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
        <button onClick={createDeck} className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs cursor-pointer">+ New Deck</button>
      </div>

      {current ? (
        <div className="space-y-3">
          <div
            onClick={() => setFlipped(!flipped)}
            className="p-8 rounded-2xl bg-slate-950 border border-indigo-500/40 text-center cursor-pointer min-h-[150px] flex flex-col items-center justify-center"
          >
            <span className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">{flipped ? 'Answer' : 'Question (Click to flip)'}</span>
            <p className="text-base font-medium">{flipped ? current.back : current.front}</p>
          </div>
          <div className="flex justify-between items-center text-xs">
            <button onClick={() => { setCardIdx(Math.max(0, cardIdx - 1)); setFlipped(false); }} className="px-3 py-1.5 rounded-xl bg-slate-800 cursor-pointer">Prev</button>
            <span className="text-slate-400">Card {cardIdx + 1} of {cards.length}</span>
            <button onClick={() => { setCardIdx((cardIdx + 1) % cards.length); setFlipped(false); }} className="px-3 py-1.5 rounded-xl bg-slate-800 cursor-pointer">Next</button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-500">No cards in this deck yet. Add one below.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-slate-800">
        <input value={front} onChange={(e) => setFront(e.target.value)} placeholder="Front (Question)" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input value={back} onChange={(e) => setBack(e.target.value)} placeholder="Back (Answer)" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <button onClick={addCard} className="bg-emerald-600 text-white rounded-xl text-xs font-medium py-2 cursor-pointer">Add Flashcard</button>
      </div>
    </div>
  );
};

/* 12. Quiz Builder & Runner */
export const QuizBuilderTool: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [active, setActive] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submittedScore, setSubmittedScore] = useState<number | null>(null);
  const [qText, setQText] = useState('');
  const [opts, setOpts] = useState('Option A, Option B, Option C, Option D');
  const [ansIdx, setAnsIdx] = useState(0);

  const load = async () => {
    const list = await apiFetch<Quiz[]>('/api/quizzes');
    setQuizzes(list);
    if (list.length && !active) setActive(list[0]);
  };
  useEffect(() => { load(); }, []);

  const createQuiz = async () => {
    const q = await apiFetch<Quiz>('/api/quizzes', {
      method: 'POST',
      body: JSON.stringify({ title: 'Practice Quiz', subject: 'General', questionsJson: '[]', bestScore: 0, attempts: 0 }),
    });
    setQuizzes([q, ...quizzes]);
    setActive(q);
  };

  const addQuestion = async () => {
    if (!active || !qText.trim()) return;
    const qs = JSON.parse(active.questionsJson || '[]');
    qs.push({ question: qText.trim(), options: opts.split(',').map((s) => s.trim()), answerIndex: ansIdx });
    const updated = await apiFetch<Quiz>(`/api/quizzes/${active.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...active, questionsJson: JSON.stringify(qs) }),
    });
    setQuizzes((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    setActive(updated);
    setQText('');
  };

  const submitQuiz = async () => {
    if (!active) return;
    const qs: any[] = JSON.parse(active.questionsJson || '[]');
    let score = 0;
    qs.forEach((q, idx) => {
      if (answers[idx] === q.answerIndex) score++;
    });
    setSubmittedScore(score);
    const updated = await apiFetch<Quiz>(`/api/quizzes/${active.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        ...active,
        bestScore: Math.max(active.bestScore || 0, score),
        attempts: (active.attempts || 0) + 1,
      }),
    });
    setQuizzes((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    setActive(updated);
  };

  const questions: any[] = active ? JSON.parse(active.questionsJson || '[]') : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
          <select
            value={active?.id ?? ''}
            onChange={(e) => {
              const f = quizzes.find((q) => q.id === Number(e.target.value));
              if (f) { setActive(f); setAnswers({}); setSubmittedScore(null); }
            }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs"
          >
            {quizzes.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}
          </select>
          <button onClick={createQuiz} className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs cursor-pointer">+ New Quiz</button>
        </div>
        {active && (
          <span className="text-xs text-slate-400">Best: {active.bestScore}/{questions.length} • Attempts: {active.attempts}</span>
        )}
      </div>

      <div className="space-y-3">
        {questions.map((q, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <p className="text-xs font-semibold">{idx + 1}. {q.question}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {q.options.map((o: string, oIdx: number) => (
                <label key={oIdx} className={`p-2 rounded-lg border text-xs flex items-center gap-2 cursor-pointer ${answers[idx] === oIdx ? 'bg-indigo-600/20 border-indigo-500' : 'border-slate-800'}`}>
                  <input type="radio" name={`q-${idx}`} checked={answers[idx] === oIdx} onChange={() => setAnswers({ ...answers, [idx]: oIdx })} />
                  {o}
                </label>
              ))}
            </div>
          </div>
        ))}
        {questions.length > 0 && (
          <div className="flex items-center gap-4">
            <button onClick={submitQuiz} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Submit Quiz</button>
            {submittedScore !== null && <span className="text-sm font-bold text-cyan-400">Score: {submittedScore} / {questions.length}</span>}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 pt-3 border-t border-slate-800">
        <input value={qText} onChange={(e) => setQText(e.target.value)} placeholder="New question..." className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input value={opts} onChange={(e) => setOpts(e.target.value)} placeholder="Comma-separated options" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <input type="number" min="0" max="3" value={ansIdx} onChange={(e) => setAnsIdx(Number(e.target.value))} placeholder="Correct index (0-3)" className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
        <button onClick={addQuestion} className="bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-medium py-2 cursor-pointer">+ Add Question</button>
      </div>
    </div>
  );
};

/* 13. PDF Reader */
export const PdfReaderTool: React.FC = () => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPdfUrl(URL.createObjectURL(f));
  };

  return (
    <div className="space-y-3">
      <label className="inline-block px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer">
        Open Local PDF Document
        <input type="file" accept=".pdf" onChange={onFile} className="hidden" />
      </label>
      {pdfUrl ? (
        <iframe title="PDF Reader" src={pdfUrl} className="w-full h-[440px] rounded-2xl border border-slate-800 bg-white" />
      ) : (
        <div className="p-12 rounded-2xl bg-slate-950 border border-slate-800 text-center text-xs text-slate-500">
          Select a PDF textbook, research paper, or lecture slide deck to read inside EduSphere.
        </div>
      )}
    </div>
  );
};
