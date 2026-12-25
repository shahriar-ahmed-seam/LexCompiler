import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Check, Copy, Loader2, X } from 'lucide-react';
import { navigate } from './api';

/** A small component kit for the product app: neutral surfaces, one accent, clear states. */

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export function Link({ to, className, children, title, current }: { to: string; className?: string; children: React.ReactNode; title?: string; current?: boolean }) {
  return (
    <a
      href={to}
      title={title}
      aria-current={current ? 'page' : undefined}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
const BUTTON: Record<ButtonVariant, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 disabled:bg-ink-300',
  secondary: 'bg-white text-ink-900 border border-ink-300 hover:border-ink-400 hover:bg-ink-50 disabled:text-ink-400 disabled:hover:border-ink-300',
  ghost: 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 disabled:text-ink-300',
  danger: 'bg-white text-rose-700 border border-ink-300 hover:border-rose-300 hover:bg-rose-50 disabled:text-rose-300',
  success: 'bg-emerald-700 text-white hover:bg-emerald-800 disabled:bg-ink-300',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  loading,
  icon,
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: 'sm' | 'md'; loading?: boolean; icon?: React.ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap',
        size === 'sm' ? 'h-8 px-3 text-sm' : 'h-10 px-4 text-[0.94rem]',
        BUTTON[variant],
        className
      )}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

export type Tone = 'gray' | 'green' | 'red' | 'amber' | 'blue' | 'indigo' | 'violet';
const TONE: Record<Tone, string> = {
  gray: 'bg-ink-100 text-ink-700 ring-ink-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  red: 'bg-rose-50 text-rose-700 ring-rose-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  indigo: 'bg-brand-50 text-brand-700 ring-brand-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
};
const TEXT: Record<Tone, string> = { gray: 'text-ink-600', green: 'text-emerald-800', red: 'text-rose-700', amber: 'text-amber-800', blue: 'text-sky-800', indigo: 'text-brand-700', violet: 'text-violet-700' };
const DOT: Record<Tone, string> = { gray: 'bg-ink-400', green: 'bg-emerald-500', red: 'bg-rose-500', amber: 'bg-amber-500', blue: 'bg-sky-500', indigo: 'bg-brand-500', violet: 'bg-violet-500' };

export function Badge({ tone = 'gray', dot, children, className, title }: { tone?: Tone; dot?: boolean; children: React.ReactNode; className?: string; title?: string }) {
  // A state (dot) is plain coloured text; a tag is a small tinted label.
  return (
    <span title={title} className={cx('inline-flex items-center gap-2 whitespace-nowrap text-sm', dot ? cx('font-semibold', TEXT[tone]) : cx('rounded px-1.5 font-medium leading-6', TONE[tone]), className)}>
      {dot && <span className={cx('size-2.5 rounded-full', DOT[tone])} aria-hidden />}
      {children}
    </span>
  );
}

/** How many things wait for someone, on the highlighter colour. */
export function Count({ children }: { children: React.ReactNode }) {
  return <span className="min-w-5 rounded bg-marker-300 px-1.5 text-center text-xs font-semibold leading-5 text-ink-900">{children}</span>;
}

export function RuleKey({ children }: { children: React.ReactNode }) {
  return <span className="inline-block shrink-0 whitespace-nowrap rounded border border-ink-300 bg-white px-1.5 text-sm font-semibold leading-6 text-ink-700">{children}</span>;
}

