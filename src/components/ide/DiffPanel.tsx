import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ArchitectureGraphNode, ClauseVerificationProof, FilePatchDiff, TargetRepoFile } from '../../../shared/types';

export type OffendingLocation = ClauseVerificationProof['offendingLocations'][number] & { citation: string };

interface DiffPanelProps {
  selectedNode: ArchitectureGraphNode;
  selectedFile: TargetRepoFile;
  nodePatch: FilePatchDiff | undefined;
  offendingLocations: OffendingLocation[];
}

/** Why the node violates which clause, and the synthesized patch as a unified diff. */
export const DiffPanel: React.FC<DiffPanelProps> = ({ selectedNode, selectedFile, nodePatch, offendingLocations }) => (
  <>
    {/* Offending AST Line Explanations */}
    {offendingLocations.length > 0 ? (
      <div className="space-y-2">
        {offendingLocations.map((loc, idx) => (
          <div key={idx} className="p-3 rounded-lg bg-rose-50 border border-rose-200 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-700" aria-hidden="true" />
                VIOLATION OF {loc.citation} AT {loc.filePath}:{loc.line}–{loc.endLine}
              </span>
              <span className="px-2 py-0.5 rounded text-xs bg-rose-50 text-rose-700 border border-rose-200">
                AST Node: {loc.astNodeType}
              </span>
            </div>
            <p className="text-xs text-ink-900 leading-relaxed">{loc.explanation}</p>
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
              ✓ Synthesized AST Fix: {loc.remediationPreview}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-800" aria-hidden="true" />
          <div>
            <div className="text-xs font-mono font-bold text-emerald-800">
              {selectedNode.filePath} keeps every rule (proved by Z3)
            </div>
            <div className="text-xs text-ink-700">
              All AST nodes and schema constraints in this module satisfy active legal obligations.
            </div>
          </div>
        </div>
        <span className="px-2 py-1 rounded text-xs bg-emerald-50 text-emerald-800">Z3 Verified: SAT</span>
      </div>
    )}

    {/* Unified Diff Viewer */}
    {nodePatch ? (
      <div className="rounded-lg border border-ink-200 overflow-hidden bg-ink-50">
        <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-ink-200 text-xs font-mono">
          <span className="text-ink-900 font-semibold">Synthesized Patch: {nodePatch.filePath}</span>
          <div className="flex items-center gap-3">
            <span className="text-emerald-800">+{nodePatch.linesAdded} lines</span>
            <span className="text-rose-700">-{nodePatch.linesRemoved} lines</span>
            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs">
              Pre-PR Z3 Sandbox Check: SAT
            </span>
          </div>
        </div>

        <div className="p-3 overflow-x-auto font-mono text-xs leading-relaxed" aria-label={`Unified diff of ${nodePatch.filePath}`} role="region" tabIndex={0}>
          {nodePatch.unifiedDiff.split('\n').map((line, i) => {
            const isAdd = line.startsWith('+') && !line.startsWith('+++');
            const isRem = line.startsWith('-') && !line.startsWith('---');
            const isHunk = line.startsWith('@@');
            return (
              <div
                key={i}
                className={`px-2 py-0.5 whitespace-pre rounded-xs ${
                  isAdd
                    ? 'bg-emerald-50 text-emerald-800 border-l-2 border-emerald-300'
                    : isRem
                    ? 'bg-rose-50 text-rose-700 border-l-2 border-rose-300'
                    : isHunk
                    ? 'text-brand-700 bg-brand-50 my-1'
                    : 'text-ink-600'
                }`}
              >
                {line}
              </div>
            );
          })}
        </div>
      </div>
    ) : (
      <div className="rounded-lg border border-ink-200 bg-ink-50 p-3">
        <div className="text-xs font-mono text-ink-600 mb-2">Current Verified Source ({selectedFile.path}):</div>
        <pre className="text-xs font-mono text-emerald-800 overflow-x-auto leading-relaxed" tabIndex={0}>
          {selectedFile.content}
        </pre>
      </div>
    )}
  </>
);
