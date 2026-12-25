import React from 'react';
import {
  Cpu,
  Database,
  FileCode2,
  Globe2,
  Layers,
  Server,
  Zap,
} from 'lucide-react';
import type {
  ArchitectureGraphEdge,
  ArchitectureGraphNode,
} from '../../shared/types';

interface ArchitectureGraphCanvasProps {
  nodes: ArchitectureGraphNode[];
  edges: ArchitectureGraphEdge[];
  selectedNodeId: string;
  activeClauseId: string;
  shockwaveActive: boolean;
  shockwaveStage: string | null;
  onSelectNode: (nodeId: string) => void;
  onQuickApplyNodePatch: (nodeId: string, e: React.MouseEvent) => void;
}

// Three columns, in percent of the canvas. cx/cy is the middle of the card, where edges meet.
const NODE_POSITIONS: Record<string, { x: number; y: number; cx: number; cy: number }> = {
  'node-fastapi-endpoint': { x: 2, y: 42, cx: 16.5, cy: 55 },
  'node-postgres-schema': { x: 35.5, y: 16, cx: 50, cy: 28 },
  'node-redis-worker': { x: 35.5, y: 44, cx: 50, cy: 56 },
  'node-ai-engine': { x: 35.5, y: 72, cx: 50, cy: 84 },
  'node-cross-border': { x: 69, y: 28, cx: 83.5, cy: 40 },
};

export const ArchitectureGraphCanvas: React.FC<ArchitectureGraphCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  activeClauseId,
  shockwaveActive,
  shockwaveStage,
  onSelectNode,
  onQuickApplyNodePatch,
}) => {

  const getNodeIcon = (role: ArchitectureGraphNode['nodeRole'], isViolation: boolean) => {
    const colorClass = isViolation ? 'text-rose-700' : 'text-emerald-800';
    switch (role) {
      case 'POSTGRES_SCHEMA':
        return <Database className={`w-4 h-4 ${colorClass}`} />;
      case 'FASTAPI_ENDPOINT':
        return <Server className={`w-4 h-4 ${colorClass}`} />;
      case 'REDIS_WORKER':
        return <Layers className={`w-4 h-4 ${colorClass}`} />;
      case 'AI_DECISION_ENGINE':
        return <Cpu className={`w-4 h-4 ${colorClass}`} />;
      case 'CROSS_BORDER_SYNC':
        return <Globe2 className={`w-4 h-4 ${colorClass}`} />;
      default:
        return <FileCode2 className={`w-4 h-4 ${colorClass}`} />;
    }
  };

  return (
    <div className="relative w-full h-[430px] bg-ink-50 border-b border-ink-200 overflow-hidden select-none">
      <div className="relative z-20 flex items-center justify-between border-b border-ink-200 bg-white px-4 py-2.5">
        <h2 className="text-sm font-semibold text-ink-900">Where personal data flows</h2>
        <div className="flex items-center gap-4 text-sm">
          <span className="inline-flex items-center gap-1.5 text-emerald-800">
            <span className="size-2.5 rounded-full bg-emerald-500" /> Keeps the rules
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-700">
            <span className="size-2.5 rounded-full bg-rose-500" /> Breaks a rule
          </span>
        </div>
      </div>

      {/* Shockwave Stage Banner when regulatory mutation is propagating */}
      {shockwaveStage && (
        <div className="absolute top-11 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-rose-50 border border-rose-300 text-rose-700 text-xs flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-amber-800" />
          <span>{shockwaveStage}</span>
        </div>
      )}

      {/* Animated Shockwave Rings */}
      {shockwaveActive && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
          <div className="w-72 h-72 rounded-full border-2 border-rose-300 bg-rose-50 animate-shockwave" />
          <div
            className="w-56 h-56 rounded-full border border-amber-300 animate-shockwave"
            style={{ animationDelay: '150ms' }}
          />
        </div>
      )}

      {/* SVG Data-Flow Edges Layer */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <marker
            id="arrow-crimson"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="4.5"
            markerHeight="4.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E" />
          </marker>
          <marker
            id="arrow-emerald"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="4.5"
            markerHeight="4.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
          </marker>
        </defs>

        {edges.map((edge) => {
          const src = NODE_POSITIONS[edge.source];
          const dst = NODE_POSITIONS[edge.target];
          if (!src || !dst) return null;

          const isEdgeViolated = edge.violatedClauseIds.length > 0;
          const isHighlightedByActiveClause =
            edge.violatedClauseIds.includes(activeClauseId);

          const midX = (src.cx + dst.cx) / 2;
          const pathD = `M ${src.cx} ${src.cy} C ${midX} ${src.cy}, ${midX} ${dst.cy}, ${dst.cx} ${dst.cy}`;

          return (
            <g key={edge.id}>
              <path
                d={pathD}
                fill="none"
                stroke={isEdgeViolated ? 'rgba(225, 29, 72, 0.12)' : 'rgba(16, 185, 129, 0.18)'}
                strokeWidth={isHighlightedByActiveClause ? 1.5 : 0.9}
              />
              <path
                d={pathD}
                fill="none"
                stroke={isEdgeViolated ? '#F43F5E' : '#10B981'}
                strokeWidth={isHighlightedByActiveClause ? 0.7 : 0.5}
                className="animate-edge-flow"
                markerEnd={isEdgeViolated ? 'url(#arrow-crimson)' : 'url(#arrow-emerald)'}
              />
            </g>
          );
        })}
      </svg>

      {/* Layer Column Headers */}
      <div className="absolute top-13 left-[2%] text-xs text-ink-600 pointer-events-none">
        Where data enters
      </div>
      <div className="absolute top-13 left-[35.5%] text-xs text-ink-600 pointer-events-none">
        Where it is stored and used
      </div>
      <div className="absolute top-13 left-[69%] text-xs text-ink-600 pointer-events-none">
        Where it leaves
      </div>

      {/* Interactive Architecture Nodes */}
      {nodes.map((node) => {
        const pos = NODE_POSITIONS[node.id] || { x: 10, y: 10 };
        const isViolation = node.status === 'VIOLATION';
        const isSelected = node.id === selectedNodeId;

        return (
          <div
            key={node.id}
            onClick={() => onSelectNode(node.id)}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className={`absolute z-10 w-[29%] rounded-lg p-2.5 cursor-pointer transition-all duration-200 border ${
              isViolation
                ? isSelected
                  ? 'bg-white border-rose-500 ring-2 ring-rose-200'
                  : 'bg-white border-rose-300 hover:border-rose-500'
                : isSelected
                ? 'bg-white border-emerald-500 ring-2 ring-emerald-200'
                : 'bg-white border-emerald-200 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {getNodeIcon(node.nodeRole, isViolation)}
              <span className="truncate text-sm font-semibold text-ink-900">{node.label}</span>
            </div>
            <div className="mt-0.5 truncate font-mono text-xs text-ink-600">
              {node.filePath}:{node.line}
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-sm">
              {isViolation ? (
                <>
                  <span className="truncate font-semibold text-rose-700">
                    Breaks {node.violatedClauseIds.length} rule{node.violatedClauseIds.length > 1 ? 's' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => onQuickApplyNodePatch(node.id, e)}
                    className="shrink-0 cursor-pointer rounded border border-ink-300 bg-white px-2 font-semibold leading-6 text-ink-900 hover:border-ink-400 hover:bg-ink-50"
                    title="Apply the Z3-verified patch to this file"
                  >
                    Fix
                  </button>
                </>
              ) : (
                <span className="font-semibold text-emerald-800">Proved compliant</span>
              )}
            </div>
          </div>
        );
      })}

    </div>
  );
};
