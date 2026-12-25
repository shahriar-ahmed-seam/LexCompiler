import { useEffect, useState } from 'react';
import { Download, ShieldCheck, ShieldX } from 'lucide-react';
import { TopBar } from '../../product/dark/TopBar';
import { verifyHeadersInBrowser, type BrowserKey } from './verifyInBrowser';

/**
 * The auditor's page behind a share link, /share/<token> (product guide, Phase 5): summary, rule
 * history, checks over time, exceptions, the evidence pack, and a check in the browser. No
 * account is needed. Code is never shown.
 */

interface ShareData {
  workspace: { id: string; name: string };
  label: string | null;
  counterparty: string | null;
  period: { from: string; to: string };
  expiresAt: string;
  repos: string[];
  rules: Array<{
    key: string;
    title: string;
    versions: Array<{ version: number; status: string; text: string; citation: string; clauseSha256: string; approvedBy: string | null; approvedAt: string | null; effectiveFrom: string | null }>;
  }>;
  scans: Array<{
    id: string;
    at: string;
    repo: string;
    commit: string;
    pullRequest: number | null;
    conclusion: string | null;
    perRule: Array<{ ruleKey: string; newCount: number; existingCount: number; waivedCount: number }>;
    evidence: { seq: number; headerSha256: string } | null;
  }>;
  openFindings: Array<{ repo: string; ruleKey: string; filePath: string; startLine: number; state: string; message: string }>;
  exceptions: Array<{ id: string; ruleKey: string; repo: string | null; where: string | null; reason: string; status: string; decidedBy: string | null; decidedAt: string | null; decisionNote: string | null; expiresAt: string | null }>;
  evidence: {
    headers: Array<{ seq: number; header: string; headerSha256: string; signature: string }>;
    bodySeqs: number[];
    timestamps?: Array<{ seq: number; headerSha256: string; tsaUrl: string; genTime: string }>;
  };
  keysUrl: string;
}

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : '—');
const when = (iso: string) => iso.replace('T', ' ').slice(0, 16);
const th = 'border-b border-ink-200 px-3 py-3 text-left font-semibold text-ink-600 first:pl-6 last:pr-6';
const td = 'border-b border-ink-100 px-3 py-3.5 align-top leading-relaxed first:pl-6 last:pr-6';

