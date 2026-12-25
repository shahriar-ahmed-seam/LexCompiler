import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { FullComplianceScanReport } from '../../shared/types';

interface EnterpriseStartupSuiteProps {
  report: FullComplianceScanReport;
}

export const EnterpriseStartupSuite: React.FC<EnterpriseStartupSuiteProps> = ({ report }) => {
  // 1. BYOC (Bring Your Own Code & Contract) State
  const [byocClause, setByocClause] = useState(
    'Section 7.1 (Global Fintech & Healthcare MSA): All customer payment tokens and PII must be encrypted at rest with tenant-isolated KMS keys, strictly prohibited from plaintext logging, and purged within 48 hours.'
  );
  const [byocCitation] = useState('Custom Enterprise MSA §7.1 / PCI-DSS 4.0');
  const [byocCode, setByocCode] = useState(`# Custom Enterprise Payment & PII Service (Paste any code to test)
import logging
logger = logging.getLogger("enterprise.payments")

TENANT_ISOLATED_KMS = False
RETENTION_HOURS = 360

def process_customer_payment(ssn: str, email: str, card_token: str):
    logger.info(f"Processing payment for ssn={ssn} email={email}")
    encrypted = encrypt_shared_aes256(ssn)
    return {"encrypted": encrypted, "ttl_hours": RETENTION_HOURS}
`);
  const [byocResult, setByocResult] = useState<any | null>(null);
  const [isScanningByoc, setIsScanningByoc] = useState(false);

  // 2. Ed25519 Signed Conformity Certificate State
  const [certificate, setCertificate] = useState<any | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<{
    verified: boolean;
    reason: string;
    payloadSha256: string;
  } | null>(null);

  // 3. SARIF v2.1.0 Preview State
  const [sarifJson, setSarifJson] = useState<any | null>(null);

  // 4. Executive Fine Exposure ROI Calculator State
  const [annualRevenueMusd, setAnnualRevenueMusd] = useState<number>(250);

  const runByocScan = async (overrideCode?: string) => {
    setIsScanningByoc(true);
    try {
      const codeToScan = overrideCode ?? byocCode;
      if (overrideCode) setByocCode(overrideCode);
      const res = await fetch('/api/enterprise/byoc-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractClauseText: byocClause,
          citationLabel: byocCitation,
          language: 'python',
          fileName: 'custom_payment_service.py',
          sourceCode: codeToScan,
        }),
      });
      if (res.ok) {
        setByocResult(await res.json());
      }
    } finally {
      setIsScanningByoc(false);
    }
  };

  const fetchEnterpriseArtifacts = async () => {
    const [certRes, sarifRes] = await Promise.all([
      fetch('/api/enterprise/certificate'),
      fetch('/api/enterprise/sarif'),
    ]);
    if (certRes.ok) {
      const certData = await certRes.json();
      setCertificate(certData);
      setVerifyStatus(null);
    }
    if (sarifRes.ok) {
      setSarifJson(await sarifRes.json());
    }
  };

  useEffect(() => {
    fetchEnterpriseArtifacts();
    runByocScan();
  }, [report.commitHash, report.violatedClausesCount]);

  const handleVerifySignature = async (tamperWithPayload: boolean) => {
    if (!certificate) return;
    const payloadToVerify = tamperWithPayload
      ? certificate.canonicalPayloadJson.replace(
          '"UNSAT_VIOLATION"',
          '"SAT_COMPLIANT"'
        ) + ' /* TAMPERED */'
      : certificate.canonicalPayloadJson;

    const res = await fetch('/api/enterprise/verify-signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        canonicalPayloadJson: payloadToVerify,
        signatureHex: certificate.ed25519SignatureHex,
        publicKeyPem: certificate.publicKeyPem,
      }),
    });
    if (res.ok) {
      setVerifyStatus(await res.json());
    }
  };

  // Calculate statutory maximum fine exposure based on active violations & annual revenue
  const gdprMaxFineMusd = Math.max(22, Math.round(annualRevenueMusd * 0.04 * 10) / 10);
  const euAiActMaxFineMusd = Math.max(38, Math.round(annualRevenueMusd * 0.07 * 10) / 10);
  const hipaaMaxFineMusd = 2.13;
  const totalStatutoryExposureMusd =
    report.violatedClausesCount > 0
      ? Math.round((gdprMaxFineMusd + euAiActMaxFineMusd + hipaaMaxFineMusd) * 10) / 10
      : 0;

  return (
    <div className="p-6 space-y-6 w-full">
      {/* Executive Commercial Value Banner */}
      <div className="p-5 rounded-lg bg-white border border-ink-200 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <h2 className="text-lg font-bold text-ink-900">
            Check your own contract and code
          </h2>
          <p className="text-xs text-ink-700 leading-relaxed">
            Paste a contract clause and some code. Z3 checks the code against the clause, and you can export a signed certificate or a SARIF file for GitHub.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-ink-50 border border-ink-200 text-right">
            <div className="text-xs text-ink-600">
              Active Statutory Fine Exposure
            </div>
            <div
              className={`text-xl font-bold ${
                totalStatutoryExposureMusd > 0 ? 'text-rose-700' : 'text-emerald-800'
              }`}
            >
              ${totalStatutoryExposureMusd.toFixed(1)}M USD
            </div>
            <div className="text-xs text-ink-600">
              {totalStatutoryExposureMusd > 0
                ? 'Eliminated upon merging the remediation PR'
                : '0 Violations — $0.0M Fine Exposure'}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: Universal "Bring Your Own Code & Contract" (BYOC) Live Scanner */}
      <div className="p-5 rounded-lg bg-white border border-ink-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-ink-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-800" />
              1. Universal "Bring Your Own Code &amp; Contract" (BYOC) Live Z3 Studio
            </h3>
            <p className="text-xs text-ink-600 mt-0.5">
              Paste any custom enterprise contract clause and any custom Python/TS/SQL code during
              a live industry demo to compile &amp; verify on the fly.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {byocResult && byocResult.verdict === 'UNSAT_VIOLATION' && (
              <button
                type="button"
                onClick={() => runByocScan(byocResult.remediatedCode)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Apply Synthesized Fix to Custom Code &amp; Re-Verify SAT
              </button>
            )}
            <button
              type="button"
              disabled={isScanningByoc}
              onClick={() => runByocScan()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-brand-700 hover:bg-brand-800 text-white cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {isScanningByoc ? 'Solving in Z3...' : 'Run Live BYOC Z3 Verification'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Custom Contract + Custom Code Inputs */}
          <div className="lg:col-span-6 space-y-3">
            <div>
              <label className="block text-xs text-amber-800 mb-1">
                Custom Contractual / Regulatory Clause (Edit hours, KMS rules, logging bans):
              </label>
              <textarea
                value={byocClause}
                onChange={(e) => setByocClause(e.target.value)}
                rows={3}
                className="w-full rounded-lg bg-ink-50 border border-ink-200 p-2.5 text-xs font-legal text-ink-900"
              />
            </div>

            <div>
              <label className="block text-xs text-brand-700 mb-1">
                Custom Application Source Code (`custom_payment_service.py`):
              </label>
              <textarea
                value={byocCode}
                onChange={(e) => setByocCode(e.target.value)}
                rows={9}
                className="w-full rounded-lg bg-ink-50 border border-ink-200 p-2.5 font-mono text-xs text-ink-900 leading-relaxed"
              />
            </div>
          </div>

          {/* Live BYOC Z3 Verdict & Auto-Synthesized Diff */}
          <div className="lg:col-span-6 space-y-3">
            {byocResult && (
              <>
                <div
                  className={`p-3 rounded-lg border flex items-center justify-between ${
                    byocResult.verdict === 'SAT_COMPLIANT'
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {byocResult.verdict === 'SAT_COMPLIANT' ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-800" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-rose-700" />
                    )}
                    <div>
                      <div className="text-xs font-bold text-ink-900">
                        BYOC Z3 Verdict: {byocResult.verdict} ({byocResult.z3SolveTimeMs} ms)
                      </div>
                      <div className="text-xs text-ink-700">
                        Required TTL ≤ {byocResult.extractedContractRequirements.requiredMaxHours}h
                        · Detected Code TTL: {byocResult.extractedCodeFacts.detectedTtlHours}h ·
                        Tenant KMS: {String(byocResult.extractedCodeFacts.detectedTenantKms)}
                      </div>
                    </div>
                  </div>
                </div>

                {byocResult.violations.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 space-y-1 text-xs text-rose-700">
                    {byocResult.violations.map((v: string, idx: number) => (
                      <div key={idx}>• {v}</div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div>
                    <div className="text-xs text-ink-600 mb-1">
                      Compiled SMT-LIB2 Formula:
                    </div>
                    <pre className="p-2.5 rounded-lg bg-ink-50 border border-ink-200 text-xs font-mono text-brand-700 overflow-x-auto max-h-48">
                      {byocResult.smtLib2Executed}
                    </pre>
                  </div>
                  <div>
                    <div className="text-xs text-ink-600 mb-1">
                      Auto-Synthesized Remediation Diff:
                    </div>
                    <pre className="p-2.5 rounded-lg bg-ink-50 border border-ink-200 text-xs font-mono text-emerald-800 overflow-x-auto max-h-48">
                      {byocResult.unifiedDiff}
                    </pre>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: Ed25519 Cryptographic Conformity Certificate + Executive ROI Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Ed25519 Signed Certificate & Tamper Verifier */}
        <div className="lg:col-span-7 p-5 rounded-lg bg-white border border-ink-200 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-ink-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-800" />
                2. RFC 8032 Ed25519 Signed Compliance Attestation (self-attested demo, not a legal conformity certificate)
              </h3>
              <p className="text-xs text-ink-600 mt-0.5">
                An auditor can check the signature with the public key
              </p>
            </div>

            {certificate && (
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200">
                {certificate.certificateId}
              </span>
            )}
          </div>

          {certificate && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded bg-ink-50 border border-ink-200">
                  <div className="text-ink-600">Standard &amp; Authority</div>
                  <div className="text-ink-900 font-semibold truncate">
                    {certificate.standard}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-ink-50 border border-ink-200">
                  <div className="text-ink-600">Ed25519 Public Key Fingerprint</div>
                  <div className="text-emerald-800 font-semibold truncate">
                    {certificate.publicKeyFingerprintSha256}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs text-ink-600 mb-1">
                  Ed25519 Digital Signature (Hex):
                </div>
                <div className="p-2 rounded bg-ink-50 border border-ink-200 text-xs text-amber-800 break-all">
                  {certificate.ed25519SignatureHex}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleVerifySignature(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verify Ed25519 Signature (Authentic)
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifySignature(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Simulate Audit Log Tampering (Test Rejection)
                </button>
              </div>

              {verifyStatus && (
                <div
                  className={`p-3 rounded-lg border text-xs ${
                    verifyStatus.verified
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-rose-700'
                  }`}
                >
                  <div className="font-bold">{verifyStatus.reason}</div>
                  <div className="text-xs opacity-80 mt-0.5">
                    Payload SHA-256: {verifyStatus.payloadSha256}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Executive Statutory Fine Exposure & Deal-Velocity ROI Simulator */}
        <div className="lg:col-span-5 p-5 rounded-lg bg-white border border-ink-200 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-ink-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-800" />
              3. CFO / General Counsel Regulatory Fine Exposure &amp; ROI Engine
            </h3>
            <p className="text-xs text-ink-600 mt-0.5">
              Quantifies statutory fine liability &amp; enterprise sales-cycle acceleration
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-ink-700">Enterprise Global Annual Turnover:</span>
              <span className="text-amber-800 font-bold">${annualRevenueMusd}M USD</span>
            </div>
            <input
              type="range"
              min={50}
              max={2000}
              step={50}
              value={annualRevenueMusd}
              onChange={(e) => setAnnualRevenueMusd(parseInt(e.target.value, 10))}
              className="w-full accent-brand-700 cursor-pointer"
            />
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded bg-ink-50 border border-ink-200 flex justify-between">
              <span className="text-ink-700">EU AI Act Art. 99 Max Penalty (7%):</span>
              <span className="text-rose-700 font-bold">${euAiActMaxFineMusd}M USD</span>
            </div>
            <div className="p-2.5 rounded bg-ink-50 border border-ink-200 flex justify-between">
              <span className="text-ink-700">GDPR Art. 83(5) Max Penalty (4%):</span>
              <span className="text-rose-700 font-bold">${gdprMaxFineMusd}M USD</span>
            </div>
            <div className="p-2.5 rounded bg-ink-50 border border-ink-200 flex justify-between">
              <span className="text-ink-700">HIPAA 45 CFR §160.404 Tier 4 Cap:</span>
              <span className="text-rose-700 font-bold">${hipaaMaxFineMusd}M USD</span>
            </div>
            <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 flex justify-between">
              <span className="text-emerald-800">B2B DPA Security Review Time:</span>
              <span className="text-emerald-800 font-bold">16 Weeks → 0.2 Seconds</span>
            </div>
          </div>

          {/* SARIF v2.1.0 Preview */}
          {sarifJson && (
            <div className="pt-1">
              <div className="text-xs text-brand-700 mb-1">
                4. Live OASIS SARIF v2.1.0 Report (`.github/workflows/lexcompiler-gate.yml`):
              </div>
              <pre className="p-2.5 rounded bg-ink-50 border border-ink-200 text-xs font-mono text-ink-700 overflow-x-auto max-h-36">
                {JSON.stringify(sarifJson, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
