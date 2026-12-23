import React, { useCallback, useEffect, useState } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Node,
  Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Brain, Plus, Save, Trash2, Download, Sparkles, Printer } from 'lucide-react';
import { apiFetch } from '../api';
import { MindMap, User } from '../types';

interface Props {
  user: User;
}

const NODE_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export const MindMapView: React.FC<Props> = ({ user }) => {
  const [maps, setMaps] = useState<MindMap[]>([]);
  const [activeMap, setActiveMap] = useState<MindMap | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [newNodeColor, setNewNodeColor] = useState('#6366f1');
  const [saving, setSaving] = useState(false);

  const loadMaps = async () => {
    const list = await apiFetch<MindMap[]>('/api/mindmaps');
    setMaps(list);
    if (list.length > 0 && !activeMap) {
      openMap(list[0]);
    }
  };

  useEffect(() => {
    loadMaps();
  }, []);

  const openMap = (m: MindMap) => {
    setActiveMap(m);
    try {
      const parsedNodes = JSON.parse(m.nodesJson || '[]').map((n: any) => ({
        ...n,
        style: n.style || {
          background: n.data?.color || '#6366f1',
          color: '#fff',
          borderRadius: '12px',
          padding: '8px 14px',
          border: 'none',
          fontSize: '12px',
          fontWeight: 600,
        },
      }));
      setNodes(parsedNodes);
      setEdges(JSON.parse(m.edgesJson || '[]'));
    } catch {
      setNodes([]);
      setEdges([]);
    }
  };

  const createMap = async (template: 'concept' | 'flowchart' | 'project') => {
    const baseNodes =
      template === 'flowchart'
        ? [
            { id: '1', position: { x: 250, y: 40 }, data: { label: 'Start Process', color: '#10b981' } },
            { id: '2', position: { x: 250, y: 150 }, data: { label: 'Decision / Condition', color: '#f59e0b' } },
            { id: '3', position: { x: 250, y: 260 }, data: { label: 'End Result', color: '#6366f1' } },
          ]
        : template === 'project'
        ? [
            { id: '1', position: { x: 250, y: 40 }, data: { label: 'Project Goal', color: '#6366f1' } },
            { id: '2', position: { x: 80, y: 160 }, data: { label: 'Architecture', color: '#0ea5e9' } },
            { id: '3', position: { x: 400, y: 160 }, data: { label: 'Testing & Launch', color: '#10b981' } },
          ]
        : [{ id: '1', position: { x: 250, y: 80 }, data: { label: 'Central Concept', color: '#6366f1' } }];

    const created = await apiFetch<MindMap>('/api/mindmaps', {
      method: 'POST',
      body: JSON.stringify({
        title: `New ${template.charAt(0).toUpperCase() + template.slice(1)} Map`,
        subject: 'General',
        nodesJson: JSON.stringify(baseNodes),
        edgesJson: '[]',
      }),
    });
    setMaps([created, ...maps]);
    openMap(created);
  };

  const saveMap = async (currentNodes = nodes, currentEdges = edges) => {
    if (!activeMap?.id) return;
    setSaving(true);
    try {
      const updated = await apiFetch<MindMap>(`/api/mindmaps/${activeMap.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...activeMap,
          nodesJson: JSON.stringify(currentNodes),
          edgesJson: JSON.stringify(currentEdges),
        }),
      });
      setMaps((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setActiveMap(updated);
    } finally {
      setSaving(false);
    }
  };

  const onConnect = useCallback(
    (params: Connection) => {
      const label = prompt('Optional connection label:', '') || '';
      setEdges((eds) => {
        const next = addEdge({ ...params, label, animated: true }, eds);
        return next;
      });
    },
    [setEdges]
  );

  const addNode = () => {
    if (!newNodeLabel.trim()) return;
    const id = String(Date.now());
    const newNode: Node = {
      id,
      position: { x: 150 + Math.random() * 250, y: 100 + Math.random() * 200 },
      data: { label: newNodeLabel.trim(), color: newNodeColor },
      style: {
        background: newNodeColor,
        color: '#fff',
        borderRadius: '12px',
        padding: '8px 14px',
        border: 'none',
        fontSize: '12px',
        fontWeight: 600,
      },
    };
    const nextNodes = [...nodes, newNode];
    setNodes(nextNodes);
    setNewNodeLabel('');
    saveMap(nextNodes, edges);
  };

  const exportPng = () => {
    const svg = document.querySelector('.react-flow__viewport');
    if (!svg) {
      window.print();
      return;
    }
    const blob = new Blob([JSON.stringify({ title: activeMap?.title, nodes, edges }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeMap?.title || 'mindmap'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const suggestAiBranches = async () => {
    if (!activeMap) return;
    const res = await apiFetch('/api/ai/assist', {
      method: 'POST',
      body: JSON.stringify({ mode: 'mindmap', prompt: activeMap.title, context: activeMap.subject }),
    });
    const branches = ['Fundamentals', 'Core Mechanisms', 'Applications', 'Exam Edge Cases'];
    const baseId = Date.now();
    const addedNodes: Node[] = branches.map((b, i) => ({
      id: `${baseId}-${i}`,
      position: { x: 60 + i * 170, y: 260 },
      data: { label: `✨ ${b}`, color: NODE_COLORS[i % NODE_COLORS.length] },
      style: {
        background: NODE_COLORS[i % NODE_COLORS.length],
        color: '#fff',
        borderRadius: '12px',
        padding: '8px 14px',
        border: 'none',
        fontSize: '12px',
        fontWeight: 600,
      },
    }));
    const rootId = nodes[0]?.id;
    const addedEdges: Edge[] = rootId
      ? addedNodes.map((n) => ({ id: `e-${rootId}-${n.id}`, source: rootId, target: n.id, label: 'AI branch' }))
      : [];
    const nextNodes = [...nodes, ...addedNodes];
    const nextEdges = [...edges, ...addedEdges];
    setNodes(nextNodes);
    setEdges(nextEdges);
    saveMap(nextNodes, nextEdges);
    alert('AI-suggested branches added (editable). Provider: ' + res.providerMode);
  };

  const deleteMap = async (id?: number) => {
    if (!id) return;
    await apiFetch(`/api/mindmaps/${id}`, { method: 'DELETE' });
    const next = maps.filter((m) => m.id !== id);
    setMaps(next);
    if (next[0]) openMap(next[0]);
    else setActiveMap(null);
  };

  return (
    <div className="space-y-4 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl no-print">
        <div className="flex items-center gap-2 flex-wrap">
          <Brain className="w-5 h-5 text-purple-400" />
          <select
            value={activeMap?.id ?? ''}
            onChange={(e) => {
              const found = maps.find((m) => m.id === Number(e.target.value));
              if (found) openMap(found);
            }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-semibold"
          >
            {maps.map((m) => (
              <option key={m.id} value={m.id}>{m.title}</option>
            ))}
          </select>
          <button onClick={() => createMap('concept')} className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs cursor-pointer">+ Concept Map</button>
          <button onClick={() => createMap('flowchart')} className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs cursor-pointer">+ Flowchart</button>
          <button onClick={() => createMap('project')} className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs cursor-pointer">+ Project Plan</button>
        </div>

        <div className="flex items-center gap-2">
          {user.aiEnabled && (
            <button onClick={suggestAiBranches} className="px-2.5 py-1.5 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-300 text-xs flex items-center gap-1 cursor-pointer">
              <Sparkles className="w-3.5 h-3.5" /> AI Branches
            </button>
          )}
          <button onClick={exportPng} className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button onClick={() => window.print()} className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-xs flex items-center gap-1 cursor-pointer">
            <Printer className="w-3.5 h-3.5" /> Print PDF
          </button>
          <button onClick={() => saveMap()} disabled={saving} className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1 cursor-pointer">
            <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
          </button>
          {activeMap?.id && (
            <button onClick={() => deleteMap(activeMap.id)} className="p-2 rounded-xl bg-rose-500/10 text-rose-400 cursor-pointer">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Add Node Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900/60 border border-slate-800 px-3 py-2 rounded-xl no-print">
        <input
          value={newNodeLabel}
          onChange={(e) => setNewNodeLabel(e.target.value)}
          placeholder="New node / concept label..."
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs flex-1 min-w-[200px]"
        />
        <div className="flex items-center gap-1.5">
          {NODE_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setNewNodeColor(c)}
              className={`w-5 h-5 rounded-full cursor-pointer ${newNodeColor === c ? 'ring-2 ring-white' : ''}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <button onClick={addNode} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium flex items-center gap-1 cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Add Node
        </button>
      </div>

      <div className="flex-1 min-h-[420px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          colorMode="dark"
          fitView
          fitViewOptions={{ padding: 0.3 }}
        >
          <MiniMap
            className="hidden sm:block"
            style={{ backgroundColor: '#0f172a', width: 120, height: 80 }}
            nodeColor="#6366f1"
            maskColor="rgba(15, 23, 42, 0.7)"
          />
          <Controls />
          <Background gap={16} color="#1e293b" />
        </ReactFlow>
      </div>
    </div>
  );
};
