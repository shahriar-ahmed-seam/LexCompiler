import React from 'react';
import { Wordmark } from './Wordmark';

/** The navy bar on screens outside the product app's own navigation (legal workspace, assistant connection, share page). */
export function TopBar({ children, back = true }: { children?: React.ReactNode; back?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 bg-ink-900 px-5 py-3.5 text-sm text-ink-200 sm:px-8">
      <Wordmark />
      {children}
      {back && (
        <a href="/app" className="text-ink-200 underline underline-offset-4 hover:text-white">
          Back to the workspace
        </a>
      )}
    </div>
  );
}
