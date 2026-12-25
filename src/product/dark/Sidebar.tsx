import React from 'react';
import { LogOut } from 'lucide-react';
import { Count, cx, Link } from '../ui';
import { Wordmark } from './Wordmark';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  exact?: boolean;
  count?: number;
}

interface SidebarProps {
  current: string;
  nav: NavItem[];
  more: Array<{ href: string; label: string }>;
  workspace: { id: string; name: string };
  workspaces: Array<{ id: string; name: string }>;
  onWorkspace: (id: string) => void;
  person: string;
  role: string;
  onSignOut?: () => void;
}

/** The navy navigation: a column on wide screens, a scrolling bar on narrow ones (checked against ink-900 by the contrast test). */
export function Sidebar({ current, nav, more, workspace, workspaces, onWorkspace, person, role, onSignOut }: SidebarProps) {
  return (
    <aside className="z-30 bg-ink-900 text-ink-200 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col">
      <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-4 lg:block lg:pb-0 lg:pt-6">
        <Wordmark />
        <div className="min-w-0 lg:mt-6">
          {workspaces.length > 1 ? (
            <select aria-label="Switch workspace" className="w-full cursor-pointer rounded-md bg-ink-800 px-2 py-1.5 text-sm text-ink-100" value={workspace.id} onChange={(e) => onWorkspace(e.target.value)}>
              {workspaces.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="block truncate text-sm text-ink-300">{workspace.name}</span>
          )}
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 py-2 lg:mt-3 lg:flex-1 lg:flex-col lg:gap-0.5 lg:overflow-y-auto" aria-label="Main">
        {nav.map((n) => {
          const active = n.exact ? current === n.to : current.startsWith(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              current={active}
              className={cx('flex shrink-0 items-center gap-3 rounded-md px-2.5 py-2 text-[0.94rem]', active ? 'bg-ink-700 font-semibold text-white' : 'text-ink-200 hover:bg-ink-800 hover:text-white')}
            >
              <n.icon className="size-[1.1rem] shrink-0" aria-hidden />
              <span className="flex-1 whitespace-nowrap">{n.label}</span>
              {n.count ? <Count>{n.count}</Count> : null}
            </Link>
          );
        })}
        <div className="flex shrink-0 gap-1 lg:mt-5 lg:flex-col lg:gap-0 lg:border-t lg:border-ink-700 lg:pt-4">
          {more.map((l) => (
            <a key={l.href} href={l.href} className="whitespace-nowrap rounded-md px-2.5 py-2 text-sm text-ink-300 hover:bg-ink-800 hover:text-white lg:py-1.5">
              {l.label}
            </a>
          ))}
        </div>
      </nav>
      <div className="hidden items-center gap-3 border-t border-ink-700 px-5 py-4 lg:flex">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-white">{person}</div>
          <div className="truncate text-sm text-ink-300">{role}</div>
        </div>
        {onSignOut && (
          <button type="button" onClick={onSignOut} title="Sign out" aria-label="Sign out" className="cursor-pointer rounded-md p-2 text-ink-300 hover:bg-ink-800 hover:text-white">
            <LogOut className="size-4" />
          </button>
        )}
      </div>
    </aside>
  );
}
