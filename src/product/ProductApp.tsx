import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { FileCheck2, GitPullRequest, Inbox, LayoutDashboard, Loader2, Scale, Settings, SquareTerminal } from 'lucide-react';
import { api, navigate, useApi, usePath } from './api';
import { Sidebar } from './dark/Sidebar';
import { EmptyState, Link, ToastProvider } from './ui';
import { ROLE_LABEL, type ExceptionRecord, type Me, type Role } from './types';
import { LoginPage } from './pages/Login';
import { OverviewPage } from './pages/Overview';
import { NewRulePage, RuleDetailPage, RulesPage } from './pages/Rules';
import { CheckDetailPage, ChecksPage } from './pages/Checks';
import { ExceptionsPage } from './pages/Exceptions';
import { EvidencePage } from './pages/Evidence';
import { AssistantsPage } from './pages/Assistants';
import { SettingsPage } from './pages/Settings';
import { SharePage } from './pages/Share';

interface Session {
  me: Me;
  workspace: { id: string; name: string; role: Role };
  setWorkspace: (id: string) => void;
}
const SessionContext = createContext<Session | null>(null);
export function useSession(): Session {
  const s = useContext(SessionContext);
  if (!s) throw new Error('no session');
  return s;
}

export function ProductApp() {
  useEffect(() => {
    document.title = 'LexCompiler';
  }, []);
  const path = usePath();
  // /share/<token> normally opens the auditor page in src/components/share; ?view=product is this app's copy.
  const productShare = path.startsWith('/share/') && new URLSearchParams(path.split('?')[1] ?? '').get('view') === 'product';
  return <ToastProvider>{productShare ? <SharePage token={decodeURIComponent(path.slice(7).split(/[?#]/)[0])} /> : <SessionGate path={path} />}</ToastProvider>;
}

function SessionGate({ path }: { path: string }) {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const load = useCallback(async () => {
    try {
      setMe(await api<Me | null>('/auth/me'));
    } catch {
      setMe(null);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  // ?workspace=<id> (links from checks and the other screens) wins over the last workspace used.
  const [chosen, setChosen] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('workspace') || localStorage.getItem('lexc.workspace');
    } catch {
      return null;
    }
  });

  if (me === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-500">
        <Loader2 className="size-5 animate-spin" aria-label="Loading" />
      </div>
    );
  }
  if (path.startsWith('/login')) return <LoginPage me={me} onSignedIn={load} />;
  if (!me) {
    queueMicrotask(() => navigate(`/login?returnTo=${encodeURIComponent(path)}`, true));
    return null;
  }
  if (path === '/' || path === '') queueMicrotask(() => navigate('/app', true));
  const ws = me.workspaces.find((w) => w.id === chosen) ?? me.workspaces[0];
  if (!ws) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <EmptyState title="You're not in a workspace yet" description="Ask a workspace owner to invite your email address, then sign in again." />
      </div>
    );
  }
  const session: Session = {
    me,
    workspace: { id: ws.id, name: ws.name, role: ws.role },
    setWorkspace: (id) => {
      localStorage.setItem('lexc.workspace', id);
      setChosen(id);
      navigate('/app');
    },
  };
  return (
    <SessionContext.Provider value={session}>
      <Shell path={path}>
        <Route path={path} />
      </Shell>
    </SessionContext.Provider>
  );
}

function Route({ path }: { path: string }) {
  const p = path.split(/[?#]/)[0].replace(/\/+$/, '') || '/app';
  const seg = p.split('/').filter(Boolean);
  if (p === '/app') return <OverviewPage />;
  if (seg[1] === 'rules' && seg[2] === 'new') return <NewRulePage />;
  if (seg[1] === 'rules' && seg[2]) return <RuleDetailPage ruleId={seg[2]} />;
  if (seg[1] === 'rules') return <RulesPage />;
  if (seg[1] === 'checks' && seg[2]) return <CheckDetailPage scanId={seg[2]} />;
  if (seg[1] === 'checks') return <ChecksPage />;
  if (seg[1] === 'exceptions') return <ExceptionsPage />;
  if (seg[1] === 'evidence') return <EvidencePage />;
  if (seg[1] === 'assistants') return <AssistantsPage />;
  if (seg[1] === 'settings') return <SettingsPage />;
  return <EmptyState title="Page not found" description="This page doesn't exist." action={<Link to="/app" className="text-sm font-medium text-brand-600">Back to the overview</Link>} />;
}

function Shell({ path, children }: { path: string; children: React.ReactNode }) {
  const { me, workspace, setWorkspace } = useSession();
  const waiting = useApi<ExceptionRecord[]>(`/workspaces/${workspace.id}/exceptions?status=requested`, { pollMs: 8000 });
  const nav = [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, exact: true },
    { to: '/app/rules', label: 'Rules', icon: Scale },
    { to: '/app/checks', label: 'Checks', icon: GitPullRequest },
    { to: '/app/exceptions', label: 'Exceptions', icon: Inbox, count: waiting.data?.length || 0 },
    { to: '/app/evidence', label: 'Evidence', icon: FileCheck2 },
    { to: '/app/assistants', label: 'Coding assistants', icon: SquareTerminal },
    { to: '/app/settings', label: 'Settings', icon: Settings },
  ];
  const current = path.split(/[?#]/)[0];
  const signOut = async () => {
    await api('/auth/logout', { method: 'POST', body: {} }).catch(() => undefined);
    window.location.assign('/login');
  };
  return (
    <div className="min-h-screen">
      <Sidebar
        current={current}
        nav={nav}
        more={[
          { href: '/legal', label: 'Legal workspace' },
          { href: '/settings', label: 'Assistant connection' },
          { href: '/lab', label: 'Engine console' },
        ]}
        workspace={workspace}
        workspaces={me.workspaces}
        onWorkspace={setWorkspace}
        person={me.name ?? me.email ?? 'Signed in'}
        role={ROLE_LABEL[workspace.role]}
        onSignOut={me.via !== 'loopback' && me.via !== 'api-token' ? signOut : undefined}
      />
      <main className="lg:pl-60">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-10 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
