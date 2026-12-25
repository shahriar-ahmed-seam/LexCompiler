import React from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Mark, Wordmark } from './Wordmark';

export interface WorkspaceNavItem<T extends string> {
  id: T;
  label: string;
  /** Digit of the Ctrl/⌘ + digit shortcut that opens the module. */
  shortcutDigit: number;
  icon: React.ReactNode;
}

interface ConsoleSidebarProps<T extends string> {
  items: WorkspaceNavItem<T>[];
  activeId: T;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onSelect: (id: T) => void;
}

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** Module navigation of the engine console (Ctrl/⌘ + 1–8). */
export function ConsoleSidebar<T extends string>({ items, activeId, collapsed, onToggleCollapsed, onSelect }: ConsoleSidebarProps<T>) {
  const modifier = isMac() ? '⌘' : 'Ctrl+';
  return (
    <aside className={`${collapsed ? 'w-16' : 'w-60'} sticky top-0 flex h-screen shrink-0 select-none flex-col bg-ink-900 text-ink-200`}>
      <div className={`flex items-center pb-5 pt-6 ${collapsed ? 'flex-col gap-4 px-2 text-white' : 'justify-between px-5'}`}>
        {collapsed ? <Mark className="size-6" /> : <Wordmark />}
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="cursor-pointer rounded-md p-1.5 text-ink-300 hover:bg-ink-800 hover:text-white"
        >
          {collapsed ? <PanelLeftOpen className="size-4" aria-hidden="true" /> : <PanelLeftClose className="size-4" aria-hidden="true" />}
        </button>
      </div>
      <nav aria-label="Workspace modules" className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {items.map((item) => {
          const active = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              title={`${item.label} (${modifier}${item.shortcutDigit})`}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              aria-keyshortcuts={`Control+${item.shortcutDigit} Meta+${item.shortcutDigit}`}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-md py-2 text-left text-[0.94rem] ${collapsed ? 'justify-center px-0' : 'px-2.5'} ${active ? 'bg-ink-700 font-semibold text-white' : 'text-ink-200 hover:bg-ink-800 hover:text-white'}`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
      {!collapsed && (
        <a href="/app" className="border-t border-ink-700 px-5 py-4 text-sm text-ink-200 hover:text-white">
          Back to the workspace
        </a>
      )}
    </aside>
  );
}
