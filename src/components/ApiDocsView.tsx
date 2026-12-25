import { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Copy, Check, Search } from 'lucide-react';
import { API_SECTIONS, type ApiAccess, type ApiBlock, type ApiEndpoint, type ApiMethod, type ApiPage } from '../apiDocs';

/**
 * Modelflare-style API reference for the /lab shell: grouped nav on the left, the active
 * page in the middle, an "on this page" anchor list on the right, and a client-side
 * endpoint search. Content lives in ../apiDocs.ts — the page renders, the data is the doc.
 */

const METHOD_STYLE: Record<ApiMethod, string> = {
  GET: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  POST: 'bg-sky-50 text-sky-800 border-sky-200',
  PUT: 'bg-amber-50 text-amber-800 border-amber-200',
  PATCH: 'bg-violet-50 text-violet-700 border-violet-200',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200',
};

const ACCESS_STYLE: Record<ApiAccess, { label: string; className: string }> = {
  'signed-in': { label: 'signed-in', className: 'bg-ink-100 text-ink-900 border-ink-200' },
  view: { label: 'view', className: 'bg-ink-100 text-ink-900 border-ink-200' },
  editRules: { label: 'editRules · legal', className: 'bg-ink-100 text-ink-900 border-ink-200' },
  runScans: { label: 'runScans', className: 'bg-ink-100 text-ink-900 border-ink-200' },
  manageWorkspace: { label: 'manageWorkspace · owner', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  decideExceptions: { label: 'decideExceptions · legal', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  requestExceptions: { label: 'requestExceptions', className: 'bg-ink-100 text-ink-900 border-ink-200' },
  createShares: { label: 'createShares · owner/legal', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  bearer: { label: 'session or bearer', className: 'bg-ink-100 text-ink-900 border-ink-200' },
  public: { label: 'public', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  'github-hmac': { label: 'GitHub-signed', className: 'bg-violet-50 text-violet-700 border-violet-200' },
  oauth: { label: 'OAuth', className: 'bg-sky-50 text-sky-800 border-sky-200' },
  'mcp-token': { label: 'MCP token', className: 'bg-sky-50 text-sky-800 border-sky-200' },
};

const endpointAnchor = (pageId: string, e: ApiEndpoint) => `${pageId}-${e.method}-${e.path}`;

function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    });
  };
  return (
    <div className="rounded-lg bg-ink-50 border border-ink-200 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-ink-200">
        <span className="text-xs text-ink-600">{label ?? 'shell'}</span>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy the example"
          className="text-ink-600 hover:text-ink-900 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
      <pre className="text-xs leading-relaxed font-mono text-ink-700 px-3 py-2.5 overflow-x-auto whitespace-pre">{code}</pre>
    </div>
  );
}

