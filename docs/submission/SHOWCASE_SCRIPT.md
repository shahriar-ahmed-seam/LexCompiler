# LexCompiler showcase script

About six minutes, plus questions. There is a three-minute version near the end.

- **Live site:** https://lexcompiler.35-154-120-57.sslip.io
- **Demo pull request:** https://github.com/MRSHAKILS/finhealth-core-platform/pull/6
- **Passwords:** in `data/aws/demo-accounts.txt` on Shakil's laptop. It is not in Git; share it privately.

## The story in one sentence

A hospital's contract says patient data must be deleted within 72 hours. A lawyer approves that rule in plain language, and one minute later the engineers' pull request fails, with proof.

## Before you start (10 minutes earlier)

1. Reset the demo: run the reset command in `docs/DEPLOY.md`, "The showcase server". It leaves three rules approved and the 72-hour rule for you to approve live.
2. Wait a minute, then open the pull request. Its check must be **green**: "No new findings".
3. Open four windows and sign in before anyone watches. Use separate browser profiles, because one browser holds only one sign-in.

| Window | Who | Page |
|---|---|---|
| A | Nusrat, Head of Legal: `nusrat@finhealth.example` | `/app/rules` |
| B | GitHub, no sign-in needed | the demo pull request |
| C | Tanvir, engineer: `tanvir@finhealth.example` | `/app/checks` |
| D | Private window, no account | empty, for the auditor |

4. In window A, open **Engine console** (`/lab`) once so it is warm, then go back to **Rules**.
5. Set the browser zoom to 125% and turn off notifications.

## The script

### 1. The problem (0:00 to 0:40), window A on Rules

**Say:** "FinHealth is a health and lending startup. Its lawyers sign contracts, and its engineers ship code every day. Nobody can check by hand that the code still keeps the promises in the contracts. LexCompiler does that check on every pull request, and it proves the answer."

**Show:** the three rules already in effect.

### 2. The lawyer writes a rule (0:40 to 1:50), window A

**Do:** **New rule**, choose the example **Klinikum Spree DPA §4.2**, then **Read the clause**.

**Say:** "Nusrat is the Head of Legal. She pastes a clause from a hospital's contract. The AI reads 72 hours, but we don't trust the AI alone. The value counts only if the quote is really in the clause and our own parser reads the same number."

**Show:** the highlighted quote and the confirmed value of 72 hours. Open the SMT-LIB2 section for two seconds.

**Say:** "This is the same clause as formal logic. The lawyer never has to look at it, but the Z3 theorem prover does."

**Do:** **Approve and enforce**.

### 3. The pull request fails (1:50 to 2:50), window B

**Do:** refresh the pull request. The check turns red in under a minute: **1 new finding (R-4)**. Open **Details**.

**Say, while it runs:** "Nobody touched the code. The lawyer approved a rule, and every open pull request is being checked against it now."

**Say, when it is red:** "The new loan endpoint takes a phone number and a national ID, and it has no tenant-specific encryption. The check names the file, the line and the rule. The six older problems on main are listed separately, so engineers are blocked only for what they add."

### 4. The engineer asks, Legal decides (2:50 to 4:10), windows C and A

**Do, window C:** **Checks**, open the failed pull request check, **Request exception**. Type: "The encryption client ships next sprint. No real applicants until then."

**Say:** "Sometimes a finding is acceptable for now. The engineer can ask, but can't approve it. That is enforced by the server, not by a hidden button."

**Do, window A:** **Exceptions**. Pick a date 30 days ahead, type a reason, approve.

**Do, window B:** refresh. The check is green again, and the bot's comments say who approved it and until when.

**Say:** "It ends by itself after 30 days. Then the check fails again."

### 5. The auditor checks for herself (4:10 to 5:10), windows A and D

**Do, window A:** **Evidence**, create a share link, copy it. **Window D:** paste it, then press **Verify signatures in this browser**.

**Say:** "Lena is the hospital's security officer. She has no account. Every approval, check and exception is signed and chained to the one before it. Her own browser is checking the signatures now. If anyone changed one record, this would fail."

**Show:** the green line, "signed headers in an unbroken chain".

### 6. What is underneath (5:10 to 5:40), window A

**Do:** **Engine console**, then the MCP and agents tab.

**Say:** "Behind this are six agents working in a chain, six MCP servers we built, retrieval over the laws and the code, and the Z3 solver. The agents can suggest. Only a proof can pass a patch."

### 7. Close (5:40 to 6:00)

**Say:** "Laws change, and code changes every day. LexCompiler keeps them in step, in English and Bangla, and gives you proof instead of opinion. We are Shahriar Ahmed Seam and Shakil Ahmed. Thank you."

## Three-minute version

Scenes 1, 2, 3 and 5, then the close. In scene 4's place, say: "An engineer can ask Legal for a time-limited exception, and that is recorded too."

## If something goes wrong

| Problem | What to do |
|---|---|
| The pull request check is slow | Keep talking about scene 3. In window C, **Checks** updates every few seconds and often shows it first |
| The AI doesn't answer | The parser still reads 72 hours. Say: "The AI is optional. The parser and the prover do the work" |
| GitHub is down | Use **Checks** in window C. It has the same findings |
| The site is down | Play `docs/video/lexcompiler-demo.mp4`, which is 2:35 long |
| You approved the rule too early | Run the reset command. It takes about a minute |

## Questions judges may ask

- **"Is it legal advice?"** No. The built-in rules are illustrative and labelled so. A lawyer approves every rule.
- **"What if the AI is wrong?"** It can't approve a rule or pass a check. A value needs its quote and the parser's agreement, and a patch needs a proof.
- **"What does Z3 prove?"** That the facts we extract from the code satisfy, or break, the rule. It covers the rule types we support, not every possible law.
- **"Which languages?"** SQL, Python and TypeScript code. Clauses in English and Bangla.
- **"Does our code leave our servers?"** You can host it yourself. AI is off by default for each workspace, and can run locally.
- **"Is this live?"** Yes: it runs on AWS in Mumbai. The approvals and checks you saw happened on a real GitHub repository.
- **"Local models?"** They run on our laptop with Ollama. The showcase server doesn't run them, so don't open the local-model screen on it.

## Don't say

- "It guarantees compliance." It proves specific rules on specific code.
- "The AI proves it." Z3 does.
- "Any law." Name the supported rule types if asked.
