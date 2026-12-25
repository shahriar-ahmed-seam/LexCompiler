import React, { useState } from 'react';
import {
  Database,
  Layers,
  Network,
  Search,
  Sparkles,
} from 'lucide-react';
import type { RagQueryExecutionReport } from '../../shared/types';

interface HybridRagStudioProps {
  initialReport: RagQueryExecutionReport | null;
}

const SAMPLE_RAG_QUERIES = [
  'Which SQL tables and Python endpoints violate GDPR Art. 17 72-hour retention and tenant-isolated KMS encryption?',
  'Where does the FastAPI service leak unredacted SSN or clinical diagnosis PHI to stdout logs under HIPAA §164.312(b)?',
  'Does the TypeScript AI credit triage model enforce the EU AI Act Article 14 85% confidence human oversight gate?',
  'Which replication service violates GDPR Chapter V Article 44 sovereign EEA data residency?',
];

export const HybridRagStudio: React.FC<HybridRagStudioProps> = ({ initialReport }) => {
  const [query, setQuery] = useState(SAMPLE_RAG_QUERIES[0]);
  const [ragReport, setRagReport] = useState<RagQueryExecutionReport | null>(initialReport);
  const [isSearching, setIsSearching] = useState(false);

  const handleRunQuery = async (customQuery?: string) => {
    const q = customQuery ?? query;
    setQuery(q);
    setIsSearching(true);
    try {
      const res = await fetch('/api/rag/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, topK: 5 }),
      });
      if (res.ok) {
        const data = (await res.json()) as RagQueryExecutionReport;
        setRagReport(data);
      }
    } finally {
      setIsSearching(false);
    }
  };

  if (!ragReport) return null;

  return (
    <div className="p-6 space-y-5 w-full">
      {/* Top RAG Architecture Badges */}
      <div className="p-4 rounded-lg bg-white border border-ink-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-brand-700" />
              Hybrid RAG: Dense Vectors + BM25 + Graph Walk, Fused with RRF
            </h2>
            <p className="text-xs text-ink-600 mt-0.5">
              Vector DB: {ragReport.vectorDbBackend} · Graph DB: {ragReport.graphDbBackend}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
              Heuristic score: {(ragReport.ragasMetrics.overallRagasScore * 100).toFixed(1)}%
            </span>
            <span className="px-2.5 py-1 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Latency: {ragReport.latencyMs} ms
            </span>
          </div>
        </div>

        {/* Active Retrieval Techniques Pills */}
        <div className="flex flex-wrap gap-1.5">
          {ragReport.techniquesExecuted.map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 rounded text-xs bg-brand-50 text-brand-700 border border-brand-200"
            >
              ✓ {tech}
            </span>
          ))}
        </div>

        {/* Search Input Bar */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask any cross-cutting legal-to-AST question..."
            className="flex-1 rounded-lg bg-ink-50 border border-ink-200 px-3.5 py-2 text-xs text-ink-900 focus:border-brand-300 focus:outline-none"
          />
          <button
            type="button"
            disabled={isSearching}
            onClick={() => handleRunQuery()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-brand-700 hover:bg-brand-800 text-white cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            {isSearching ? 'Retrieving...' : 'Execute Hybrid + Graph RAG'}
          </button>
        </div>

        {/* Preset Query Chips */}
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_RAG_QUERIES.map((sq, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleRunQuery(sq)}
              className="text-left px-2.5 py-1 rounded text-xs bg-ink-100 hover:bg-ink-100 text-ink-700 border border-ink-200 cursor-pointer truncate max-w-md"
            >
              Q{i + 1}: {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Query expansion and retrieval scores */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-4 rounded-lg bg-white border border-ink-200 space-y-2.5">
          <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Query Rewrite and Expansion with the Matching Clause's SMT Text
          </div>
          <div className="text-xs text-ink-700 bg-ink-50 p-2.5 rounded border border-ink-200">
            <span className="text-brand-700">Deontic Query Rewrite:</span>{' '}
            {ragReport.rewrittenDeonticQuery}
          </div>
          <div className="text-xs text-emerald-800 bg-ink-50 p-2.5 rounded border border-ink-200">
            <span className="text-amber-800">SMT expansion:</span>{' '}
            {ragReport.hydeHypotheticalFormalQuery}
          </div>
          <div className="p-3 rounded-lg bg-brand-50 border border-brand-200 text-xs text-ink-900 leading-relaxed">
            <strong className="text-brand-700">
              Grounded answer:{' '}
            </strong>
            {ragReport.synthesizedNeuroSymbolicAnswer}
          </div>
        </div>

        {/* Retrieval scores */}
        <div className="lg:col-span-5 p-4 rounded-lg bg-white border border-ink-200 space-y-3">
          <div className="text-xs font-bold text-emerald-800">
            Retrieval Scores (against category-derived labels)
          </div>
          <div className="space-y-2">
            {[
              { label: 'Faithfulness (cited sources found in the retrieved text)', val: ragReport.ragasMetrics.faithfulness },
              { label: 'Deontic Alignment with Z3 Proof', val: ragReport.ragasMetrics.deonticAlignmentScore },
              { label: 'Context Recall (Statute + AST)', val: ragReport.ragasMetrics.contextRecall },
              { label: 'Answer Relevance', val: ragReport.ragasMetrics.answerRelevance },
              { label: 'Context Precision', val: ragReport.ragasMetrics.contextPrecision },
            ].map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-700">{m.label}</span>
                  <span className="text-emerald-800 font-bold">{(m.val * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-ink-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${m.val * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Retrieved Contextual RAG Chunks + Knowledge Graph Triples */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-xs font-bold text-ink-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-700" />
            Retrieved Anthropic-Style Contextual Chunks (Reranked via Dense + BM25 + Graph RRF)
          </h3>

          {ragReport.retrievedChunks.map((item, idx) => (
            <div
              key={item.chunk.chunkId}
              className="p-3.5 rounded-lg bg-white border border-ink-200 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200">
                    Rank #{idx + 1} · {item.chunk.sourceType}
                  </span>
                  <span className="text-xs font-bold text-ink-900">
                    {item.chunk.citationOrPath}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-xs bg-amber-50 text-amber-800 border border-amber-200">
                    {item.chunk.chunkStrategy}
                  </span>
                </div>

                <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Rerank: {item.crossEncoderRerankScore} · {item.cragVerdict}
                </span>
              </div>

              {/* Anthropic Contextual Prefix Highlight */}
              <div className="p-2 rounded bg-brand-50 border border-brand-200 text-xs text-brand-700">
                {item.chunk.anthropicContextualPrefix}
              </div>

              {/* Raw Chunk Content */}
              <pre className="p-2.5 rounded bg-ink-50 border border-ink-200 text-xs font-mono text-ink-900 overflow-x-auto whitespace-pre-wrap">
                {item.chunk.rawChunkText}
              </pre>

              {/* Hybrid Scoring Breakdown */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-600 pt-1">
                <span>pgvector Cosine: {item.denseVectorScore}</span>
                <span>BM25 Sparse: {item.bm25KeywordScore}</span>
                <span>Graph RAG 2-Hop Boost: +{item.graphTraversalBoost}</span>
                <span className="text-brand-700 font-semibold">
                  Hybrid RRF: {item.rrfHybridScore}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Graph triples reached by the walk */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-ink-900 flex items-center gap-2">
            <Network className="w-4 h-4 text-emerald-800" />
            Graph Triples Reached ({ragReport.graphDbBackend})
          </h3>

          <div className="space-y-2.5">
            {ragReport.matchedGraphTriples.map((tr) => (
              <div
                key={tr.id}
                className="p-3 rounded-lg bg-white border border-ink-200 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-amber-800 font-semibold">{tr.subject}</span>
                  <span className="px-1.5 py-0.5 rounded bg-brand-50 text-brand-700">
                    —[{tr.predicate}]→
                  </span>
                  <span className="text-emerald-800 font-semibold truncate max-w-[180px]">
                    {tr.object}
                  </span>
                </div>
                <pre className="p-2 rounded bg-ink-50 text-xs font-mono text-ink-600 overflow-x-auto">
                  {tr.cypherQuerySnippet}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
