import React from 'react';
import { GitBranch, GitPullRequest } from 'lucide-react';
import { shortSha, timeAgo, useApi } from '../api';
import { useSession } from '../ProductApp';
import { Badge, Button, EmptyState, ErrorNote, Link, Mono, PageHeader, Spinner, cx } from '../ui';
import { can, type Activity, type Overview } from '../types';

export function conclusionBadge(conclusion: string | null, status?: string) {
  if (status && status !== 'completed') return status === 'failed' ? <Badge tone="red" dot>Error</Badge> : <Badge tone="blue" dot>Running</Badge>;
  switch (conclusion) {
    case 'success':
      return <Badge tone="green" dot>Passing</Badge>;
    case 'failure':
      return <Badge tone="red" dot>Failing</Badge>;
    case 'action_required':
      return <Badge tone="amber" dot>Needs review</Badge>;
    case 'neutral':
      return <Badge tone="gray" dot>Reported</Badge>;
    default:
      return <Badge tone="gray" dot>{conclusion ?? 'Pending'}</Badge>;
  }
}

export function ActivityList({ items }: { items: Activity[] }) {
  if (items.length === 0) return <EmptyState title="Nothing yet" description="Rule decisions, checks, exceptions and assistant calls show up here." />;
  return (
    <ol className="space-y-4">
      {items.map((a, i) => {
        const tone = a.kind === 'check-failed' ? 'bg-rose-500' : a.kind === 'check-passed' || a.kind === 'exception-approved' ? 'bg-emerald-500' : a.kind === 'exception' ? 'bg-amber-500' : 'bg-ink-300';
        const body = (
          <>
            <span className={cx('mt-[0.45rem] size-2 shrink-0 rounded-full', tone)} aria-hidden />
            <span className="min-w-0">
              <span className="block text-sm leading-relaxed text-ink-800 group-hover:underline">{a.text}</span>
              <span className="text-sm text-ink-500" title={new Date(a.at).toLocaleString()}>
                {timeAgo(a.at)}
              </span>
            </span>
          </>
        );
        return (
          <li key={`${a.at}-${i}`}>
            {a.link ? (
              <Link to={a.link} className="group flex gap-3">
                {body}
              </Link>
            ) : (
              <div className="flex gap-3">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** One line of the "needs attention" list. */
function Attention({ tone, title, detail, to, action }: { tone: 'red' | 'amber'; title: string; detail: string; to: string; action: string }) {
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-5">
      <span className={cx('size-3 shrink-0 rounded-full', tone === 'red' ? 'bg-rose-500' : 'bg-amber-500')} aria-hidden />
      <div className="min-w-0 flex-1 basis-56">
        <div className="text-lg font-semibold leading-snug text-ink-900">{title}</div>
        <p className="mt-0.5 text-sm leading-relaxed text-ink-600">{detail}</p>
      </div>
      <Link to={to}>
        <Button>{action}</Button>
      </Link>
    </li>
  );
}

function BranchRow({ to, icon, name, sha, note, badge }: { to: string; icon: React.ReactNode; name: string; sha: string; note?: string | false | null; badge: React.ReactNode }) {
  return (
    <Link to={to} className="grid grid-cols-[1.1rem_1fr_auto] items-center gap-3 px-6 py-3 hover:bg-ink-50">
      <span className="text-ink-500">{icon}</span>
      <span className="text-[0.94rem] text-ink-900">
        {name} <Mono className="ml-1.5 text-ink-500">{shortSha(sha)}</Mono>
      </span>
      <span className="flex items-center gap-4 text-sm text-ink-600">
        {note}
        {badge}
      </span>
    </Link>
  );
}

export function OverviewPage() {
  const { workspace } = useSession();
  const { data, error } = useApi<Overview>(`/workspaces/${workspace.id}/overview`, { pollMs: 5000 });
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Spinner />;
  const c = data.counts;
  const prs = data.repos.flatMap((r) => r.pullRequests.map((p) => ({ ...p, repo: r.fullName })));
  const failing = prs.filter((p) => p.conclusion === 'failure');
  const decides = can(data.role, 'decideExceptions');
  const nothingWaiting = failing.length === 0 && c.exceptionsWaiting === 0 && c.drafts === 0;
  const facts: Array<[string, React.ReactNode, string]> = [
    ['Rules in effect', c.rulesInEffect, c.scheduled ? `${c.scheduled} more scheduled` : 'approved by Legal'],
    ['Exceptions in force', c.exceptionsActive, 'each with an end date'],
    ['Evidence records', c.evidenceRecords, 'signed and chained'],
    ['Assistant calls today', c.assistantCallsToday, 'from coding assistants'],
    ['AI tokens today', c.aiMode === 'off' ? 'Off' : c.aiTokensToday.toLocaleString(), c.aiMode === 'off' ? 'turn it on in Settings' : `of ${c.aiDailyBudget.toLocaleString()}`],
  ];
  return (
    <>
      <PageHeader
        title={failing.length ? `${failing.length === 1 ? 'A pull request breaks' : `${failing.length} pull requests break`} an approved rule` : prs.length ? 'Every pull request keeps the approved rules' : data.workspace.name}
        description={`${data.repos.length} connected repositor${data.repos.length === 1 ? 'y' : 'ies'}, checked against ${c.rulesInEffect} rule${c.rulesInEffect === 1 ? '' : 's'}.`}
        actions={
          can(data.role, 'editRules') ? (
            <Link to="/app/rules/new">
              <Button variant="primary">New rule from a clause</Button>
            </Link>
          ) : undefined
        }
      />

      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_19rem]">
        <div className="min-w-0 space-y-10">
          {!nothingWaiting && (
            <ul className="divide-y divide-ink-200 rounded-lg border border-ink-200 bg-white" aria-label="Needs attention">
              {failing.map((p) => (
                <Attention key={p.scanId} tone="red" title={`Pull request #${p.prNumber} can't merge`} detail={`${p.summary?.newCount ?? 1} new finding${p.summary?.newCount === 1 ? '' : 's'} in ${p.repo}`} to={`/app/checks/${p.scanId}`} action="See the finding" />
              ))}
              {c.exceptionsWaiting > 0 && (
                <Attention
                  tone="amber"
                  title={`${c.exceptionsWaiting} exception request${c.exceptionsWaiting === 1 ? ' is' : 's are'} waiting for Legal`}
                  detail={decides ? 'The pull request stays blocked until you decide.' : 'Legal decides. The check runs again on approval.'}
                  to="/app/exceptions"
                  action={decides ? 'Review' : 'View'}
                />
              )}
              {c.drafts > 0 && <Attention tone="amber" title={`${c.drafts} draft rule${c.drafts === 1 ? '' : 's'} waiting for approval`} detail="A draft is not enforced until Legal approves it." to="/app/rules" action="View" />}
            </ul>
          )}

          <section>
            <h2 className="text-lg font-semibold text-ink-900">Repositories</h2>
            <p className="mt-1 text-sm text-ink-600">The latest check of each default branch and pull request.</p>
            {data.repos.length === 0 ? (
              <div className="mt-4 rounded-lg border border-ink-200 bg-white">
                <EmptyState title="No repositories yet" description="A workspace owner connects repositories by installing the LexCompiler GitHub App." />
              </div>
            ) : (
              data.repos.map((r) => (
                <div key={r.id} className="mt-4 overflow-hidden rounded-lg border border-ink-200 bg-white">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-200 px-6 py-3.5">
                    <span className="font-semibold text-ink-900">{r.fullName}</span>
                    {r.source === 'github' && (
                      <a href={`https://github.com/${r.fullName}`} target="_blank" rel="noreferrer" className="text-sm text-brand-700 underline underline-offset-2">
                        Open on GitHub
                      </a>
                    )}
                  </div>
                  <div className="divide-y divide-ink-100">
                    {r.lastScan ? (
                      <BranchRow
                        to={`/app/checks/${r.lastScan.id}`}
                        icon={<GitBranch className="size-[1.1rem]" />}
                        name={r.defaultBranch}
                        sha={r.lastScan.commitSha}
                        note={r.lastScan.summary && `${r.lastScan.summary.existingCount + r.lastScan.summary.newCount} open`}
                        badge={conclusionBadge(r.lastScan.conclusion)}
                      />
                    ) : (
                      <div className="px-6 py-3 text-sm text-ink-600">{r.defaultBranch} hasn't been checked with these rules yet.</div>
                    )}
                    {r.pullRequests.map((p) => (
                      <BranchRow
                        key={p.scanId}
                        to={`/app/checks/${p.scanId}`}
                        icon={<GitPullRequest className="size-[1.1rem]" />}
                        name={`Pull request #${p.prNumber}`}
                        sha={p.commitSha}
                        note={p.summary && (p.summary.newCount > 0 ? `${p.summary.newCount} new` : p.summary.waivedCount > 0 && `${p.summary.waivedCount} waived`)}
                        badge={conclusionBadge(p.conclusion, p.status)}
                      />
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>

          <section>
            <h2 className="text-lg font-semibold text-ink-900">In this workspace</h2>
            <dl className="mt-3 divide-y divide-ink-200 border-y border-ink-200">
              {facts.map(([k, v, note]) => (
                <div key={k} className="grid grid-cols-[1fr_5rem_10rem] items-baseline gap-4 py-2.5 text-[0.94rem]">
                  <dt className="text-ink-700">{k}</dt>
                  <dd className="text-right font-semibold tabular-nums text-ink-900">{v}</dd>
                  <dd className="text-sm text-ink-600">{note}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold text-ink-900">Activity</h2>
            <Link to="/app/evidence" className="text-sm text-brand-700 underline underline-offset-2">
              All evidence
            </Link>
          </div>
          <ActivityList items={data.activity} />
        </aside>
      </div>
    </>
  );
}
