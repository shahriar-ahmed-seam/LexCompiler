import React, { useEffect, useState } from 'react';
import { prLabel } from '../prLabel';
import { AlertOctagon, CheckCircle2, Code, FileDiff, GitPullRequest, Lock, Sparkles, Terminal } from 'lucide-react';
import type {
  ArchitectureGraphNode,
  ClauseVerificationProof,
  RemediationPullRequest,
  TargetRepoFile,
} from '../../shared/types';
import { useRovingTabs } from './a11y/useRovingTabs';
import { DiffPanel } from './ide/DiffPanel';
import { EditorPanel } from './ide/EditorPanel';
import { PrBundlePanel } from './ide/PrBundlePanel';
import { RuntimePanel, type SandboxRuntimeReport } from './ide/RuntimePanel';
import { WitnessPanel } from './ide/WitnessPanel';

interface IdeRemediationDrawerProps {
  selectedNode: ArchitectureGraphNode;
  files: TargetRepoFile[];
  proofs: ClauseVerificationProof[];
  remediationPR: RemediationPullRequest | null;
  merkleAuditRoot: string;
  isApplyingPatch: boolean;
  onApplyNodePatch: (nodeId: string) => void;
  onApplyFullPR: () => void;
  onSaveFileEdit: (filePath: string, newContent: string) => void;
}

const TABS = ['DIFF_VIEW', 'LIVE_RUNTIME', 'LIVE_EDITOR', 'PROOF_WITNESS', 'FULL_PR'] as const;
type DrawerTab = (typeof TABS)[number];

