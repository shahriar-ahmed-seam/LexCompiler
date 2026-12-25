import React from 'react';
import type { ClauseVerificationProof } from '../../../shared/types';

/** Per-clause Z3 verdict, counterexample witness, and the cryptographic provenance chain. */
export const WitnessPanel: React.FC<{ proofs: ClauseVerificationProof[] }> = ({ proofs }) => (
  <div className="space-y-3">
    {proofs.map((proof) => (
      <section key={proof.clauseId} aria-label={`${proof.citation} proof`} className="p-3 rounded-lg bg-ink-50 border border-ink-200 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-ink-900">
            {proof.citation} — {proof.title}
          </h4>
          <span
            className={`px-2 py-0.5 rounded text-xs font-bold ${
              proof.status === 'UNSAT_VIOLATION'
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            Z3: {proof.z3SolverStatus.toUpperCase()} ({proof.z3SolveTimeMs} ms)
          </span>
        </div>

        {/* Counterexample Witness Assignments */}
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {Object.entries(proof.counterexampleWitness).map(([k, v]) => (
            <div key={k} className="p-1.5 rounded bg-ink-100 border border-ink-200 text-xs">
              <dt className="text-ink-600 truncate">{k}</dt>
              <dd className="text-ink-900 font-semibold">{String(v)}</dd>
            </div>
          ))}
        </dl>

        {/* Cryptographic Provenance Chain */}
        <div className="pt-1 border-t border-ink-200 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-ink-600">
          <div>
            Statute SHA-256: <span className="text-ink-900">{proof.cryptographicProvenance.statuteSha256.slice(0, 20)}…</span>
          </div>
          <div>
            Deontic IR SHA-256: <span className="text-ink-900">{proof.cryptographicProvenance.deonticIrSha256.slice(0, 20)}…</span>
          </div>
          <div>
            SMT-LIB2 SHA-256: <span className="text-ink-900">{proof.cryptographicProvenance.smtFormulaSha256.slice(0, 20)}…</span>
          </div>
          <div>
            Merkle Proof Root: <span className="text-brand-700 font-semibold">{proof.cryptographicProvenance.merkleProofHash.slice(0, 20)}…</span>
          </div>
        </div>
      </section>
    ))}
  </div>
);