function Block({ block }: { block: ApiBlock }) {
  if (block.kind === 'p') return <p className="text-sm leading-relaxed text-ink-700">{block.text}</p>;
  if (block.kind === 'code') return <CodeBlock code={block.code} label={block.label} />;
  if (block.kind === 'list')
    return (
      <ul className="list-disc pl-5 space-y-1 text-sm text-ink-700">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  return (
    <div className="overflow-x-auto rounded-lg border border-ink-200">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="bg-white text-ink-900">
            {block.headers.map((h) => (
              <th key={h} className="px-3 py-2 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.join('|')} className="border-t border-ink-200 text-ink-700">
              {row.map((cell, i) => (
                <td key={i} className="px-3 py-2 text-xs">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EndpointCard({ pageId, endpoint }: { pageId: string; endpoint: ApiEndpoint }) {
  const access = ACCESS_STYLE[endpoint.access];
  return (
    <article
      id={endpointAnchor(pageId, endpoint)}
      aria-label={`${endpoint.method} ${endpoint.path}`}
      className="rounded-lg bg-white border border-ink-200 p-3.5 space-y-2.5 scroll-mt-4"
    >
      <p className="flex flex-wrap items-center gap-2">
        <span className={`px-2 py-0.5 rounded-md text-xs font-bold border ${METHOD_STYLE[endpoint.method]}`}>
          {endpoint.method}
        </span>
        <code className="text-sm font-mono text-ink-900 break-all">{endpoint.path}</code>
        <span className={`px-2 py-0.5 rounded-md text-xs border ${access.className}`}>{access.label}</span>
      </p>
      <p className="text-sm leading-relaxed text-ink-700">{endpoint.summary}</p>
      {endpoint.params && endpoint.params.length > 0 && (
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-ink-600">
              <th className="py-1 pr-3 font-semibold">Param</th>
              <th className="py-1 pr-3 font-semibold">In</th>
              <th className="py-1 pr-3 font-semibold">Type</th>
              <th className="py-1 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody>
            {endpoint.params.map((p) => (
              <tr key={p.name} className="border-t border-ink-200">
                <td className="py-1.5 pr-3 text-ink-900">
                  {p.name}
                  {p.required && <span className="text-rose-700"> *</span>}
                </td>
                <td className="py-1.5 pr-3 text-ink-600">{p.in}</td>
                <td className="py-1.5 pr-3 text-ink-700">{p.type}</td>
                <td className="py-1.5 text-ink-700">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {endpoint.example && <CodeBlock code={endpoint.example} label="curl" />}
    </article>
  );
}

function PageBody({ page }: { page: ApiPage }) {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold text-ink-900">{page.title}</h1>
      {page.intro && <p className="text-sm leading-relaxed text-ink-700">{page.intro}</p>}
      {page.blocks?.map((block, i) => <Block key={i} block={block} />)}
      {page.endpoints && page.endpoints.length > 0 && (
        <div className="space-y-3 pt-1">
          {page.endpoints.map((e) => (
            <EndpointCard key={`${e.method} ${e.path}`} pageId={page.id} endpoint={e} />
          ))}
        </div>
      )}
    </div>
  );
}

const allPages = API_SECTIONS.flatMap((s) => s.pages.map((p) => ({ section: s, page: p })));
const totalEndpoints = API_SECTIONS.reduce((n, s) => n + s.pages.reduce((m, p) => m + (p.endpoints?.length ?? 0), 0), 0);

export function ApiDocsView() {
  const [activePageId, setActivePageId] = useState('introduction');
  const [query, setQuery] = useState('');
  const active = allPages.find((x) => x.page.id === activePageId) ?? allPages[0];

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allPages.flatMap(({ section, page }) =>
      (page.endpoints ?? [])
        .filter((e) => `${e.method} ${e.path} ${e.summary}`.toLowerCase().includes(q))
        .map((e) => ({ section, page, endpoint: e }))
    );
  }, [query]);

  return (
    <div className="flex gap-5 items-start" aria-label="API reference">
      {/* Docs nav — sections and their pages */}
      <nav aria-label="API docs sections" className="w-52 shrink-0 space-y-4 sticky top-4 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-ink-600 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search endpoints…"
            aria-label="Search endpoints"
            className="w-full rounded-lg bg-white border border-ink-200 pl-8 pr-2 py-1.5 text-xs text-ink-900 placeholder:text-ink-600 focus:outline-none focus:border-sky-300"
          />
        </div>
        {query ? (
          <p className="text-xs text-ink-600 px-1">
            {hits.length} endpoint{hits.length === 1 ? '' : 's'} match{hits.length === 1 ? 'es' : ''}
          </p>
        ) : (
          API_SECTIONS.map((section) => (
            <div key={section.id} className="space-y-1">
              <p className="text-xs font-bold text-ink-600 px-1">{section.title}</p>
              {section.pages.map((page) => (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setActivePageId(page.id)}
                  aria-current={page.id === active.page.id ? 'page' : undefined}
                  className={`w-full text-left px-2 py-1 rounded-md text-xs cursor-pointer transition-colors ${
                    page.id === active.page.id
                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                      : 'text-ink-700 hover:text-ink-900 hover:bg-ink-100 border border-transparent'
                  }`}
                >
                  {page.title}
                </button>
              ))}
            </div>
          ))
        )}
        <p className="text-xs text-ink-600 px-1 pt-1 border-t border-ink-200">
          {totalEndpoints} endpoints · {allPages.length} pages
        </p>
      </nav>

      {/* Content — search results or the active page */}
      <main className="flex-1 min-w-0 rounded-lg bg-ink-50 border border-ink-200 p-5">
        {query ? (
          <div className="space-y-3">
            <h1 className="text-lg font-bold text-ink-900 flex items-center gap-2">
              <Search className="w-4 h-4 text-sky-800" /> Endpoint search
            </h1>
            {hits.length === 0 && <p className="text-sm text-ink-600">Nothing matches "{query}".</p>}
            {hits.map(({ section, page, endpoint }) => (
              <div key={`${endpoint.method} ${endpoint.path}`} className="space-y-1">
                <p className="text-xs text-ink-600">
                  {section.title} ·{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setActivePageId(page.id);
                      setQuery('');
                    }}
                    className="text-sky-800 underline cursor-pointer"
                  >
                    {page.title}
                  </button>
                </p>
                <EndpointCard pageId={page.id} endpoint={endpoint} />
              </div>
            ))}
          </div>
        ) : (
          <PageBody page={active.page} />
        )}
      </main>

      {/* On this page */}
      {!query && (
        <aside aria-label="On this page" className="w-44 shrink-0 sticky top-4 space-y-1.5 hidden xl:block">
          <p className="text-xs font-bold text-ink-600 flex items-center gap-1">
            <BookOpen className="w-3 h-3" /> On this page
          </p>
          {(active.page.endpoints ?? []).map((e) => (
            <a
              key={`${e.method} ${e.path}`}
              href={`#${endpointAnchor(active.page.id, e)}`}
              className="flex items-center gap-1 text-xs text-ink-600 hover:text-sky-800 transition-colors truncate"
            >
              <ChevronRight className="w-3 h-3 shrink-0 text-ink-600" />
              <span className="truncate">
                {e.method} {e.path.replace('/api/workspaces/:workspaceId', '…')}
              </span>
            </a>
          ))}
          {(!active.page.endpoints || active.page.endpoints.length === 0) && (
            <p className="text-xs text-ink-600">Prose page — no endpoints.</p>
          )}
        </aside>
      )}
    </div>
  );
}
