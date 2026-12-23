import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play, RotateCcw, Save, Download, Plus, Code2, Sun, Moon,
  BookOpen, Terminal, Eye, Trash2, Maximize2, Minimize2, Database, FileCode, Printer
} from 'lucide-react';
import { apiFetch } from '../api';
import { CodeFile, CodeProject } from '../types';

const TEMPLATES: Record<string, CodeFile[]> = {
  python: [{ name: 'main.py', content: 'name = "EduSphere"\nprint(f"Hello, {name}!")\nfor i in range(1, 6):\n    print(i, "squared =", i * i)\n' }],
  java: [{ name: 'Main.java', content: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java 21 on EduSphere!");\n    }\n}\n' }],
  c: [{ name: 'main.c', content: '#include <stdio.h>\n\nint main() {\n    printf("Hello from C on EduSphere!\\n");\n    return 0;\n}\n' }],
  cpp: [{ name: 'main.cpp', content: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++ on EduSphere!" << endl;\n    return 0;\n}\n' }],
  web: [
    { name: 'index.html', content: '<div class="card">\n  <h1>EduSphere Live Preview</h1>\n  <p>Edit HTML, CSS, and JS in real time.</p>\n  <button id="btn">Click me</button>\n  <p id="out"></p>\n</div>' },
    { name: 'style.css', content: 'body { font-family: system-ui; background: #F8FAFC; color: #172033; display: grid; place-items: center; height: 90vh; margin: 0; }\n.card { background: #FFFFFF; border: 1px solid #DCE3EC; padding: 24px; border-radius: 12px; text-align: center; }\nbutton { background: #0056D2; color: white; border: 0; padding: 8px 16px; border-radius: 8px; cursor: pointer; }' },
    { name: 'script.js', content: 'let count = 0;\ndocument.getElementById("btn").onclick = () => {\n  count++;\n  document.getElementById("out").textContent = "Clicked " + count + " times";\n};' },
  ],
};

const PRACTICE_PROBLEMS = [
  {
    title: 'Two Sum (Array)',
    difficulty: 'Easy',
    prompt: 'Given nums = [2, 7, 11, 15] and target = 9, print the indices [0, 1].',
    language: 'python' as const,
    code: 'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n\nprint(two_sum([2, 7, 11, 15], 9))\n',
  },
  {
    title: 'Fibonacci DP',
    difficulty: 'Easy',
    prompt: 'Compute the Nth Fibonacci number using dynamic programming for N = 10.',
    language: 'java' as const,
    code: 'public class Main {\n    public static void main(String[] args) {\n        int n = 10;\n        int[] dp = new int[n + 1];\n        dp[1] = 1;\n        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];\n        System.out.println("Fib(" + n + ") = " + dp[n]);\n    }\n}\n',
  },
  {
    title: 'Valid Parentheses',
    difficulty: 'Medium',
    prompt: 'Check whether a bracket string "{[()]}" is balanced using a stack.',
    language: 'python' as const,
    code: 'def is_valid(s):\n    stack = []\n    pairs = {")": "(", "]": "[", "}": "{"}\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return len(stack) == 0\n\nprint("{[()]} ->", is_valid("{[()]}"))\nprint("{[(])} ->", is_valid("{[(])}"))\n',
  },
];

export const CodeIdeView: React.FC = () => {
  const [hubTab, setHubTab] = useState<'ide' | 'notebook' | 'sql'>('ide');
  const [projects, setProjects] = useState<CodeProject[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [title, setTitle] = useState('Untitled Program');
  const [language, setLanguage] = useState<'python' | 'java' | 'c' | 'cpp' | 'web'>('python');
  const [files, setFiles] = useState<CodeFile[]>(TEMPLATES.python);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [stdin, setStdin] = useState('');
  const [output, setOutput] = useState('');
  const [stderr, setStderr] = useState('');
  const [execMeta, setExecMeta] = useState('');
  const [running, setRunning] = useState(false);
  const [editorTheme, setEditorTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [showProblems, setShowProblems] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  // Coding Notebook state
  const [nbTheory, setNbTheory] = useState('Explain the problem, time complexity, and space complexity here.');
  const [nbAlgorithm, setNbAlgorithm] = useState('1. Initialize pointers\n2. Iterate until condition\n3. Return result');
  const [nbObservations, setNbObservations] = useState('Verified output matches expected test cases.');

  // SQL Playground state
  const [sqlQuery, setSqlQuery] = useState(
    'SELECT s.id, s.name, s.branch, s.cgpa, e.course_code, e.grade\nFROM students s\nLEFT JOIN enrollments e ON s.id = e.student_id\nORDER BY s.cgpa DESC;'
  );
  const [sqlResult, setSqlResult] = useState<{ status: string; columns: string[]; rows: string[][]; message: string; executionTimeMs: number } | null>(null);
  const [sqlRunning, setSqlRunning] = useState(false);

  const loadProjects = async () => {
    const list = await apiFetch<CodeProject[]>('/api/code/projects');
    setProjects(list);
    if (list.length > 0 && activeId === null) {
      selectProject(list[0]);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const selectProject = (p: CodeProject) => {
    setActiveId(p.id || null);
    setTitle(p.title);
    setLanguage(p.language);
    try {
      const parsed = JSON.parse(p.filesJson || '[]');
      setFiles(parsed.length ? parsed : TEMPLATES[p.language] || TEMPLATES.python);
    } catch {
      setFiles(TEMPLATES.python);
    }
    setActiveFileIdx(0);
    setStdin(p.stdin || '');
    setOutput(p.lastOutput || '');
    setStderr('');
  };

  const handleLanguageChange = (lang: 'python' | 'java' | 'c' | 'cpp' | 'web') => {
    setLanguage(lang);
    setFiles(TEMPLATES[lang].map((f) => ({ ...f })));
    setActiveFileIdx(0);
    setOutput('');
    setStderr('');
  };

  const runCode = async () => {
    if (language === 'web') return;
    setRunning(true);
    setOutput('');
    setStderr('');
    setExecMeta('');
    try {
      const res = await apiFetch('/api/code/run', {
        method: 'POST',
        body: JSON.stringify({ language, files, stdin }),
      });
      setOutput(res.stdout || '');
      setStderr(res.stderr || res.compileOutput || '');
      setExecMeta(`${res.status} • ${res.executionTimeMs} ms`);
    } catch (e: any) {
      setStderr(e.message);
    } finally {
      setRunning(false);
    }
  };

  const runSql = async () => {
    setSqlRunning(true);
    try {
      const res = await apiFetch('/api/code/sql', {
        method: 'POST',
        body: JSON.stringify({ sql: sqlQuery }),
      });
      setSqlResult(res);
    } catch (e: any) {
      setSqlResult({ status: 'ERROR', columns: [], rows: [], message: e.message, executionTimeMs: 0 });
    } finally {
      setSqlRunning(false);
    }
  };

  const saveProject = async () => {
    const payload: CodeProject = {
      title,
      language,
      filesJson: JSON.stringify(files),
      stdin,
      lastOutput: output,
    };
    if (activeId) {
      const updated = await apiFetch<CodeProject>(`/api/code/projects/${activeId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } else {
      const created = await apiFetch<CodeProject>('/api/code/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setActiveId(created.id || null);
      setProjects((prev) => [created, ...prev]);
    }
  };

  const deleteProject = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/code/projects/${id}`, { method: 'DELETE' });
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    if (activeId === id) {
      setActiveId(null);
      if (next[0]) selectProject(next[0]);
    }
  };

  const downloadActiveFile = () => {
    const f = files[activeFileIdx];
    if (!f) return;
    const blob = new Blob([f.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = f.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addFile = () => {
    const ext = language === 'python' ? 'py' : language === 'java' ? 'java' : language === 'c' ? 'c' : language === 'cpp' ? 'cpp' : 'js';
    const name = prompt('New file name:', `helper.${ext}`);
    if (!name) return;
    setFiles([...files, { name, content: '' }]);
    setActiveFileIdx(files.length);
  };

  const monacoLang = (filename: string) => {
    if (filename.endsWith('.py')) return 'python';
    if (filename.endsWith('.java')) return 'java';
    if (filename.endsWith('.c') || filename.endsWith('.cpp') || filename.endsWith('.h')) return 'cpp';
    if (filename.endsWith('.html')) return 'html';
    if (filename.endsWith('.css')) return 'css';
    if (filename.endsWith('.js')) return 'javascript';
    return 'plaintext';
  };

  const webSrcDoc = () => {
    const html = files.find((f) => f.name.endsWith('.html'))?.content || '';
    const css = files.find((f) => f.name.endsWith('.css'))?.content || '';
    const js = files.find((f) => f.name.endsWith('.js'))?.content || '';
    return `<!doctype html><html><head><style>${css}</style></head><body>${html}<script>${js}<\/script></body></html>`;
  };

  const activeFile = files[activeFileIdx] || files[0];

  return (
    <div className={`sapphire-code space-y-4 ${fullscreen ? 'fixed inset-0 z-50 bg-[#F8FAFC] p-4 overflow-y-auto' : 'max-w-7xl mx-auto'}`}>
      {/* Code Hub Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-[#0056D2]" />
          <h1 className="text-xl font-bold text-[#0B2545]">Code Hub</h1>
        </div>
        <div className="flex gap-1.5 bg-white p-1 rounded-lg border border-[#DCE3EC]">
          <button
            onClick={() => setHubTab('ide')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${hubTab === 'ide' ? 'bg-[#0056D2] text-white' : 'text-[#64748B]'}`}
          >
            <Terminal className="w-3.5 h-3.5" /> Compiler & IDE
          </button>
          <button
            onClick={() => setHubTab('notebook')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${hubTab === 'notebook' ? 'bg-[#0056D2] text-white' : 'text-[#64748B]'}`}
          >
            <FileCode className="w-3.5 h-3.5" /> Coding Notebook
          </button>
          <button
            onClick={() => setHubTab('sql')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${hubTab === 'sql' ? 'bg-[#0056D2] text-white' : 'text-[#64748B]'}`}
          >
            <Database className="w-3.5 h-3.5" /> SQL Playground
          </button>
        </div>
      </div>

      {hubTab === 'sql' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-xl bg-white border border-[#DCE3EC] space-y-2">
              <h2 className="text-sm font-bold text-[#0B2545]">Sample University Schema</h2>
              <p className="text-xs text-[#64748B]">Isolated per-execution in-memory SQL database.</p>
              <div className="space-y-2 text-xs font-mono bg-[#F8FAFC] p-3 rounded-lg border border-[#DCE3EC]">
                <div><strong>students</strong>(id, name, branch, semester, cgpa)</div>
                <div><strong>courses</strong>(code, title, credits)</div>
                <div><strong>enrollments</strong>(student_id, course_code, grade)</div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#DCE3EC] space-y-2">
              <h3 className="text-xs font-bold text-[#0B2545]">Practice Exercises</h3>
              {[
                { label: 'Top CGPA Students', q: 'SELECT name, branch, cgpa FROM students ORDER BY cgpa DESC;' },
                { label: 'CSE Students Count', q: "SELECT branch, COUNT(*) AS total FROM students GROUP BY branch;" },
                { label: 'Create & Query Custom Table', q: "CREATE TABLE labs (id INT, topic VARCHAR(50));\nINSERT INTO labs VALUES (1, 'Normalization'), (2, 'Indexing');\nSELECT * FROM labs;" },
              ].map((ex) => (
                <button
                  key={ex.label}
                  onClick={() => setSqlQuery(ex.q)}
                  className="w-full text-left p-2 rounded-lg bg-[#F8FAFC] hover:bg-[#EAF2FC] border border-[#DCE3EC] text-xs font-medium cursor-pointer"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="p-4 rounded-xl bg-white border border-[#DCE3EC] space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#0B2545]">SQL Query Editor</span>
                <button
                  onClick={runSql}
                  disabled={sqlRunning}
                  className="px-4 py-1.5 rounded-lg bg-[#0056D2] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> {sqlRunning ? 'Executing...' : 'Run SQL'}
                </button>
              </div>
              <textarea
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                rows={7}
                className="w-full font-mono text-xs p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] focus:outline-none focus:border-[#0056D2]"
              />
            </div>

            {sqlResult && (
              <div className="p-4 rounded-xl bg-white border border-[#DCE3EC] space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className={sqlResult.status === 'SUCCESS' ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                    {sqlResult.message}
                  </span>
                  <span className="font-mono text-[#64748B]">{sqlResult.executionTimeMs} ms</span>
                </div>
                {sqlResult.columns.length > 0 && (
                  <div className="overflow-x-auto border border-[#DCE3EC] rounded-lg">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#EAF2FC] text-[#0B2545]">
                        <tr>
                          {sqlResult.columns.map((c) => <th key={c} className="p-2.5 font-semibold">{c}</th>)}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE3EC]">
                        {sqlResult.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((cell, ci) => <td key={ci} className="p-2.5 font-mono">{cell}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : hubTab === 'notebook' ? (
        <div className="bg-white border border-[#DCE3EC] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE3EC] pb-4 no-print">
            <div>
              <h2 className="text-lg font-bold text-[#0B2545]">Academic Coding Notebook — {title}</h2>
              <p className="text-xs text-[#64748B]">Combine theory, algorithms, executable code, actual outputs, and observations.</p>
            </div>
            <div className="flex gap-2">
              <button onClick={runCode} disabled={running} className="px-3.5 py-2 rounded-lg bg-[#0056D2] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Play className="w-3.5 h-3.5" /> Execute Program
              </button>
              <button onClick={() => window.print()} className="px-3.5 py-2 rounded-lg border border-[#DCE3EC] text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Export Academic PDF
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#0B2545] block mb-1">1. Theory & Concept</label>
              <textarea value={nbTheory} onChange={(e) => setNbTheory(e.target.value)} rows={4} className="w-full p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] text-xs" />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0B2545] block mb-1">2. Algorithm / Steps</label>
              <textarea value={nbAlgorithm} onChange={(e) => setNbAlgorithm(e.target.value)} rows={4} className="w-full p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] text-xs font-mono" />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#0B2545] block mb-1">3. Program Source ({activeFile?.name})</label>
            <pre className="p-4 rounded-lg bg-[#0B2545] text-slate-100 text-xs font-mono overflow-x-auto">{activeFile?.content}</pre>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#0B2545] block mb-1">4. Actual Program Output</label>
              <pre className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] text-xs font-mono min-h-[80px] whitespace-pre-wrap">{output || stderr || 'Run the program to capture real output.'}</pre>
            </div>
            <div>
              <label className="text-xs font-bold text-[#0B2545] block mb-1">5. Observations & Conclusion</label>
              <textarea value={nbObservations} onChange={(e) => setNbObservations(e.target.value)} rows={4} className="w-full p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] text-xs" />
            </div>
          </div>
        </div>
      ) : (
        /* Compiler & IDE Tab */
        <div className="space-y-4 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#DCE3EC] p-3 rounded-xl">
            <div className="flex items-center gap-2 flex-wrap">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-[#F8FAFC] border border-[#DCE3EC] rounded-lg px-3 py-1.5 text-xs font-semibold w-44"
              />
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value as any)}
                className="bg-[#F8FAFC] border border-[#DCE3EC] rounded-lg px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="python">Python 3</option>
                <option value="java">Java 21</option>
                <option value="c">C</option>
                <option value="cpp">C++</option>
                <option value="web">HTML / CSS / JS</option>
              </select>

              <select
                value={activeId ?? ''}
                onChange={(e) => {
                  const found = projects.find((p) => p.id === Number(e.target.value));
                  if (found) selectProject(found);
                }}
                className="bg-[#F8FAFC] border border-[#DCE3EC] rounded-lg px-2.5 py-1.5 text-xs max-w-[180px]"
              >
                <option value="">Saved Programs ({projects.length})</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title} ({p.language})</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={() => setShowProblems(!showProblems)} className="px-2.5 py-1.5 rounded-lg bg-[#EAF2FC] text-[#0056D2] text-xs font-semibold flex items-center gap-1 cursor-pointer">
                <BookOpen className="w-3.5 h-3.5" /> Practice
              </button>
              <button onClick={() => setEditorTheme(editorTheme === 'vs-dark' ? 'light' : 'vs-dark')} className="p-2 rounded-lg border border-[#DCE3EC] text-xs cursor-pointer" title="Toggle Editor Theme">
                {editorTheme === 'vs-dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => setFullscreen(!fullscreen)} className="p-2 rounded-lg border border-[#DCE3EC] text-xs cursor-pointer" title="Toggle Fullscreen">
                {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => handleLanguageChange(language)} className="px-2.5 py-1.5 rounded-lg border border-[#DCE3EC] text-xs flex items-center gap-1 cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              <button onClick={saveProject} className="px-2.5 py-1.5 rounded-lg border border-[#DCE3EC] text-xs flex items-center gap-1 cursor-pointer">
                <Save className="w-3.5 h-3.5 text-[#0056D2]" /> Save
              </button>
              <button onClick={downloadActiveFile} className="px-2.5 py-1.5 rounded-lg border border-[#DCE3EC] text-xs flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Download
              </button>
              {activeId && (
                <button onClick={() => deleteProject(activeId)} className="p-2 rounded-lg border border-rose-200 text-rose-600 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              {language !== 'web' && (
                <button
                  onClick={runCode}
                  disabled={running}
                  className="px-4 py-1.5 rounded-lg bg-[#0056D2] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run Code'}
                </button>
              )}
            </div>
          </div>

          {showProblems && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white border border-[#DCE3EC] p-3 rounded-xl">
              {PRACTICE_PROBLEMS.map((prob, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DCE3EC] flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B2545]">{prob.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#EAF2FC] text-[#0056D2] font-semibold">{prob.difficulty}</span>
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1">{prob.prompt}</p>
                  </div>
                  <button
                    onClick={() => {
                      setTitle(prob.title);
                      setLanguage(prob.language);
                      setFiles([{ name: prob.language === 'java' ? 'Main.java' : 'main.py', content: prob.code }]);
                      setActiveFileIdx(0);
                      setShowProblems(false);
                    }}
                    className="text-xs text-[#0056D2] font-semibold text-left cursor-pointer"
                  >
                    Load Starter Code →
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[460px]">
            <div className="lg:col-span-7 bg-white border border-[#DCE3EC] rounded-xl overflow-hidden flex flex-col">
              <div className="flex items-center gap-1 px-3 py-2 bg-[#F8FAFC] border-b border-[#DCE3EC] overflow-x-auto">
                {files.map((f, idx) => (
                  <button
                    key={f.name + idx}
                    onClick={() => setActiveFileIdx(idx)}
                    className={`px-3 py-1 rounded-md text-xs font-mono cursor-pointer ${
                      idx === activeFileIdx ? 'bg-[#0056D2] text-white' : 'text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
                <button onClick={addFile} className="p-1 text-[#64748B] hover:text-[#0056D2] cursor-pointer" title="Add File">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-[380px]">
                <Editor
                  height="100%"
                  theme={editorTheme}
                  language={monacoLang(activeFile?.name || '')}
                  value={activeFile?.content || ''}
                  onChange={(val) => {
                    const updated = [...files];
                    updated[activeFileIdx] = { ...activeFile, content: val || '' };
                    setFiles(updated);
                  }}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    automaticLayout: true,
                    autoIndent: 'full',
                    lineNumbers: 'on',
                    tabSize: 4,
                  }}
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#DCE3EC] rounded-xl overflow-hidden flex flex-col">
              {language === 'web' ? (
                <>
                  <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#DCE3EC] flex items-center gap-2 text-xs font-bold text-[#0B2545]">
                    <Eye className="w-4 h-4 text-[#0056D2]" /> Live Web Preview
                  </div>
                  <iframe title="Live Web Preview" srcDoc={webSrcDoc()} className="flex-1 w-full bg-white min-h-[380px]" sandbox="allow-scripts" />
                </>
              ) : (
                <div className="flex-1 flex flex-col p-4 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#0B2545] block mb-1.5">Custom Input (stdin)</label>
                    <textarea
                      value={stdin}
                      onChange={(e) => setStdin(e.target.value)}
                      rows={3}
                      placeholder="Enter program input..."
                      className="w-full bg-[#F8FAFC] border border-[#DCE3EC] rounded-lg p-2.5 text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div className="flex-1 flex flex-col min-h-[240px]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-[#0B2545] flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-[#0056D2]" /> Output Console
                      </span>
                      {execMeta && <span className="text-[11px] font-mono text-[#0056D2] font-semibold">{execMeta}</span>}
                    </div>
                    <div className={`sapphire-terminal flex-1 bg-[#0B2545] text-slate-100 rounded-lg p-3 font-mono text-xs overflow-y-auto whitespace-pre-wrap ${running ? 'working' : ''}`} aria-live="polite">
                      {running && <div className="sapphire-status">Execution request in progress…</div>}
                      {output && <div className="text-emerald-300">{output}</div>}
                      {stderr && <div className="text-rose-300 mt-2">{stderr}</div>}
                      {!output && !stderr && <span className="text-slate-400">Run your code in the isolated sandbox to see output...</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
