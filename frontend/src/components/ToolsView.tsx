import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calculator, LineChart, ArrowLeftRight, PenTool, Cpu, Binary,
  BarChart3, Grid, Table, Layers, HelpCircle, Timer, FileText, BookMarked,
  Sigma, Regex, CircuitBoard
} from 'lucide-react';
import { ScientificCalculator, GraphPlotter, UnitConverter, MatrixCalculator, FormulaLibrary } from './tools/MathTools';
import { LogicGateSimulator, BooleanTruthTable, DsaVisualizer } from './tools/CsTools';
import { DigitalWhiteboard, FlashcardsTool, QuizBuilderTool, PdfReaderTool } from './tools/StudyTools';
import { NumberSystemTool, DigitalCircuitsTool, RegexAndComplexityTool, EquationProbabilityTool } from './tools/EngineeringExtraTools';

const TOOLS = [
  { id: 'sci', label: 'Scientific Calculator', icon: Calculator },
  { id: 'graph', label: 'Graph Plotter', icon: LineChart },
  { id: 'eq', label: 'Equation & Probability', icon: Sigma },
  { id: 'matrix', label: 'Matrix & Determinant', icon: Grid },
  { id: 'unit', label: 'Unit Converter', icon: ArrowLeftRight },
  { id: 'logic', label: 'Logic Gates', icon: Cpu },
  { id: 'circuits', label: 'Adders, MUX & K-Map', icon: CircuitBoard },
  { id: 'numsys', label: 'Binary & Base Conv.', icon: Binary },
  { id: 'boolean', label: 'Boolean & Truth Table', icon: Table },
  { id: 'dsa', label: 'DSA & Sort Visualizer', icon: BarChart3 },
  { id: 'regex', label: 'Regex & Complexity', icon: Regex },
  { id: 'whiteboard', label: 'Digital Whiteboard', icon: PenTool },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'quiz', label: 'Quiz Builder', icon: HelpCircle },
  { id: 'pdf', label: 'PDF Reader', icon: FileText },
  { id: 'formulas', label: 'Formula Library', icon: BookMarked },
  { id: 'pomodoro', label: 'Focus Timer', icon: Timer },
] as const;

export const ToolsView: React.FC = () => {
  const navigate = useNavigate();
  const [activeTool, setActiveTool] = useState<(typeof TOOLS)[number]['id']>('sci');

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[#0B2545]">Engineering & Study Tools Hub</h1>
        <p className="text-xs text-[#64748B]">
          Functional programming, digital electronics, mathematics, and study utilities
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              if (t.id === 'pomodoro') {
                navigate('/focus');
              } else {
                setActiveTool(t.id);
              }
            }}
            className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
              activeTool === t.id
                ? 'bg-[#0056D2] border-[#0056D2] text-white shadow-sm'
                : 'bg-white border-[#DCE3EC] hover:border-[#0056D2] text-[#0B2545]'
            }`}
          >
            <t.icon className={`w-4 h-4 shrink-0 ${activeTool === t.id ? 'text-white' : 'text-[#0056D2]'}`} />
            <span className="text-xs font-semibold leading-tight">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="p-6 rounded-xl bg-white border border-[#DCE3EC] shadow-sm">
        {activeTool === 'sci' && <ScientificCalculator />}
        {activeTool === 'graph' && <GraphPlotter />}
        {activeTool === 'eq' && <EquationProbabilityTool />}
        {activeTool === 'unit' && <UnitConverter />}
        {activeTool === 'whiteboard' && <DigitalWhiteboard />}
        {activeTool === 'logic' && <LogicGateSimulator />}
        {activeTool === 'circuits' && <DigitalCircuitsTool />}
        {activeTool === 'numsys' && <NumberSystemTool />}
        {activeTool === 'boolean' && <BooleanTruthTable />}
        {activeTool === 'dsa' && <DsaVisualizer />}
        {activeTool === 'regex' && <RegexAndComplexityTool />}
        {activeTool === 'matrix' && <MatrixCalculator />}
        {activeTool === 'flashcards' && <FlashcardsTool />}
        {activeTool === 'quiz' && <QuizBuilderTool />}
        {activeTool === 'pdf' && <PdfReaderTool />}
        {activeTool === 'formulas' && <FormulaLibrary />}
      </div>
    </div>
  );
};