export const IdeRemediationDrawer: React.FC<IdeRemediationDrawerProps> = ({
  selectedNode,
  files,
  proofs,
  remediationPR,
  merkleAuditRoot,
  isApplyingPatch,
  onApplyNodePatch,
  onApplyFullPR,
  onSaveFileEdit,
}) => {
  const [activeTab, setActiveTab] = useState<DrawerTab>('DIFF_VIEW');
  const [runtimeReport, setRuntimeReport] = useState<SandboxRuntimeReport | null>(null);
  const [runtimeDisabledReason, setRuntimeDisabledReason] = useState<string | null>(null);
  const [isRunningSandbox, setIsRunningSandbox] = useState(false);
  const prBlocked = remediationPR?.postPatchZ3Status !== 'SAT_COMPLIANT';
  const [githubEnabled, setGithubEnabled] = useState(false);
  const [githubMessage, setGithubMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/remediation/github')
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => setGithubEnabled(Boolean(d.enabled)))
      .catch(() => setGithubEnabled(false));
  }, []);

  const openGithubPr = async () => {
    setGithubMessage('Opening pull request…');
    const res = await fetch('/api/remediation/open-github-pr', { method: 'POST' });
    const data = (await res.json().catch(() => ({}))) as { url?: string; number?: number; error?: string };
    setGithubMessage(res.ok ? `Opened PR #${data.number}: ${data.url}` : data.error || 'GitHub PR creation failed.');
  };

  const fetchRuntimeSandbox = async () => {
    setIsRunningSandbox(true);
    try {
      const res = await fetch('/api/sandbox/verify-runtime');
      if (res.ok) {
        const data = await res.json();
        setRuntimeReport(data);
        setRuntimeDisabledReason(null);
      } else if (res.status === 403) {
        const data = await res.json().catch(() => ({}));
        if (data.disabled) {
          setRuntimeReport(null);
          setRuntimeDisabledReason(data.error || 'Runtime sandbox is disabled.');
        }
      }
    } finally {
      setIsRunningSandbox(false);
    }
  };

  useEffect(() => {
    fetchRuntimeSandbox();
  }, [merkleAuditRoot, selectedNode.status]);

  const selectedFile = files.find((f) => f.path === selectedNode.filePath) || files[0];
  const nodePatch = remediationPR?.filePatches.find((fp) => fp.nodeId === selectedNode.id || fp.filePath === selectedNode.filePath);

  // Offending locations for this node across all proofs
  const nodeOffendingLocations = proofs.flatMap((p) =>
    p.offendingLocations
      .filter((loc) => loc.nodeId === selectedNode.id || loc.filePath === selectedNode.filePath)
      .map((loc) => ({ ...loc, citation: p.citation }))
  );

  const isNodeViolated = selectedNode.status === 'VIOLATION';

  const selectTab = (tab: DrawerTab) => {
    setActiveTab(tab);
    if (tab === 'LIVE_RUNTIME') fetchRuntimeSandbox();
  };
  const tabs = useRovingTabs('ide-drawer', TABS, activeTab, selectTab);
  const tabClass = (tab: DrawerTab, activeColour: 'indigo' | 'emerald') =>
    `inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
      activeTab === tab
        ? activeColour === 'emerald'
          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          : 'bg-brand-50 text-brand-700 border border-brand-200'
        : 'text-ink-600 hover:text-ink-900'
    }`;

  return (
    <section aria-label="Remediation workbench" className="flex-1 flex flex-col min-h-0 bg-ink-50">
      {/* IDE Drawer Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-white border-b border-ink-200">
        <div className="flex items-center gap-2.5 min-w-0">
          {isNodeViolated ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
              <AlertOctagon className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
              Breaks a rule
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
              Keeps the rules
            </span>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-ink-900 truncate">
                {selectedNode.filePath}:{selectedNode.line}–{selectedNode.endLine}
              </span>
              <span className="text-xs text-brand-700 hidden md:inline">({selectedNode.astSummary})</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {nodePatch && (
            <button
              type="button"
              disabled={isApplyingPatch || prBlocked}
              title={prBlocked ? 'Blocked: the post-patch Z3 check did not pass' : undefined}
              onClick={() => onApplyNodePatch(selectedNode.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {isApplyingPatch ? 'Applying & Proving...' : `Fix ${selectedNode.filePath.split('/').pop()}`}
            </button>
          )}

          {remediationPR && (
            <button
              type="button"
              disabled={isApplyingPatch || prBlocked}
              title={prBlocked ? 'Blocked: the post-patch Z3 check did not pass' : undefined}
              onClick={onApplyFullPR}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-brand-700 hover:bg-brand-800 text-white transition-all cursor-pointer disabled:opacity-50"
            >
              <GitPullRequest className="w-3.5 h-3.5" aria-hidden="true" />
              Merge {prLabel(remediationPR)} ({remediationPR.filePatches.length} files)
            </button>
          )}

          {remediationPR && githubEnabled && (
            <button
              type="button"
              disabled={isApplyingPatch || prBlocked}
              onClick={openGithubPr}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold border border-ink-300 bg-white font-semibold text-ink-900 hover:border-ink-400 hover:bg-ink-50 transition-all cursor-pointer disabled:opacity-50"
            >
              <GitPullRequest className="w-3.5 h-3.5" aria-hidden="true" />
              Open GitHub PR
            </button>
          )}
          {githubMessage && (
            <span role="status" className="text-xs text-ink-700 max-w-xs truncate" title={githubMessage}>
              {githubMessage}
            </span>
          )}
        </div>
      </div>

      {/* IDE View Mode Tabs */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-white border-b border-ink-200">
        <div className="flex items-center gap-1" aria-label="Remediation views" {...tabs.tabListProps}>
          <button {...tabs.tabProps('DIFF_VIEW')} className={tabClass('DIFF_VIEW', 'indigo')}>
            <FileDiff className="w-3.5 h-3.5" aria-hidden="true" />
            Fix
          </button>
          <button {...tabs.tabProps('LIVE_RUNTIME')} className={tabClass('LIVE_RUNTIME', 'emerald')}>
            <Terminal className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
            Sandbox run
          </button>
          <button {...tabs.tabProps('LIVE_EDITOR')} className={tabClass('LIVE_EDITOR', 'indigo')}>
            <Code className="w-3.5 h-3.5" aria-hidden="true" />
            Source editor
          </button>
          <button {...tabs.tabProps('PROOF_WITNESS')} className={tabClass('PROOF_WITNESS', 'indigo')}>
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Z3 proof
          </button>
          <button {...tabs.tabProps('FULL_PR')} className={tabClass('FULL_PR', 'indigo')}>
            <GitPullRequest className="w-3.5 h-3.5" aria-hidden="true" />
            All fixes
          </button>
        </div>

        <div className="text-xs text-ink-600 hidden sm:block">
          Merkle Root: <span className="text-brand-700">{merkleAuditRoot.slice(0, 16)}…</span>
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3" {...tabs.panelProps(activeTab)}>
        {activeTab === 'DIFF_VIEW' && (
          <DiffPanel selectedNode={selectedNode} selectedFile={selectedFile} nodePatch={nodePatch} offendingLocations={nodeOffendingLocations} />
        )}
        {activeTab === 'LIVE_RUNTIME' && (
          <RuntimePanel runtimeReport={runtimeReport} runtimeDisabledReason={runtimeDisabledReason} isRunningSandbox={isRunningSandbox} onRerun={fetchRuntimeSandbox} />
        )}
        {activeTab === 'LIVE_EDITOR' && selectedFile && <EditorPanel file={selectedFile} onSave={onSaveFileEdit} />}
        {activeTab === 'PROOF_WITNESS' && <WitnessPanel proofs={proofs} />}
        {activeTab === 'FULL_PR' && <PrBundlePanel remediationPR={remediationPR} prBlocked={prBlocked} onApplyFullPR={onApplyFullPR} />}
      </div>
    </section>
  );
};
