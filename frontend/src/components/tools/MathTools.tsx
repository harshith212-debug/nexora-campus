import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

/* 1. Scientific Calculator */
export const ScientificCalculator: React.FC = () => {
  const [expr, setExpr] = useState('sin(pi/4) + sqrt(16)');
  const [result, setResult] = useState<string>('4.70710678');
  const [history, setHistory] = useState<string[]>([]);

  const evaluate = () => {
    try {
      const sanitized = expr
        .replace(/\bpi\b/gi, 'Math.PI')
        .replace(/\be\b/g, 'Math.E')
        .replace(/\bsin\(/g, 'Math.sin(')
        .replace(/\bcos\(/g, 'Math.cos(')
        .replace(/\btan\(/g, 'Math.tan(')
        .replace(/\bsqrt\(/g, 'Math.sqrt(')
        .replace(/\blog\(/g, 'Math.log10(')
        .replace(/\bln\(/g, 'Math.log(')
        .replace(/\babs\(/g, 'Math.abs(')
        .replace(/\^/g, '**');
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${sanitized})`)();
      const out = String(Number.isFinite(val) ? Number(val.toFixed(8)) : val);
      setResult(out);
      setHistory((prev) => [`${expr} = ${out}`, ...prev.slice(0, 6)]);
    } catch {
      setResult('Syntax Error');
    }
  };

  const keys = ['7', '8', '9', '/', 'sin(', '4', '5', '6', '*', 'cos(', '1', '2', '3', '-', 'tan(', '0', '.', '^', '+', 'sqrt(', '(', ')', 'pi', 'log(', 'ln('];

  return (
    <div className="sapphire-calculator grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-3">
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-sm"
        />
        <div key={result} aria-live="polite" className="sapphire-result p-3 rounded-xl bg-slate-950 border border-slate-800 text-right font-mono text-xl font-bold text-cyan-400">
          = {result}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {keys.map((k) => (
            <button key={k} onClick={() => setExpr((p) => p + k)} className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono cursor-pointer">
              {k}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setExpr('')} className="flex-1 py-2 rounded-xl bg-slate-800 text-xs cursor-pointer">Clear</button>
          <button onClick={evaluate} className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer">Evaluate (=)</button>
        </div>
      </div>
      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
        <h3 className="text-xs font-semibold text-slate-400 mb-2">Calculation History</h3>
        <div className="space-y-1.5 font-mono text-xs">
          {history.map((h, i) => <div key={i} className="p-2 rounded bg-slate-900">{h}</div>)}
          {history.length === 0 && <p className="text-slate-600">Evaluate expressions to record history.</p>}
        </div>
      </div>
    </div>
  );
};

/* 2. Graph Plotting Calculator */
export const GraphPlotter: React.FC = () => {
  const [fn1, setFn1] = useState('Math.sin(x)');
  const [fn2, setFn2] = useState('0.1 * x * x - 1');
  const [range, setRange] = useState(10);

  const data: any[] = [];
  for (let x = -range; x <= range; x += range / 25) {
    const xr = Number(x.toFixed(2));
    let y1 = null;
    let y2 = null;
    try { y1 = Function('x', `return ${fn1}`)(xr); } catch {}
    try { y2 = Function('x', `return ${fn2}`)(xr); } catch {}
    data.push({
      x: xr,
      f1: typeof y1 === 'number' && Number.isFinite(y1) ? Number(y1.toFixed(3)) : null,
      f2: typeof y2 === 'number' && Number.isFinite(y2) ? Number(y2.toFixed(3)) : null,
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="text-[11px] text-cyan-400 block mb-1">f(x) (JS Math syntax)</label>
          <input value={fn1} onChange={(e) => setFn1(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono" />
        </div>
        <div>
          <label className="text-[11px] text-purple-400 block mb-1">g(x) (optional)</label>
          <input value={fn2} onChange={(e) => setFn2(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono" />
        </div>
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">Domain [-{range}, {range}]</label>
          <input type="range" min="2" max="25" value={range} onChange={(e) => setRange(Number(e.target.value))} className="w-full mt-2" />
        </div>
      </div>
      <div className="h-72 bg-slate-950 border border-slate-800 rounded-2xl p-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis dataKey="x" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', fontSize: '12px' }} />
            <Line type="monotone" dataKey="f1" stroke="#22d3ee" dot={false} strokeWidth={2} />
            <Line type="monotone" dataKey="f2" stroke="#a855f7" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

/* 3. Unit Converter */
const UNIT_GROUPS: Record<string, Record<string, number>> = {
  Length: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.34, Foot: 0.3048 },
  Mass: { Kilogram: 1, Gram: 0.001, Milligram: 1e-6, Pound: 0.453592, Tonne: 1000 },
  Data: { Byte: 1, Kilobyte: 1024, Megabyte: 1048576, Gigabyte: 1073741824, Bit: 0.125 },
  Time: { Second: 1, Minute: 60, Hour: 3600, Day: 86400 },
};

export const UnitConverter: React.FC = () => {
  const [group, setGroup] = useState('Length');
  const units = Object.keys(UNIT_GROUPS[group]);
  const [from, setFrom] = useState(units[0]);
  const [to, setTo] = useState(units[1]);
  const [val, setVal] = useState(1);

  const converted = (val * (UNIT_GROUPS[group][from] || 1)) / (UNIT_GROUPS[group][to] || 1);

  return (
    <div className="space-y-4 max-w-xl">
      <div className="flex gap-2">
        {Object.keys(UNIT_GROUPS).map((g) => (
          <button
            key={g}
            onClick={() => {
              setGroup(g);
              const u = Object.keys(UNIT_GROUPS[g]);
              setFrom(u[0]);
              setTo(u[1]);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${group === g ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'}`}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
        <input type="number" value={val} onChange={(e) => setVal(Number(e.target.value))} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm" />
        <select value={from} onChange={(e) => setFrom(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs">
          {units.map((u) => <option key={u}>{u}</option>)}
        </select>
        <select value={to} onChange={(e) => setTo(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs">
          {units.map((u) => <option key={u}>{u}</option>)}
        </select>
      </div>
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-lg text-emerald-400">
        {val} {from} = {Number(converted.toFixed(6))} {to}
      </div>
    </div>
  );
};

/* 4. Matrix Calculator (2x2) */
export const MatrixCalculator: React.FC = () => {
  const [a, setA] = useState([[1, 2], [3, 4]]);
  const [b, setB] = useState([[5, 6], [7, 8]]);
  const [op, setOp] = useState<'ADD' | 'SUB' | 'MUL' | 'DET_A'>('ADD');

  const compute = () => {
    if (op === 'ADD') return [[a[0][0] + b[0][0], a[0][1] + b[0][1]], [a[1][0] + b[1][0], a[1][1] + b[1][1]]];
    if (op === 'SUB') return [[a[0][0] - b[0][0], a[0][1] - b[0][1]], [a[1][0] - b[1][0], a[1][1] - b[1][1]]];
    if (op === 'MUL') return [
      [a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],
      [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]],
    ];
    return a[0][0] * a[1][1] - a[0][1] * a[1][0];
  };

  const res = compute();
  const updateCell = (mat: number[][], setMat: any, r: number, c: number, v: number) => {
    const copy = mat.map((row) => [...row]);
    copy[r][c] = v;
    setMat(copy);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-6 items-center">
        <div>
          <p className="text-xs font-semibold mb-1.5">Matrix A</p>
          <div className="grid grid-cols-2 gap-1.5">
            {a.map((row, r) => row.map((v, c) => (
              <input key={`a${r}${c}`} type="number" value={v} onChange={(e) => updateCell(a, setA, r, c, Number(e.target.value))} className="w-16 bg-slate-950 border border-slate-800 rounded-lg p-2 text-center text-xs" />
            )))}
          </div>
        </div>
        <select value={op} onChange={(e) => setOp(e.target.value as any)} className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs">
          <option value="ADD">A + B</option>
          <option value="SUB">A - B</option>
          <option value="MUL">A × B</option>
          <option value="DET_A">det(A)</option>
        </select>
        <div>
          <p className="text-xs font-semibold mb-1.5">Matrix B</p>
          <div className="grid grid-cols-2 gap-1.5">
            {b.map((row, r) => row.map((v, c) => (
              <input key={`b${r}${c}`} type="number" value={v} onChange={(e) => updateCell(b, setB, r, c, Number(e.target.value))} className="w-16 bg-slate-950 border border-slate-800 rounded-lg p-2 text-center text-xs" />
            )))}
          </div>
        </div>
      </div>
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-sm text-cyan-400">
        Result: {typeof res === 'number' ? res : `[ [${res[0].join(', ')}], [${res[1].join(', ')}] ]`}
      </div>
    </div>
  );
};

/* 5. Formula Library */
const FORMULAS = [
  { cat: 'Calculus', name: 'Integration by Parts', expr: '∫ u dv = uv − ∫ v du' },
  { cat: 'Algorithms', name: 'Master Theorem', expr: 'T(n) = aT(n/b) + f(n)' },
  { cat: 'Probability', name: 'Bayes Theorem', expr: 'P(A|B) = P(B|A)P(A) / P(B)' },
  { cat: 'Physics', name: 'Kinematic Equation', expr: 's = ut + ½at²' },
  { cat: 'Linear Algebra', name: 'Eigenvalue Equation', expr: 'Av = λv' },
  { cat: 'Discrete Math', name: "Euler's Formula (Planar Graphs)", expr: 'V − E + F = 2' },
];

export const FormulaLibrary: React.FC = () => {
  const [q, setQ] = useState('');
  const filtered = FORMULAS.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()) || f.cat.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-3">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search formulas (Calculus, Algorithms, Physics...)" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((f) => (
          <div key={f.name} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">{f.cat}</span>
            <h4 className="text-xs font-semibold mt-1.5">{f.name}</h4>
            <p className="font-mono text-sm text-cyan-400 mt-1">{f.expr}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
