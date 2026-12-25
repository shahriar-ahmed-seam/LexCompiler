import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Flame,
  Globe,
  Play,
  Radio,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type {
  ClauseVerificationProof,
  LegalClause,
  LiveRegulatoryFeedItem,
  RegulatoryMutationPreset,
} from '../../shared/types';
import { canIngestFeedItem } from '../feedIngest';

interface LegalCompilerPaneProps {
  clauses: LegalClause[];
  proofs: ClauseVerificationProof[];
  activeClauseId: string;
  mutationPresets: RegulatoryMutationPreset[];
  liveFeedItems: LiveRegulatoryFeedItem[];
  isCompiling: boolean;
  onSelectClause: (clauseId: string) => void;
  onCompileCustomProse: (clauseId: string, newProse: string) => void;
  onTriggerMutationPreset: (presetId: string) => void;
  onIngestLiveFeedItem: (item: LiveRegulatoryFeedItem) => void;
}

export const LegalCompilerPane: React.FC<LegalCompilerPaneProps> = ({
  clauses,
  proofs,
  activeClauseId,
  mutationPresets,
  liveFeedItems,
  isCompiling,
  onSelectClause,
  onCompileCustomProse,
  onTriggerMutationPreset,
  onIngestLiveFeedItem,
}) => {
  const activeClause = clauses.find((c) => c.id === activeClauseId) || clauses[0];
  const activeProof = proofs.find((p) => p.clauseId === activeClause?.id);

  const [draftProse, setDraftProse] = useState(activeClause?.rawLegalText || '');
  const [compilerTab, setCompilerTab] = useState<'DEONTIC' | 'SMT_Z3' | 'OPA_REGO' | 'AST_QUERY'>(
    'SMT_Z3'
  );
  const [showLiveFeed, setShowLiveFeed] = useState(false);

  useEffect(() => {
    if (activeClause) {
      setDraftProse(activeClause.rawLegalText);
    }
  }, [activeClause?.id, activeClause?.rawLegalText]);

  if (!activeClause) return null;

  const isDirty = draftProse.trim() !== activeClause.rawLegalText.trim();

  return (
    <div className="flex flex-col h-full bg-white border-r border-ink-200">
      {/* Section Header: Statute & Contract Selector Tabs */}
      <div className="px-4 pt-3 pb-2 bg-white border-b border-ink-200">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-800" />
            <h2 className="text-xs font-semibold text-ink-900">
              The law or contract
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowLiveFeed(!showLiveFeed)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs border transition-colors ${
              showLiveFeed
                ? 'bg-brand-50 border-brand-300 text-brand-700'
                : 'bg-ink-100 hover:bg-ink-100 border-ink-200 text-ink-700'
            }`}
          >
            <Radio className="w-3 h-3 text-emerald-800 " />
            EUR-Lex / Federal Register Feed ({liveFeedItems.length})
          </button>
        </div>

        {/* Statute Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {clauses.map((clause) => {
            const proof = proofs.find((p) => p.clauseId === clause.id);
            const isUnsat = proof?.status === 'UNSAT_VIOLATION';
            const isActive = clause.id === activeClause.id;

            return (
              <button
                key={clause.id}
                type="button"
                onClick={() => onSelectClause(clause.id)}
                className={`text-left p-2 rounded-md border transition-all ${
                  isActive
                    ? isUnsat
                      ? 'bg-rose-50 border-rose-300 text-ink-900'
                      : 'bg-emerald-50 border-emerald-300 text-ink-900'
                    : 'bg-white hover:bg-ink-100 border-ink-200 text-ink-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-xs font-bold truncate text-ink-900">
                    {clause.citation.split('/')[0].trim()}
                  </span>
                  {isUnsat ? (
                    <span className="px-1 py-0.2 rounded text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      UNSAT
                    </span>
                  ) : (
                    <span className="px-1 py-0.2 rounded text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      SAT
                    </span>
                  )}
                </div>
                <div className="text-xs text-ink-600 truncate">{clause.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible Live EUR-Lex / Federal Register Feed Drawer */}
      {showLiveFeed && (
        <div className="p-3 bg-brand-50 border-b border-brand-200 space-y-2 max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between text-xs text-brand-700 font-medium">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-brand-700" />
              Live Statutory Stream (EUR-Lex Official Journal & U.S. Federal Register API)
            </span>
            <button
              type="button"
              onClick={() => setShowLiveFeed(false)}
              className="text-xs text-ink-600 hover:text-ink-900"
            >
              Close ✕
            </button>
          </div>
          {liveFeedItems.map((item) => (
            <div
              key={item.id}
              className="p-2.5 rounded bg-white border border-ink-200 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded text-xs bg-brand-50 text-brand-700 border border-brand-200">
                    {item.source} · {item.documentNumber}
                  </span>
                  {item.illustrative && (
                    <span
                    title="Demo text: not (or not only) the official publication"
                    className="px-1.5 py-0.5 rounded text-xs bg-amber-50 text-amber-800 border border-amber-200"
                  >
                    ILLUSTRATIVE
                  </span>
                  )}
                </span>
                <span className="text-xs text-ink-600">
                  {item.publicationDate}
                </span>
              </div>
              <div className="text-xs font-semibold text-ink-900">{item.title}</div>
              <p className="text-xs text-ink-600 line-clamp-2 font-legal">{item.excerpt}</p>
              <div className="flex items-center justify-between pt-1">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-brand-700 hover:underline inline-flex items-center gap-1"
                >
                  Official Statute Source <ExternalLink className="w-2.5 h-2.5" />
                </a>
                {canIngestFeedItem(item) ? (
                  <button
                    type="button"
                    onClick={() => {
                      onIngestLiveFeedItem(item);
                      setShowLiveFeed(false);
                    }}
                    className="px-2 py-0.5 rounded text-xs font-semibold bg-brand-700 hover:bg-brand-800 text-white"
                  >
                    Ingest & Compile Statute
                  </button>
                ) : (
                  <span className="text-xs text-ink-600">
                    Change notice: review the affected clauses
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Active Legal Document Editor & Live Mutation Trigger */}
      <div className="p-4 border-b border-ink-200 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                {activeClause.citation}
              </span>
              <span className="px-2 py-0.5 rounded text-xs bg-ink-100 text-ink-700 border border-ink-200">
                {activeClause.deontic.modality} · {activeClause.deontic.deonticOperatorSymbol}
              </span>
              <span className="text-xs text-ink-600">
                {activeClause.version}
              </span>
              {activeClause.illustrative && (
                <span
                  title="Built-in demo paraphrase: numeric thresholds are scenario parameters, not wording from the cited law"
                  className="px-2 py-0.5 rounded text-xs bg-amber-50 text-amber-800 border border-amber-200"
                >
                  ILLUSTRATIVE
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-ink-900 mt-1">{activeClause.title}</h3>
          </div>
        </div>

        {/* Live Editable Legal Prose Box */}
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-600 mb-1.5">
            <span className="inline-flex items-center gap-1">
              <Edit3 className="w-3 h-3 text-amber-800" />
              Clause text, in English or বাংলা
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const banglaClause =
                    'ধারা ৪.২ (বাংলাদেশ ব্যাংক আইসিটি নিরাপত্তা নীতিমালা ও সাইবার নিরাপত্তা আইন / Bangladesh Bank ICT Guideline §4.2): গ্রাহকের সকল ব্যক্তিগত ও আর্থিক তথ্য (PII/PHI) অবশ্যই টেন্যান্ট-আইসোলেটেড KMS কী (tenant-isolated keys) দ্বারা এনক্রিপ্টেড থাকতে হবে এবং ৪৮ ঘণ্টা (48 hours)-এর মধ্যে ডাটাবেস ও ক্যাশ থেকে সম্পূর্ণরূপে মুছে ফেলতে হবে।';
                  setDraftProse(banglaClause);
                  onCompileCustomProse(activeClause.id, banglaClause);
                }}
                className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer transition-colors"
                title="Compile Bangladesh Bank ICT Guideline in Bangla (৪৮ ঘণ্টা / 48h + Tenant KMS)"
              >
                বাংলা (BD Bank ICT §4.2 · ৪৮ ঘণ্টা)
              </button>
              {isDirty && (
                <span className="text-amber-800 font-semibold ">
                  ● Uncompiled Edit
                </span>
              )}
            </div>
          </div>
          <textarea
            value={draftProse}
            onChange={(e) => setDraftProse(e.target.value)}
            rows={4}
            aria-label="Editable Statutory or Contractual Prose"
            className="w-full rounded-lg bg-ink-50 border border-ink-200 focus:border-amber-300 focus:outline-none p-3 text-sm leading-relaxed text-ink-900 font-legal resize-y "
          />

          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
            {/* Extracted Deontic Parameter Badges */}
            <div className="flex flex-wrap items-center gap-1.5">
              {activeClause.deontic.extractedParameters.maxRetentionHours !== undefined && (
                <span className="px-2 py-0.5 rounded text-xs bg-brand-50 text-brand-700 border border-brand-200">
                  max_ttl: {activeClause.deontic.extractedParameters.maxRetentionHours}h (
                  {activeClause.deontic.extractedParameters.maxRetentionDays}d)
                </span>
              )}
              {activeClause.deontic.extractedParameters.requiresTenantIsolatedKeys !==
                undefined && (
                <span className="px-2 py-0.5 rounded text-xs bg-amber-50 text-amber-800 border border-amber-200">
                  tenant_isolated_kms:{' '}
                  {String(activeClause.deontic.extractedParameters.requiresTenantIsolatedKeys)}
                </span>
              )}
              {activeClause.deontic.extractedParameters.minAiConfidenceThreshold !==
                undefined && (
                <span className="px-2 py-0.5 rounded text-xs bg-brand-50 text-brand-700 border border-brand-200">
                  min_ai_confidence:{' '}
                  {Math.round(
                    activeClause.deontic.extractedParameters.minAiConfidenceThreshold * 100
                  )}
                  %
                </span>
              )}
              {activeClause.deontic.extractedParameters.allowedDataRegions && (
                <span className="px-2 py-0.5 rounded text-xs bg-brand-50 text-brand-700 border border-brand-200">
                  regions: {activeClause.deontic.extractedParameters.allowedDataRegions.join(', ')}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isCompiling}
              onClick={() => onCompileCustomProse(activeClause.id, draftProse)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-brand-700 hover:bg-brand-800 text-white transition-all cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {isCompiling ? 'Checking…' : 'Check the code against this'}
            </button>
          </div>
        </div>

        {/* Quick Regulatory Mutation Scenarios Strip */}
        <div className="pt-1">
          <div className="text-xs text-ink-600 mb-1.5 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-rose-700" />
            Try a change to the law
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {mutationPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onTriggerMutationPreset(preset.id)}
                className="text-left p-2 rounded border border-ink-200 hover:border-amber-300 bg-white hover:bg-ink-100 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-xs font-bold text-amber-800 group-hover:text-amber-800 truncate">
                    {preset.badge}
                  </span>
                  <span className="text-xs text-ink-600">
                    {preset.blastRadiusNodeIds.length} nodes
                  </span>
                </div>
                <div className="text-xs font-medium text-ink-900 line-clamp-1">
                  {preset.name}
                </div>
                <div className="text-xs text-ink-600 truncate mt-0.5">
                  {preset.parameterDiffSummary}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Half of Left Pane: Compiled Neuro-Symbolic Formal Logic & Z3 SMT-LIB2 Inspector */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Compiler Sub-Tabs */}
        <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-ink-200">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCompilerTab('SMT_Z3')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                compilerTab === 'SMT_Z3'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              Z3 SMT-LIB2 + Unsat Core
            </button>
            <button
              type="button"
              onClick={() => setCompilerTab('DEONTIC')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                compilerTab === 'DEONTIC'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              Deontic Logic IR
            </button>
            <button
              type="button"
              onClick={() => setCompilerTab('OPA_REGO')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                compilerTab === 'OPA_REGO'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              OPA Rego Policy
            </button>
            <button
              type="button"
              onClick={() => setCompilerTab('AST_QUERY')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                compilerTab === 'AST_QUERY'
                  ? 'bg-brand-50 text-brand-700 border border-brand-200'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              Tree-sitter AST Query
            </button>
          </div>

          {activeProof && (
            <span className="text-xs text-ink-600">
              Z3 Time: <strong className="text-ink-900">{activeProof.z3SolveTimeMs} ms</strong>
            </span>
          )}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {compilerTab === 'SMT_Z3' && activeProof && (
            <>
              {/* UNSAT Core Banner */}
              {activeProof.status === 'UNSAT_VIOLATION' ? (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-700" />
                      Z3 UNSAT CORE EXTRACTED (MATHEMATICAL CONTRADICTION)
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-rose-50 text-rose-700">
                      check-sat → unsat
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeProof.unsatCoreAssertions.map((core) => (
                      <span
                        key={core}
                        className="px-2 py-0.5 rounded text-xs bg-rose-50 text-rose-700 border border-rose-200"
                      >
                        ! {core}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                    Proved by Z3: the code keeps this rule
                  </span>
                  <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800">
                    check-sat → sat
                  </span>
                </div>
              )}

              {/* SMT-LIB2 Code Block */}
              <div>
                <div className="text-xs text-ink-600 mb-1">
                  Executed SMT-LIB2 Formal Specification (Statute Axioms ∧ Extracted AST Facts):
                </div>
                <pre className="p-3 rounded-lg bg-ink-50 border border-ink-200 text-xs font-mono text-brand-700 overflow-x-auto leading-relaxed">
                  {activeProof.smtLib2Executed}
                </pre>
              </div>
            </>
          )}

          {compilerTab === 'DEONTIC' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-ink-50 border border-ink-200 space-y-2">
                <div className="text-xs text-amber-800">
                  Modal Deontic Formula
                </div>
                <div className="text-xs text-ink-900 bg-ink-100 p-2.5 rounded border border-ink-200">
                  {activeClause.compiled.deonticFormula}
                </div>
                <div className="text-xs text-brand-700 pt-1">
                  First-Order Predicate Logic
                </div>
                <div className="text-xs text-ink-900 bg-ink-100 p-2.5 rounded border border-ink-200">
                  {activeClause.compiled.firstOrderLogic}
                </div>
              </div>

              {activeProof && (
                <div className="p-3 rounded-lg bg-ink-50 border border-ink-200 space-y-2">
                  <div className="text-xs text-ink-600">
                    Step-by-Step Neuro-Symbolic Deduction Trace
                  </div>
                  {activeProof.formalProofSteps.map((step) => (
                    <div
                      key={step.stepNumber}
                      className="p-2 rounded bg-ink-100 border border-ink-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs text-brand-700">
                        <span>
                          Step {step.stepNumber}: {step.ruleName}
                        </span>
                      </div>
                      <div className="text-xs text-ink-900 bg-ink-50 p-1.5 rounded">
                        {step.formula}
                      </div>
                      <div className="text-xs text-ink-600">{step.justification}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {compilerTab === 'OPA_REGO' && activeProof && (
            <div className="space-y-3">
              {activeProof.opaRegoTriggeredDenials.length > 0 && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 space-y-1">
                  <div className="text-xs font-bold text-rose-700">
                    Triggered OPA Rego Deny Rules ({activeProof.opaRegoTriggeredDenials.length}):
                  </div>
                  {activeProof.opaRegoTriggeredDenials.map((msg, i) => (
                    <div key={i} className="text-xs text-rose-700">
                      • {msg}
                    </div>
                  ))}
                </div>
              )}
              <pre className="p-3 rounded-lg bg-ink-50 border border-ink-200 text-xs font-mono text-emerald-800 overflow-x-auto leading-relaxed">
                {activeClause.compiled.opaRegoRule}
              </pre>
            </div>
          )}

          {compilerTab === 'AST_QUERY' && (
            <div className="space-y-2">
              <div className="text-xs text-ink-600">
                Polyglot Tree-sitter / Compiler AST S-Expression Query matching SQL DDL, Python 3
                AST, and TypeScript AST nodes:
              </div>
              <pre className="p-3 rounded-lg bg-ink-50 border border-ink-200 text-xs font-mono text-amber-800 overflow-x-auto leading-relaxed">
                {activeClause.compiled.astPatternQuery}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