export function SharePage({ token }: { token: string }) {
  const [data, setData] = useState<ShareData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [check, setCheck] = useState<{ ok: boolean; text: string } | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    fetch(`/api/share/${encodeURIComponent(token)}`)
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!res.ok) throw new Error((json && json.error) || `${res.status} ${res.statusText}`);
        setData(json as ShareData);
      })
      .catch((err: Error) => setError(err.message));
  }, [token]);

  const verify = async () => {
    if (!data) return;
    setChecking(true);
    try {
      const keys = (await (await fetch(data.keysUrl)).json()) as BrowserKey[];
      const problems = await verifyHeadersInBrowser(data.evidence.headers, keys);
      setCheck(
        problems.length
          ? { ok: false, text: problems.join('; ') }
          : { ok: true, text: `OK: ${data.evidence.headers.length} signed headers in an unbroken chain. For an independent check, run verify.mjs from the pack with keys from ${data.workspace.name}'s own website.` }
      );
    } catch (err) {
      setCheck({ ok: false, text: `This browser could not check the signatures: ${(err as Error).message}` });
    } finally {
      setChecking(false);
    }
  };

  if (error) {
    return (
      <main className="min-h-screen bg-ink-50 text-ink-900 p-6">
        <p role="alert" className="rounded bg-rose-50 text-rose-700 px-3 py-2 text-sm max-w-xl">
          {error}
        </p>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="min-h-screen bg-ink-50 text-ink-900 p-6">
        <p role="status">Loading…</p>
      </main>
    );
  }
  const failing = data.scans.filter((s) => s.conclusion === 'failure').length;
  const h2 = 'text-xl font-semibold text-ink-900';
  return (
    <div className="min-h-screen bg-ink-50 text-ink-900">
      <TopBar back={false}>
        <span>Read-only evidence. This link works until {day(data.expiresAt)}.</span>
      </TopBar>
      <main className="mx-auto max-w-5xl space-y-12 px-5 py-10 sm:px-8">
        <header>
          <h1 className="text-[1.9rem] font-semibold leading-tight tracking-tight">Compliance evidence: {data.workspace.name}</h1>
          <p className="mt-2 text-base text-ink-600">
            {data.counterparty ? `Shared with ${data.counterparty}. ` : ''}
            {data.label ? `${data.label}. ` : ''}Period {day(data.period.from)} to {day(data.period.to)}.
          </p>
        </header>

        <section aria-labelledby="summary-heading" className="rounded-lg border border-ink-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <h2 id="summary-heading" className={h2}>
                {data.evidence.headers.length} signed evidence records
              </h2>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-ink-700">Each record is signed and linked to the one before it. Your own browser can check every signature, without trusting this server.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={checking} onClick={() => void verify()} className="cursor-pointer rounded-md bg-brand-700 px-4 py-2.5 text-[0.94rem] font-semibold text-white hover:bg-brand-800 disabled:opacity-50">
                Verify signatures in this browser
              </button>
              <a href={`/api/share/${encodeURIComponent(token)}/pack.zip`} className="inline-flex items-center gap-2 rounded-md border border-ink-300 bg-white px-4 py-2.5 text-[0.94rem] font-semibold text-ink-900 hover:border-ink-400 hover:bg-ink-50">
                <Download className="size-4" aria-hidden /> Download the evidence pack
              </a>
            </div>
          </div>
          {check && (
            <p role="status" className={`mt-5 flex gap-3 rounded-md px-4 py-3 text-base leading-relaxed ${check.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>
              {check.ok ? <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> : <ShieldX className="mt-0.5 size-5 shrink-0" aria-hidden />}
              {check.text}
            </p>
          )}
          <ul className="mt-6 space-y-1.5 border-t border-ink-200 pt-5 text-[0.94rem] text-ink-800">
            <li>
              {data.rules.length} {data.rules.length === 1 ? 'rule' : 'rules'} ({data.rules.map((r) => r.key).join(', ')}) on {data.repos.join(', ') || 'no repositories'}.
            </li>
            <li>
              {data.scans.length} {data.scans.length === 1 ? 'check' : 'checks'} in the period, {failing} failed.
            </li>
            <li>
              {data.exceptions.length} {data.exceptions.length === 1 ? 'exception' : 'exceptions'}.
            </li>
            <li>{data.evidence.bodySeqs.length} of the records are about this share.</li>
            {data.evidence.timestamps?.map((t) => (
              <li key={t.seq}>
                Record #{t.seq} timestamped by {new URL(t.tsaUrl).host} at {when(t.genTime)} UTC (RFC 3161; the token is in the pack).
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="rules-heading">
          <h2 id="rules-heading" className={h2}>
            Rule history
          </h2>
          <div className="mt-3 divide-y divide-ink-200 border-y border-ink-200">
            {data.rules.map((r) => (
              <article key={r.key} aria-label={`${r.key} history`} className="py-6">
                <h3 className="text-lg font-semibold">
                  <span className="mr-2 text-ink-500">{r.key}</span>
                  {r.title}
                </h3>
                {r.versions.map((v) => (
                  <div key={v.version} className="mt-3 grid gap-x-10 gap-y-3 md:grid-cols-[1fr_17rem]">
                    <blockquote className="font-legal text-[1.06rem] leading-relaxed">{v.text}</blockquote>
                    <div className="space-y-1.5 text-sm leading-relaxed text-ink-600">
                      <p className="font-semibold text-ink-800">
                        Version {v.version}, {v.status}
                      </p>
                      <p>
                        approved by {v.approvedBy ?? 'unknown'} on {day(v.approvedAt)}, in effect from {day(v.effectiveFrom ?? v.approvedAt)}
                      </p>
                      <p>{v.citation}</p>
                      <p className="break-all">Clause SHA-256 {v.clauseSha256}</p>
                    </div>
                  </div>
                ))}
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="checks-heading">
          <h2 id="checks-heading" className={h2}>
            Checks over time
          </h2>
          <div className="mt-4 overflow-x-auto rounded-lg border border-ink-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className={th}>Result</th>
                  <th className={th}>When</th>
                  <th className={th}>What was checked</th>
                  <th className={th}>New / existing / waived</th>
                  <th className={th}>Evidence</th>
                </tr>
              </thead>
              <tbody>
                {data.scans.map((s) => (
                  <tr key={s.id}>
                    <td className={`${td} font-semibold ${s.conclusion === 'failure' ? 'text-rose-700' : 'text-emerald-800'}`}>{s.conclusion === 'failure' ? 'Failed' : s.conclusion === 'success' ? 'Passed' : 'Reported'}</td>
                    <td className={`${td} whitespace-nowrap`}>{when(s.at)}</td>
                    <td className={td}>
                      <div className="font-semibold">{s.pullRequest ? `Pull request #${s.pullRequest}` : 'Default branch'}</div>
                      <div className="text-ink-600">
                        {s.repo} <span className="text-[0.8rem]">{s.commit.slice(0, 7)}</span>
                      </div>
                    </td>
                    <td className={`${td} tabular-nums`}>
                      {s.perRule.map((p) => (
                        <div key={p.ruleKey}>
                          {p.ruleKey}: {p.newCount} / {p.existingCount} / {p.waivedCount}
                        </div>
                      ))}
                    </td>
                    <td className={`${td} text-[0.8rem]`}>{s.evidence ? `#${s.evidence.seq} ${s.evidence.headerSha256.slice(0, 16)}` : 'none'}</td>
                  </tr>
                ))}
                {data.scans.length === 0 && (
                  <tr>
                    <td className={td} colSpan={5}>
                      No checks in this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {data.openFindings.length > 0 && (
            <>
              <h3 className="mt-8 text-lg font-semibold">Findings on the latest default-branch check (code is not shown)</h3>
              <ul className="mt-3 divide-y divide-ink-200 border-y border-ink-200 text-sm leading-relaxed">
                {data.openFindings.map((f, i) => (
                  <li key={i} className="py-3">
                    <span className="font-semibold">{f.ruleKey}</span> <span className="font-mono text-[0.8rem]">{f.filePath}:{f.startLine}</span>{' '}
                    <span className="text-ink-600">
                      in {f.repo}, {f.state}
                    </span>
                    <div className="text-ink-700">{f.message}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="exceptions-heading">
          <h2 id="exceptions-heading" className={h2}>
            Exceptions
          </h2>
          {data.exceptions.length === 0 && <p className="mt-2 text-base text-ink-600">None in this period.</p>}
          <ul className="mt-3 divide-y divide-ink-200">
            {data.exceptions.map((e) => (
              <li key={e.id} className="space-y-1 border-t border-ink-200 py-5 text-[0.94rem] leading-relaxed">
                <p className="font-semibold">
                  {e.ruleKey}: {e.status}
                  {e.expiresAt ? ` until ${day(e.expiresAt)}` : ''}
                </p>
                <p className="text-ink-600">
                  {e.repo} <span className="text-[0.8rem]">{e.where}</span>
                </p>
                <p>Reason: {e.reason}</p>
                {e.decidedBy && (
                  <p>
                    Decided by {e.decidedBy} on {day(e.decidedAt)}: {e.decisionNote}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