export function Card({ title, description, actions, children, className, padded = true }: { title?: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; padded?: boolean }) {
  return (
    <section className={cx('rounded-lg border border-ink-200 bg-white', className)}>
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 px-6 pt-5">
          <div className="min-w-0">
            {title && <h2 className="text-lg font-semibold leading-snug text-ink-900">{title}</h2>}
            {description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-600">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={padded ? 'p-6' : title || actions ? 'pt-4' : ''}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; eyebrow?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-sm text-ink-600">{eyebrow}</div>}
        <h1 className="text-[1.9rem] font-semibold leading-tight tracking-tight text-ink-900">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-600">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 pt-1">{actions}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, icon, tone }: { label: string; value: React.ReactNode; hint?: React.ReactNode; icon?: React.ReactNode; tone?: 'red' | 'green' | 'amber' }) {
  return (
    <div className="rounded-xl border border-ink-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between text-sm text-ink-500">
        <span>{label}</span>
        {icon && <span className="text-ink-500">{icon}</span>}
      </div>
      <div className={cx('mt-2 text-2xl font-semibold tracking-tight', tone === 'red' ? 'text-rose-700' : tone === 'green' ? 'text-emerald-700' : tone === 'amber' ? 'text-amber-700' : 'text-ink-900')}>{value}</div>
      {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: React.ReactNode; title: string; description?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start px-6 py-8">
      {icon && <div className="mb-3 text-ink-500">{icon}</div>}
      <div className="text-lg font-semibold text-ink-900">{title}</div>
      {description && <p className="mt-1 max-w-lg text-sm leading-relaxed text-ink-600">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 px-5 py-10 text-sm text-ink-500" role="status">
      <Loader2 className="size-4 animate-spin" aria-hidden /> {label}…
    </div>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{children}</div>;
}

export function Notice({ tone = 'blue', icon, children, action }: { tone?: 'blue' | 'amber' | 'green' | 'gray'; icon?: React.ReactNode; children: React.ReactNode; action?: React.ReactNode }) {
  const t = { blue: 'border-sky-200 bg-sky-50 text-sky-900', amber: 'border-amber-200 bg-amber-50 text-amber-900', green: 'border-emerald-200 bg-emerald-50 text-emerald-900', gray: 'border-ink-200 bg-ink-50 text-ink-700' }[tone];
  return (
    <div className={cx('flex items-start gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed', t)}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 flex-1">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: React.ReactNode; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink-800">
        {label}
      </label>
      {children}
      {hint && <p className="text-sm text-ink-600">{hint}</p>}
    </div>
  );
}

const INPUT = 'rounded-md border border-ink-300 bg-white px-3 text-[0.94rem] text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/20 disabled:bg-ink-50';
/** Full width unless the caller sets a width class. */
const width = (className?: string) => (/(^|\s)(min-|max-)?w-/.test(className ?? '') ? '' : 'w-full');
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...rest }, ref) => <input ref={ref} {...rest} className={cx(INPUT, width(className), 'h-10', className)} />);
Input.displayName = 'Input';
export function Textarea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} className={cx(INPUT, width(className), 'py-2 leading-relaxed', className)} />;
}
export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={cx(INPUT, width(className), 'h-10 pr-8', className)}>
      {children}
    </select>
  );
}

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: Array<{ id: T; label: React.ReactNode; count?: number }> }) {
  return (
    <div className="mb-6 flex gap-6 overflow-x-auto border-b border-ink-200" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cx('-mb-px flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-[3px] pb-2.5 pt-1 text-[0.94rem] font-semibold', value === t.id ? 'border-brand-700 text-ink-900' : 'border-transparent text-ink-500 hover:text-ink-800')}
        >
          {t.label}
          {t.count !== undefined && <span className="font-normal tabular-nums text-ink-600">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, title, description, onClose, children, footer, wide }: { open: boolean; title: string; description?: React.ReactNode; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-4 pt-[8vh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx('w-full rounded-lg bg-white shadow-xl', wide ? 'max-w-2xl' : 'max-w-lg')}>
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div>
            <h2 className="text-xl font-semibold text-ink-900">{title}</h2>
            {description && <p className="mt-1 text-sm leading-relaxed text-ink-600">{description}</p>}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="cursor-pointer rounded-md p-1 text-ink-500 hover:bg-ink-100 hover:text-ink-700">
            <X className="size-4" />
          </button>
        </div>
        <div className="space-y-5 px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-ink-200 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      size="sm"
      variant="secondary"
      icon={done ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
      onClick={() => {
        void navigator.clipboard?.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? 'Copied' : label}
    </Button>
  );
}

/** Code or a formal policy, with a copy button. */
export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-md border border-ink-200 bg-ink-50">
      <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-4 py-2">
        <span className="min-w-0 break-words text-sm text-ink-600">{label}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[0.82rem] leading-relaxed text-ink-900">{code}</pre>
    </div>
  );
}

/** Text from a contract or regulation, set as text to be read; quoted words get the highlighter. */
export function Clause({ text, quote, className }: { text: string; quote?: string | null; className?: string }) {
  const at = quote ? text.indexOf(quote) : -1;
  return (
    <blockquote className={cx('whitespace-pre-wrap font-legal text-[1.06rem] leading-relaxed text-ink-900', className)}>
      {at < 0 ? text : <>{text.slice(0, at)}<mark>{quote}</mark>{text.slice(at + quote!.length)}</>}
    </blockquote>
  );
}

/** The code a finding points at, with real line numbers and the first line highlighted. */
export function CodeLines({ code, startLine }: { code: string; startLine: number }) {
  return (
    <pre className="overflow-x-auto font-mono text-[0.85rem] leading-7 text-ink-800">
      {code.replace(/\s+$/, '').split('\n').slice(0, 6).map((l, i) => (
        <span key={i} className="flex gap-4">
          <span className="w-8 shrink-0 select-none text-right tabular-nums text-ink-500">{startLine + i}</span>
          {i === 0 ? <mark>{l}</mark> : <span>{l}</span>}
        </span>
      ))}
    </pre>
  );
}

export function Avatar({ name, size = 'md' }: { name: string | null | undefined; size?: 'sm' | 'md' }) {
  const initials = (name || '?')
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const hue = [...(name || '?')].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
  const colors = ['bg-brand-100 text-brand-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-800', 'bg-sky-100 text-sky-700', 'bg-rose-100 text-rose-700'];
  return <span className={cx('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', size === 'sm' ? 'size-6 text-[0.65rem]' : 'size-8 text-xs', colors[hue])}>{initials}</span>;
}

export function Mono({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cx('font-mono text-[0.8rem]', className)}>{children}</span>;
}

export const Th = ({ children, className }: { children?: React.ReactNode; className?: string }) => <th className={cx('px-3 py-2.5 text-left text-sm font-semibold text-ink-600 first:pl-6 last:pr-6', className)}>{children}</th>;
export const Td = ({ children, className }: { children?: React.ReactNode; className?: string }) => <td className={cx('px-3 py-3.5 align-top text-sm leading-relaxed text-ink-800 first:pl-6 last:pr-6', className)}>{children}</td>;

export function Table({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead className="border-b border-ink-200">
          <tr>{head}</tr>
        </thead>
        <tbody className="divide-y divide-ink-200">{children}</tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------- toasts

const ToastContext = createContext<(message: string, tone?: 'green' | 'red') => void>(() => undefined);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; tone: 'green' | 'red' }>>([]);
  const push = useCallback((message: string, tone: 'green' | 'red' = 'green') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-96 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('pointer-events-auto flex items-start gap-2.5 rounded-lg border bg-white px-4 py-3 text-sm shadow-lg', t.tone === 'green' ? 'border-emerald-200' : 'border-rose-200')}>
            <span className={cx('mt-1 size-2 shrink-0 rounded-full', t.tone === 'green' ? 'bg-emerald-500' : 'bg-rose-500')} />
            <span className="text-ink-800">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
