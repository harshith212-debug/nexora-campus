import React, { useState } from 'react';

/* Number System & Binary Arithmetic Converter */
export const NumberSystemTool: React.FC = () => {
  const [dec, setDec] = useState(42);
  const [binA, setBinA] = useState('1010');
  const [binB, setBinB] = useState('0110');
  const sum = (parseInt(binA || '0', 2) + parseInt(binB || '0', 2)).toString(2);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">Number Base Converter</h3>
        <input type="number" value={dec} onChange={(e) => setDec(Number(e.target.value))} className="w-full px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs" />
        <div className="space-y-2 text-xs font-mono bg-[#F8FAFC] p-3 rounded-lg border border-[#DCE3EC]">
          <div>Binary (Base 2): <strong>{Math.max(0, Math.floor(dec)).toString(2)}</strong></div>
          <div>Octal (Base 8): <strong>{Math.max(0, Math.floor(dec)).toString(8)}</strong></div>
          <div>Hexadecimal (Base 16): <strong>{Math.max(0, Math.floor(dec)).toString(16).toUpperCase()}</strong></div>
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">Binary Addition</h3>
        <div className="flex gap-2">
          <input value={binA} onChange={(e) => setBinA(e.target.value.replace(/[^01]/g, ''))} className="flex-1 px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs font-mono" placeholder="Binary A" />
          <input value={binB} onChange={(e) => setBinB(e.target.value.replace(/[^01]/g, ''))} className="flex-1 px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs font-mono" placeholder="Binary B" />
        </div>
        <div className="p-3 rounded-lg bg-[#EAF2FC] text-[#0B2545] font-mono text-xs">
          {binA || '0'} + {binB || '0'} = <strong>{sum}</strong> (Dec: {parseInt(sum, 2)})
        </div>
      </div>
    </div>
  );
};

/* Adder / Subtractor, MUX, Flip-Flop & K-Map Simulator */
export const DigitalCircuitsTool: React.FC = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [cin, setCin] = useState(0);
  const [sel, setSel] = useState(0);
  const [dInputs, setDInputs] = useState([1, 0, 1, 1]);
  const [kmap, setKmap] = useState([1, 1, 0, 1]);

  const fullSum = a ^ b ^ cin;
  const fullCarry = (a & b) | (cin & (a ^ b));
  const diff = a ^ b ^ cin;
  const borrow = (~a & b) | ((~(a ^ b)) & cin) ? 1 : 0;

  const simplifyKmap2 = () => {
    const [m0, m1, m2, m3] = kmap;
    if (m0 && m1 && m2 && m3) return '1';
    if (!m0 && !m1 && !m2 && !m3) return '0';
    const terms: string[] = [];
    if (m0 && m1) terms.push("A'");
    if (m2 && m3) terms.push('A');
    if (m0 && m2) terms.push("B'");
    if (m1 && m3) terms.push('B');
    if (terms.length === 0) {
      if (m0) terms.push("A'B'");
      if (m1) terms.push("A'B");
      if (m2) terms.push("AB'");
      if (m3) terms.push('AB');
    }
    return terms.join(' + ');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE3EC] space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">Full Adder & Subtractor</h3>
        <div className="flex gap-2">
          <button onClick={() => setA(a ? 0 : 1)} className="px-3 py-1 rounded bg-[#0056D2] text-white text-xs font-mono cursor-pointer">A={a}</button>
          <button onClick={() => setB(b ? 0 : 1)} className="px-3 py-1 rounded bg-[#0056D2] text-white text-xs font-mono cursor-pointer">B={b}</button>
          <button onClick={() => setCin(cin ? 0 : 1)} className="px-3 py-1 rounded bg-[#0B2545] text-white text-xs font-mono cursor-pointer">Cin={cin}</button>
        </div>
        <div className="text-xs font-mono space-y-1">
          <div>Adder: Sum = <strong>{fullSum}</strong>, Carry = <strong>{fullCarry}</strong></div>
          <div>Subtractor: Diff = <strong>{diff}</strong>, Borrow = <strong>{borrow}</strong></div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE3EC] space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">4:1 Multiplexer</h3>
        <div className="flex gap-1.5">
          {dInputs.map((v, i) => (
            <button key={i} onClick={() => { const n = [...dInputs]; n[i] = v ? 0 : 1; setDInputs(n); }} className="px-2 py-1 rounded border border-[#DCE3EC] bg-white text-xs font-mono cursor-pointer">
              I{i}={v}
            </button>
          ))}
        </div>
        <select value={sel} onChange={(e) => setSel(Number(e.target.value))} className="w-full px-2 py-1.5 border border-[#DCE3EC] rounded bg-white text-xs font-mono">
          <option value={0}>Select S1S0 = 00 (I0)</option>
          <option value={1}>Select S1S0 = 01 (I1)</option>
          <option value={2}>Select S1S0 = 10 (I2)</option>
          <option value={3}>Select S1S0 = 11 (I3)</option>
        </select>
        <div className="text-xs font-mono">Output Y = <strong>{dInputs[sel]}</strong></div>
      </div>

      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE3EC] space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">2-Variable K-Map Solver</h3>
        <div className="grid grid-cols-2 gap-1.5 w-32 text-xs font-mono">
          {kmap.map((v, i) => (
            <button key={i} onClick={() => { const n = [...kmap]; n[i] = v ? 0 : 1; setKmap(n); }} className={`p-2 rounded border cursor-pointer ${v ? 'bg-[#0056D2] text-white' : 'bg-white border-[#DCE3EC]'}`}>
              m{i}: {v}
            </button>
          ))}
        </div>
        <div className="text-xs font-mono">Simplified F(A,B) = <strong>{simplifyKmap2()}</strong></div>
      </div>
    </div>
  );
};

