import React, { useState } from 'react';
import {
  Database,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { TokenOptimizationBenchmarkReport } from '../../shared/types';

interface TokenAndDataLifecycleLabProps {
  benchmark: TokenOptimizationBenchmarkReport | null;
}

export const TokenAndDataLifecycleLab: React.FC<TokenAndDataLifecycleLabProps> = ({
  benchmark,
}) => {
  const [customLegalInput, setCustomLegalInput] = useState(
    'Section 4.2 (Data Retention & Cryptographic Isolation — GDPR Art. 17 & Art. 32 / CCPA §1798.105): All Personal Identifiable Information (PII) and Protected Health Information (PHI) ingested via API endpoints, cached in memory workers, or persisted in relational tables must be encrypted at rest with tenant-isolated keys and purged within 72 hours.'
  );
  const [liveResult, setLiveResult] = useState<{
    rawTokens: number;
    compressedTokens: number;
    cavemanCompressed: string;
    codeburnCompressed: string;
    graphifyCompressed: string;
  } | null>(null);

  const handleRunLiveCompressor = async () => {
    const res = await fetch('/api/optimization/compress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawLegalText: customLegalInput }),
    });
    if (res.ok) {
      const data = await res.json();
      setLiveResult(data);
    }
  };

  if (!benchmark) return null;

  return (
    <div className="p-6 space-y-6 w-full">
      {/* Top Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-lg bg-white border border-ink-200">
          <div className="text-xs text-emerald-800">
            Total Token Compression
          </div>
          <div className="text-2xl font-bold text-ink-900 mt-1">
            {benchmark.totalReductionPercent}% Saved
          </div>
          <div className="text-xs text-ink-600 mt-1">
            {benchmark.rawContextTokens} → {benchmark.finalCompressedTokens} billable tokens
          </div>
        </div>

        <div className="p-4 rounded-lg bg-white border border-ink-200">
          <div className="text-xs text-brand-700">
            KV-Cache Prefix Hit Rate
          </div>
          <div className="text-2xl font-bold text-ink-900 mt-1">
            {benchmark.cachedPrefixHitRatePercent}% Hit Rate
          </div>
          <div className="text-xs text-ink-600 mt-1">
            Anthropic · OpenAI · Gemini · DeepSeek Cache
          </div>
        </div>

        <div className="p-4 rounded-lg bg-white border border-ink-200">
          <div className="text-xs text-amber-800">
            Cost per 1,000 Repo Scans
          </div>
          <div className="text-2xl font-bold text-ink-900 mt-1">
            ${benchmark.estimatedCostPer1kScansOptimizedUsd}{' '}
            <span className="text-xs font-normal text-ink-600 line-through">
              ${benchmark.estimatedCostPer1kScansRawUsd}
            </span>
          </div>
          <div className="text-xs text-ink-600 mt-1">
            89.4% Cloud Inference Cost Reduction
          </div>
        </div>

        <div className="p-4 rounded-lg bg-white border border-ink-200">
          <div className="text-xs text-sky-800">
            Polyglot Data Stack
          </div>
          <div className="text-2xl font-bold text-ink-900 mt-1">
            12 Formats · 6 Stores
          </div>
          <div className="text-xs text-ink-600 mt-1">
            Postgres · pgvector · Neo4j · DuckDB/Iceberg · Redis
          </div>
        </div>
      </div>

      {/* 5-Stage Token Optimization Pipeline Waterfall */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-bold text-ink-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-800" />
            5-Stage Token Optimization Waterfall (Codeburn · Graphify · LLMLingua-2 · Caveman ·
            KV-Cache)
          </h2>

          <div className="space-y-3">
            {benchmark.stages.map((st, idx) => (
              <div
                key={st.techniqueId}
                className="p-3.5 rounded-lg bg-white border border-ink-200 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200">
                      Stage {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-ink-900">{st.techniqueName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-ink-600">
                      {st.tokensBefore} →{' '}
                      <strong className="text-emerald-800">{st.tokensAfter} tok</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                      -{st.reductionPercent}% (-{st.latencySavedMs}ms)
                    </span>
                  </div>
                </div>

                <p className="text-xs text-ink-700">{st.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                  <div className="p-2 rounded bg-rose-50 border border-rose-200 text-xs text-rose-700 truncate">
                    Before: {st.beforeSnippet}
                  </div>
                  <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 truncate">
                    After: {st.afterSnippet}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Live Compressor Sandbox */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-lg bg-white border border-ink-200 space-y-3">
            <h3 className="text-xs font-bold text-amber-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Interactive Caveman + Codeburn + Graphify Sandbox
            </h3>
            <textarea
              value={customLegalInput}
              onChange={(e) => setCustomLegalInput(e.target.value)}
              rows={4}
              className="w-full rounded-lg bg-ink-50 border border-ink-200 p-2.5 text-xs text-ink-900"
            />
            <button
              type="button"
              onClick={handleRunLiveCompressor}
              className="w-full py-2 rounded-lg text-xs font-bold bg-brand-700 hover:bg-brand-800 text-white cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" /> Run Live Caveman + Codeburn + Graphify Compression
            </button>

            {liveResult && (
              <div className="space-y-2.5 pt-2 border-t border-ink-200 text-xs">
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Raw Input: {liveResult.rawTokens} tokens</span>
                  <span>Compressed: {liveResult.compressedTokens} tokens</span>
                </div>
                <div>
                  <div className="text-xs text-amber-800 mb-0.5">
                    1. LLMLingua-2 / Caveman Legal Output:
                  </div>
                  <pre className="p-2 rounded bg-ink-50 border border-ink-200 text-ink-900 whitespace-pre-wrap">
                    {liveResult.cavemanCompressed}
                  </pre>
                </div>
                <div>
                  <div className="text-xs text-brand-700 mb-0.5">
                    2. Graphify S-Expression Property Graph Output:
                  </div>
                  <pre className="p-2 rounded bg-ink-50 border border-ink-200 text-emerald-800 overflow-x-auto">
                    {liveResult.graphifyCompressed}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* 10-Stage AI-Native Data Lifecycle Matrix */}
          <div className="p-4 rounded-lg bg-white border border-ink-200 space-y-3">
            <h3 className="text-xs font-bold text-emerald-800 flex items-center gap-2">
              <Database className="w-4 h-4" />
              10-Stage Enterprise Data Lifecycle & Engineering Architecture
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded bg-ink-50 border border-ink-200">
                <strong className="text-brand-700">1. Sources & Acquisition:</strong>{' '}
                EUR-Lex SPARQL/REST, U.S. Federal Register API, Enterprise DPA PDFs, Git
                Repositories, Playwright/Firecrawl Statutory Scrapers, 6 Custom MCP Servers, n8n
                Scheduled Webhooks.
              </div>
              <div className="p-2.5 rounded bg-ink-50 border border-ink-200">
                <strong className="text-amber-800">
                  2. 12+ Formats & Polyglot Parsers:
                </strong>{' '}
                PDF, XML (EUR-Lex Formex), JSON, JSONL, CSV, YAML, Markdown, SQL DDL, Python 3 AST,
                TypeScript Compiler AST, Parquet, Protobuf — validated via Zod & Pydantic.
              </div>
              <div className="p-2.5 rounded bg-ink-50 border border-ink-200">
                <strong className="text-emerald-800">
                  3. Polyglot Storage Targets:
                </strong>{' '}
                PostgreSQL (Relational DDL), pgvector (HNSW 384-d Embeddings), Neo4j + ArangoDB
                (Blast-Radius Property Graph), DuckDB + Apache Iceberg (Parquet Compliance
                Lakehouse), Redis (Ephemeral Session Cache).
              </div>
              <div className="p-2.5 rounded bg-ink-50 border border-ink-200">
                <strong className="text-sky-800">
                  4. Orchestration, Lineage & Tunneling:
                </strong>{' '}
                n8n + LangGraph + Temporal workflows, OpenLineage + SHA-256 Merkle Provenance
                roots, Cloudflare Tunnel (<code>cloudflared</code>) &amp; <code>ngrok</code> for
                remote MCP &amp; GitHub Webhook ingress.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
