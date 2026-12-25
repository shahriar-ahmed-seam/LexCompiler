import React from 'react';

interface CommandBarProps {
  repositoryName: string;
  commitHash: string;
  activeLocale: 'en' | 'bn';
  isAllCompliant: boolean;
  isApplyingPatch: boolean;
  violatedClausesCount: number;
  totalZ3ExecutionMs: number;
  onSwitchLocale: (locale: 'en' | 'bn') => void;
  onSetBaseline: () => void;
  onSimulateAmendment: () => void;
  onApplyFullPR: () => void;
}

/** The Z3 verdict on the sample repository, the statutory corpus switch, and the three demo steps. */
export const CommandBar: React.FC<CommandBarProps> = ({
  repositoryName,
  commitHash,
  activeLocale,
  isAllCompliant,
  isApplyingPatch,
  violatedClausesCount,
  totalZ3ExecutionMs,
  onSwitchLocale,
  onSetBaseline,
  onSimulateAmendment,
  onApplyFullPR,
}) => {
  const tab = (on: boolean) => `cursor-pointer rounded px-2.5 py-1 ${on ? 'bg-white font-semibold text-ink-900 ring-1 ring-ink-300' : 'text-ink-600 hover:text-ink-900'}`;
  const secondary = 'cursor-pointer rounded-md border border-ink-300 bg-white px-3 py-2 text-sm font-semibold text-ink-900 hover:border-ink-400 hover:bg-ink-50';
  return (
    <header className="sticky top-0 z-40 border-b border-ink-200 bg-white px-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="status" aria-label="Z3 verdict" className="flex min-w-0 items-center gap-3">
          <span className={`size-3 shrink-0 rounded-full ${isAllCompliant ? 'bg-emerald-500' : 'bg-rose-500'}`} aria-hidden="true" />
          <div>
            <div className="text-lg font-semibold leading-snug text-ink-900">
              {isAllCompliant ? 'The code keeps every rule' : `${violatedClausesCount} rule${violatedClausesCount === 1 ? '' : 's'} broken`}
            </div>
            <div className="text-sm text-ink-600">
              {repositoryName} at {commitHash}, {isAllCompliant ? 'proved' : 'disproved'} by Z3 in {Math.round(totalZ3ExecutionMs)} ms
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Statutory corpus" className="mr-2 inline-flex rounded-md bg-ink-100 p-1 text-sm">
            <button type="button" aria-pressed={activeLocale === 'en'} onClick={() => onSwitchLocale('en')} className={tab(activeLocale === 'en')}>
              EN (Global)
            </button>
            <button type="button" lang="bn" aria-pressed={activeLocale === 'bn'} onClick={() => onSwitchLocale('bn')} className={tab(activeLocale === 'bn')}>
              বাংলা (BD Laws)
            </button>
          </div>
          <button type="button" onClick={onSetBaseline} className={secondary}>
            1. Baseline (30d)
          </button>
          <button type="button" onClick={onSimulateAmendment} className={secondary}>
            2. Change the law to 72 hours
          </button>
          <button
            type="button"
            disabled={isAllCompliant || isApplyingPatch}
            onClick={onApplyFullPR}
            className="cursor-pointer rounded-md bg-brand-700 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-500"
          >
            3. Fix the code and prove it
          </button>
        </div>
      </div>
    </header>
  );
};
