import React from 'react';
import { Play, Terminal } from 'lucide-react';

/** RealWorldSandboxReport (server/sandbox/realWorldSandbox.ts), as returned by /api/sandbox/verify-runtime. */
export type SandboxRuntimeReport = any;

interface RuntimePanelProps {
  runtimeReport: SandboxRuntimeReport | null;
  runtimeDisabledReason: string | null;
  isRunningSandbox: boolean;
  onRerun: () => void;
}

const card = (bad: boolean) => (bad ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200');

/** Live output of the runtime sandbox: Git history, FastAPI, the database, Redis, and both TS services. */
export const RuntimePanel: React.FC<RuntimePanelProps> = ({ runtimeReport, runtimeDisabledReason, isRunningSandbox, onRerun }) => {
  if (!runtimeReport) {
    return runtimeDisabledReason ? (
      <div className="p-3 rounded-lg bg-white border border-ink-200 text-xs text-amber-800">{runtimeDisabledReason}</div>
    ) : (
      <div role="status" className="text-xs text-ink-700">
        {isRunningSandbox ? 'Executing the target app in the sandbox…' : 'No sandbox run yet.'}
      </div>
    );
  }
  const py = runtimeReport.pythonFastApiExecution;
  const sql = runtimeReport.sqlDatabaseExecution;
  const redis = runtimeReport.pythonRedisWorkerExecution;
  const ai = runtimeReport.typescriptAiTriageExecution;
  const egress = runtimeReport.typescriptCrossBorderExecution;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-white border border-ink-200">
        <div className="flex items-center gap-2 text-xs">
          <Terminal className="w-4 h-4 text-emerald-800" aria-hidden="true" />
          <span className="font-bold text-ink-900">Real Local Sandbox Execution (`target-repo/.git` + SQLite3 + Python 3.12 + TS)</span>
        </div>
        <button
          type="button"
          disabled={isRunningSandbox}
          onClick={onRerun}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold bg-brand-700 hover:bg-brand-800 text-white cursor-pointer"
        >
          <Play className="w-3 h-3" aria-hidden="true" />
          {isRunningSandbox ? 'Executing...' : 'Re-Execute Target App in Sandbox'}
        </button>
      </div>

      {/* 1. Real Git Repository State */}
      <div className="p-3 rounded-lg bg-ink-50 border border-ink-200 space-y-1.5 text-xs">
        <div className="flex items-center justify-between text-brand-700 font-bold">
          <span>1. Real Local Git Repository (`target-repo/.git`)</span>
          <span>
            Branch: {runtimeReport.git.branch} @ {runtimeReport.git.headCommit}
          </span>
        </div>
        <div className="text-ink-700 space-y-0.5">
          {runtimeReport.git.commitLog.map((logLine: string, idx: number) => (
            <div key={idx} className="truncate">
              • {logLine}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Real Python FastAPI & Logger Execution */}
      <div className={`p-3 rounded-lg border space-y-1.5 text-xs ${card(py.leakedPlaintextSsnInLogs || !py.returnedResponse?.kms_isolated)}`}>
        <div className="flex items-center justify-between font-bold">
          <span className="text-ink-900">
            2. Python FastAPI Intake Runtime (`api/fastapi_intake.py` · {py.runtimeVersion})
          </span>
          <span className={py.leakedPlaintextSsnInLogs ? 'text-rose-700' : 'text-emerald-800'}>
            Plaintext SSN Leaked in Stdout: {String(py.leakedPlaintextSsnInLogs)}
          </span>
        </div>
        <div className="p-2 rounded bg-ink-50 border border-ink-200 text-amber-800 overflow-x-auto">Captured Stdout: {py.capturedLoggerOutput}</div>
        <div className="text-ink-700 overflow-x-auto">Returned Payload: {JSON.stringify(py.returnedResponse)}</div>
      </div>

      {/* 3. Real SQLite3 Database & Redis Worker Execution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className={`p-3 rounded-lg border space-y-1 ${card(!sql.hasTenantKmsKeyColumn || sql.actualDefaultRetentionHours > 72)}`}>
          <div className="font-bold text-ink-900">3. Relational DB Engine (`schema/postgres_pii.sql`)</div>
          <div className="text-ink-700">
            hasTenantKmsKeyColumn: <strong>{String(sql.hasTenantKmsKeyColumn)}</strong>
          </div>
          <div className="text-ink-700">
            Inserted Row Default TTL: <strong>{sql.actualDefaultRetentionHours}h</strong>
          </div>
        </div>

        <div className={`p-3 rounded-lg border space-y-1 ${card(redis.capturedSetexTtlHours > 72)}`}>
          <div className="font-bold text-ink-900">4. Python Redis Worker (`workers/redis_cache_worker.py`)</div>
          <div className="text-ink-700 truncate">
            Key: <code>{redis.capturedSetexKey}</code>
          </div>
          <div className="text-ink-700">
            SETEX TTL:{' '}
            <strong>
              {redis.capturedSetexTtlSeconds}s ({redis.capturedSetexTtlHours}h)
            </strong>
          </div>
        </div>
      </div>

      {/* 4. Real TypeScript AI Triage & Cross-Border Replication */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className={`p-3 rounded-lg border space-y-1 ${card(ai.violatedEuAiActArt14)}`}>
          <div className="font-bold text-ink-900">5. TS AI Triage (`services/ai_credit_triage.ts` @ conf=0.78)</div>
          <div className="text-ink-700">
            Mode: <strong>{ai.returnedDecision.executionMode}</strong>
          </div>
          <div className="text-ink-700">
            Audit Recorded: <strong>{String(ai.returnedDecision.auditTrailRecorded)}</strong>
          </div>
        </div>

        <div className={`p-3 rounded-lg border space-y-1 ${card(egress.violatedGdprArt44)}`}>
          <div className="font-bold text-ink-900">6. TS Cross-Border Sync (`services/cross_border_sync.ts`)</div>
          <div className="text-ink-700">
            Target Region: <strong>{egress.returnedSyncStatus.destinationRegion}</strong>
          </div>
          <div className="text-ink-700">
            Sovereign EEA Verified: <strong>{String(egress.returnedSyncStatus.sovereignVerified)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
