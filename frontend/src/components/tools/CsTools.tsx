import React, { useState } from 'react';

/* 6. Logic Gate Simulator */
export const LogicGateSimulator: React.FC = () => {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [gate, setGate] = useState<'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR'>('AND');

  const evalGate = () => {
    switch (gate) {
      case 'AND': return a && b;
      case 'OR': return a || b;
      case 'NOT': return !a;
      case 'NAND': return !(a && b);
      case 'NOR': return !(a || b);
      case 'XOR': return a !== b;
      case 'XNOR': return a === b;
    }
  };
  const out = evalGate();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'] as const).map((g) => (
          <button key={g} onClick={() => setGate(g)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${gate === g ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
            {g}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-6 p-6 rounded-2xl bg-slate-950 border border-slate-800">
        <div className="space-y-2">
          <button onClick={() => setA(!a)} className={`px-4 py-2 rounded-xl text-xs font-mono font-bold block cursor-pointer ${a ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'}`}>
            Input A: {a ? '1 (HIGH)' : '0 (LOW)'}
          </button>
          {gate !== 'NOT' && (
            <button onClick={() => setB(!b)} className={`px-4 py-2 rounded-xl text-xs font-mono font-bold block cursor-pointer ${b ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'}`}>
              Input B: {b ? '1 (HIGH)' : '0 (LOW)'}
            </button>
          )}
        </div>
        <div className="px-6 py-4 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 font-mono text-lg font-bold text-indigo-300">
          {gate} GATE
        </div>
        <div className={`px-5 py-3 rounded-2xl font-mono text-sm font-bold ${out ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
          OUTPUT: {out ? '1 (ON)' : '0 (OFF)'}
        </div>
      </div>
    </div>
  );
};

/* 7 & 8. Boolean Algebra Workspace & Truth Table Generator */
export const BooleanTruthTable: React.FC = () => {
  const [expr, setExpr] = useState('(A && B) || (!A && C)');
  const vars = Array.from(new Set(expr.match(/\b[A-D]\b/g) || ['A', 'B'])).sort();
  const rows: any[] = [];
  const count = 1 << vars.length;

  for (let i = 0; i < count; i++) {
    const scope: Record<string, boolean> = {};
    vars.forEach((v, idx) => {
      scope[v] = Boolean((i >> (vars.length - 1 - idx)) & 1);
    });
    let out = false;
    try {
      const fn = Function(...vars, `return Boolean(${expr})`);
      out = fn(...vars.map((v) => scope[v]));
    } catch {}
    rows.push({ ...scope, OUT: out });
  }

  const minterms = rows.map((r, i) => (r.OUT ? i : -1)).filter((i) => i >= 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="Boolean expression e.g. (A && B) || !C"
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono"
        />
        <span className="text-xs text-cyan-400 font-mono">Σm({minterms.join(', ')})</span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-xs font-mono text-center">
          <thead className="bg-slate-950 text-slate-400">
            <tr>
              {vars.map((v) => <th key={v} className="p-2 border-b border-slate-800">{v}</th>)}
              <th className="p-2 border-b border-slate-800 text-cyan-400">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="border-b border-slate-800/60">
                {vars.map((v) => <td key={v} className="p-2">{r[v] ? 1 : 0}</td>)}
                <td className={`p-2 font-bold ${r.OUT ? 'text-emerald-400' : 'text-slate-500'}`}>{r.OUT ? 1 : 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 9. Data Structure & Algorithm Visualizer */
export const DsaVisualizer: React.FC = () => {
  const [arr, setArr] = useState([42, 17, 68, 25, 9, 53, 31]);
  const [activeIdx, setActiveIdx] = useState<number[]>([]);
  const [algo, setAlgo] = useState<'bubble' | 'stack'>('bubble');
  const [stack, setStack] = useState<number[]>([10, 25, 40]);
  const [pushVal, setPushVal] = useState(55);

  const stepBubbleSort = () => {
    const copy = [...arr];
    for (let i = 0; i < copy.length - 1; i++) {
      if (copy[i] > copy[i + 1]) {
        [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]];
        setArr(copy);
        setActiveIdx([i, i + 1]);
        return;
      }
    }
    setActiveIdx([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={() => setAlgo('bubble')} className={`px-3 py-1.5 rounded-xl text-xs cursor-pointer ${algo === 'bubble' ? 'bg-indigo-600 text-white' : 'bg-slate-800'}`}>Sorting Visualizer</button>
        <button onClick={() => setAlgo('stack')} className={`px-3 py-1.5 rounded-xl text-xs cursor-pointer ${algo === 'stack' ? 'bg-indigo-600 text-white' : 'bg-slate-800'}`}>Stack (LIFO)</button>
      </div>

      {algo === 'bubble' ? (
        <div className="space-y-3">
          <div className="flex items-end gap-3 h-44 p-4 rounded-2xl bg-slate-950 border border-slate-800">
            {arr.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1">
                <span className="text-[11px] font-mono">{val}</span>
                <div
                  className={`w-full rounded-t-lg transition-all ${activeIdx.includes(i) ? 'bg-amber-400' : 'bg-indigo-500'}`}
                  style={{ height: `${Math.max(15, val * 1.6)}px` }}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={stepBubbleSort} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-medium cursor-pointer">Step Bubble Sort</button>
            <button onClick={() => { setArr([42, 17, 68, 25, 9, 53, 31]); setActiveIdx([]); }} className="px-4 py-2 rounded-xl bg-slate-800 text-xs cursor-pointer">Reset Array</button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex gap-2">
            <input type="number" value={pushVal} onChange={(e) => setPushVal(Number(e.target.value))} className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs" />
            <button onClick={() => setStack([...stack, pushVal])} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs cursor-pointer">Push</button>
            <button onClick={() => setStack(stack.slice(0, -1))} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs cursor-pointer">Pop</button>
          </div>
          <div className="flex flex-col-reverse gap-1.5 p-4 rounded-2xl bg-slate-950 border border-slate-800 max-w-xs">
            {stack.map((v, i) => (
              <div key={i} className="p-2 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-center font-mono text-xs text-cyan-300">
                {v} {i === stack.length - 1 ? '(TOP)' : ''}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