/* Regex Playground & Time Complexity Reference */
export const RegexAndComplexityTool: React.FC = () => {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [sample, setSample] = useState('Contact student@university.edu or demo@edusphere.edu for lab notes.');
  let matches: string[] = [];
  let regexErr = '';
  try {
    matches = sample.match(new RegExp(pattern, 'g')) || [];
  } catch (e: any) {
    regexErr = e.message;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">Regular Expression Playground</h3>
        <input value={pattern} onChange={(e) => setPattern(e.target.value)} className="w-full px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs font-mono" />
        <textarea value={sample} onChange={(e) => setSample(e.target.value)} rows={3} className="w-full px-3 py-2 border border-[#DCE3EC] rounded-lg text-xs" />
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] text-xs font-mono">
          {regexErr ? <span className="text-rose-600">{regexErr}</span> : <span>Matches ({matches.length}): {matches.join(', ') || 'None'}</span>}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-bold text-[#0B2545]">Time Complexity Reference</h3>
        <table className="w-full text-xs border border-[#DCE3EC] rounded-lg overflow-hidden">
          <thead className="bg-[#EAF2FC] text-[#0B2545]">
            <tr><th className="p-2 text-left">Algorithm / DS</th><th className="p-2 text-left">Average</th><th className="p-2 text-left">Worst</th></tr>
          </thead>
          <tbody className="divide-y divide-[#DCE3EC] font-mono">
            <tr><td className="p-2">Binary Search</td><td className="p-2">O(log n)</td><td className="p-2">O(log n)</td></tr>
            <tr><td className="p-2">Merge Sort</td><td className="p-2">O(n log n)</td><td className="p-2">O(n log n)</td></tr>
            <tr><td className="p-2">Quick Sort</td><td className="p-2">O(n log n)</td><td className="p-2">O(n²)</td></tr>
            <tr><td className="p-2">Hash Table Lookup</td><td className="p-2">O(1)</td><td className="p-2">O(n)</td></tr>
            <tr><td className="p-2">BFS / DFS</td><td className="p-2">O(V + E)</td><td className="p-2">O(V + E)</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* Equation Solver & Probability Calculator */
export const EquationProbabilityTool: React.FC = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-5);
  const [c, setC] = useState(6);
  const disc = b * b - 4 * a * c;
  const [n, setN] = useState(10);
  const [r, setR] = useState(3);
  const fact = (x: number): number => (x <= 1 ? 1 : x * fact(x - 1));
  const nCr = n >= r && r >= 0 ? Math.round(fact(n) / (fact(r) * fact(n - r))) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE3EC] space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">Quadratic Equation Solver (ax² + bx + c = 0)</h3>
        <div className="flex gap-2">
          <input type="number" value={a} onChange={(e) => setA(Number(e.target.value))} className="w-20 px-2 py-1.5 border border-[#DCE3EC] rounded bg-white text-xs" />
          <input type="number" value={b} onChange={(e) => setB(Number(e.target.value))} className="w-20 px-2 py-1.5 border border-[#DCE3EC] rounded bg-white text-xs" />
          <input type="number" value={c} onChange={(e) => setC(Number(e.target.value))} className="w-20 px-2 py-1.5 border border-[#DCE3EC] rounded bg-white text-xs" />
        </div>
        <div className="text-xs font-mono">
          {a === 0
            ? `Linear root: x = ${(-c / (b || 1)).toFixed(4)}`
            : disc >= 0
            ? `Roots: x₁ = ${((-b + Math.sqrt(disc)) / (2 * a)).toFixed(4)}, x₂ = ${((-b - Math.sqrt(disc)) / (2 * a)).toFixed(4)}`
            : `Complex roots (Δ = ${disc})`}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#DCE3EC] space-y-3">
        <h3 className="text-xs font-bold text-[#0B2545]">Combinatorics & Probability (nCr / nPr)</h3>
        <div className="flex gap-2">
          <input type="number" min="0" max="15" value={n} onChange={(e) => setN(Number(e.target.value))} className="w-24 px-2 py-1.5 border border-[#DCE3EC] rounded bg-white text-xs" />
          <input type="number" min="0" max="15" value={r} onChange={(e) => setR(Number(e.target.value))} className="w-24 px-2 py-1.5 border border-[#DCE3EC] rounded bg-white text-xs" />
        </div>
        <div className="text-xs font-mono">
          C({n}, {r}) = <strong>{nCr}</strong> • P({n}, {r}) = <strong>{nCr * fact(r)}</strong>
        </div>
      </div>
    </div>
  );
};
