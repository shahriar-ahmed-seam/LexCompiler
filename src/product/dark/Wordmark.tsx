/** The mark is a clause: three lines of text, the middle one highlighted. */
export function Mark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <rect x="3" y="4" width="22" height="3.5" rx="1" fill="currentColor" />
      <rect x="1" y="10.5" width="26" height="7" rx="1.5" className="fill-marker-300" />
      <rect x="4" y="12.25" width="15" height="3.5" rx="1" className="fill-ink-900" />
      <rect x="3" y="20.5" width="14" height="3.5" rx="1" fill="currentColor" />
    </svg>
  );
}

/** The product name on navy. */
export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5 text-white">
      <Mark className="size-6" />
      <span className="text-lg font-semibold tracking-tight">LexCompiler</span>
    </span>
  );
}
