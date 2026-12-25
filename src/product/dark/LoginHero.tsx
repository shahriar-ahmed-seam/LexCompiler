/**
 * The panel beside the sign-in form: one real clause from the demo contract, and the line in the
 * demo repository's schema that breaks it. The panel is navy; the two sheets on it are in LoginSheets.
 */
import { LoginSheets } from '../LoginSheets';

export function LoginHero() {
  return (
    <div className="hidden bg-ink-900 lg:flex lg:flex-col lg:justify-center lg:px-14 xl:px-20">
      <h2 className="max-w-lg text-[2.1rem] font-semibold leading-[1.15] tracking-tight text-white">What the contract says, checked in every pull request.</h2>
      <LoginSheets />
      <p className="mt-8 max-w-lg text-base leading-relaxed text-ink-200">Legal approves the rule. The check finds the line that breaks it. Every decision is signed, so an auditor can verify it.</p>
    </div>
  );
}
