# How to present LexCompiler

For whoever presents. You need a laptop, the internet and the passwords. You don't need Shakil, Shakil's laptop, or any code. Everything runs on our server and on GitHub.

It takes about six minutes. There is a three-minute version near the end.

**The story in one sentence:** a hospital's contract says patient data must be deleted within 72 hours; a lawyer approves that rule in plain language, and seconds later the engineers' code change fails, with proof.

## What you need

| | |
|---|---|
| The site | https://lexcompiler.35-154-120-57.sslip.io |
| The code change (pull request) | https://github.com/MRSHAKILS/finhealth-core-platform/pull/6/checks |
| Passwords | Ask Shakil. They are not in this file, because it is public |
| Video for the second laptop | `docs/video/lexcompiler-loop.mp4`: silent, with subtitles. Download it before you leave home. It is also the backup if the internet fails |
| Backup internet | A phone hotspot |

The server turns itself off on **December 26 at 11:59 PM** Bangladesh time.

## Set up, 15 minutes before

One browser can hold only one sign-in, so use **two different browsers**, for example Chrome and Edge.

| Window | Open this | Sign in as |
|---|---|---|
| **1. Chrome, "the lawyer"** | https://lexcompiler.35-154-120-57.sslip.io/app/rules | `nusrat@finhealth.example` |
| **2. Chrome, second tab, "GitHub"** | https://github.com/MRSHAKILS/finhealth-core-platform/pull/6/checks | no sign-in |
| **3. Edge, "the engineer"** | https://lexcompiler.35-154-120-57.sslip.io/app/checks | `tanvir@finhealth.example` |
| **4. Edge, InPrivate window, "the auditor"** | leave it empty | no sign-in |

Then check three things:

1. **Window 1 shows three rules in effect, and none about retention.** If a retention rule is in effect, do "Present it again" below first.
2. **In window 3, the newest row for pull request #6 says Passing.**
3. The site also opens on your phone's internet, in case the venue's Wi-Fi blocks it.

Set the zoom to 125%, turn off notifications, and plug in the charger. **Don't approve the retention rule before you present.**

## The second laptop

Open `lexcompiler-loop.mp4` in VLC, turn on **Loop** and full screen, and leave it running where the judges can see it. It has no sound, and it shows the same steps in the same order, so nobody has to keep it in time with the talk. In Windows Media Player, use **Repeat**.

Set that laptop to never sleep, and plug it in.

## Present it

### Step 1. The problem (40 seconds)

- **Open:** window 1, the **Rules** page.
- **Say:** "FinHealth is a health and lending startup. Its lawyers sign contracts, and its engineers change code every day. Nobody can check by hand that the code still keeps every promise in those contracts. LexCompiler checks it on every code change, and it proves the answer."
- **Point at:** the three rules already in effect.

### Step 2. The lawyer adds a rule (70 seconds)

- **Click:** **New rule**, then the example **Klinikum Spree DPA §4.2**, then **Read the clause**. Wait about two seconds.
- **Say:** "Nusrat is the Head of Legal. This clause is from a hospital's contract. The AI read 72 hours. But we don't trust the AI alone: the number counts only if the quote is really in the clause, and our own parser reads the same number."
- **Point at:** the yellow highlight on "72 hours" in the clause, then the green text that starts with "Confirmed".
- **Click:** **Formal policy (SMT-LIB2 and Rego)** to open it for a moment.
- **Say:** "This is the same clause as formal logic. The lawyer never has to read it. The Z3 theorem prover does."
- **Click:** **Approve and enforce**.
- **Say:** "Remember, nobody has touched the code."

### Step 3. The code change fails (60 seconds)

- **Open:** window 3, **Checks**. It updates by itself. In about 10 seconds, a new row for pull request #6 appears at the top: **Failing**.
- **Click:** that row.
- **Say:** "The lawyer approved a rule, and the engineers' open code change just failed. This new loan endpoint takes a phone number and a national ID, and doesn't encrypt them with the customer's own key. It names the rule, the file and the line."
- **Point at:** the two panels under **New findings (1)**: the contract on the left, the highlighted line of code on the right. Then scroll to **Existing findings**.
- **Say:** "Older problems are listed separately, so engineers are blocked only for what they add."
- **Open:** window 2 and refresh. Click **LexCompiler 1305**, then **LexCompiler / compliance**.
- **Say:** "This is the same result on GitHub, on a real repository, where engineers already work."

### Step 4. The engineer asks, the lawyer decides (70 seconds)

- **Open:** window 3. **Click:** **Request exception**. **Type:** `The encryption client ships next sprint. No real customers until then.` **Click:** **Send to Legal**.
- **Say:** "Sometimes a problem is acceptable for a short time. The engineer can ask, but can't approve. The server enforces that."
- **Open:** window 1, **Exceptions**. **Click:** **Approve**, then **30 days**. **Type:** `Approved until the encryption client ships.` **Click:** **Approve exception**.
- **Open:** window 3, **Checks**. In about 10 seconds, a new row at the top says **Passing**.
- **Say:** "It passes now, but only for 30 days. Then it fails again by itself."

### Step 5. The auditor checks for herself (60 seconds)

- **Open:** window 1, **Evidence**. **Click:** **Create share link**, then **Create link**. Copy the link from the green box.
- **Open:** window 4 and paste the link. **Click:** **Verify signatures in this browser**.
- **Say:** "Lena is the hospital's security officer. She has no account. Every approval, check and exception is signed and linked to the one before it. Her own browser is checking those signatures now. If anyone had changed one record, this would fail."
- **Point at:** the green line that says "unbroken chain".

### Step 6. What is underneath (30 seconds)

- **Open:** window 3, **Checks**, then the **Agent runs** tab. **Click:** **Show steps**.
- **Say:** "Behind this, six agents work in a chain. They read new regulations, compile the rules, search the code, and prepare a fix. But an agent's fix is accepted only when Z3 proves it. AI suggests. Math decides."

### Step 7. Close (20 seconds)

- **Say:** "Laws change, and code changes every day. LexCompiler keeps them in step, in English and Bangla, with proof instead of opinion. We are Shahriar Ahmed Seam and Shakil Ahmed. Thank you."

## Present it again, for the next judges

You can do this in the app, with no commands and without Shakil:

1. In window 1, open **Rules** and click the retention rule you approved.
2. Click **Retire**.
3. Wait about 10 seconds. In window 3, the newest row for pull request #6 says **Passing** again.
4. Start from step 1.

The new rule gets the next number (R-5, then R-6). That is normal.

## Three-minute version

Do steps 1, 2, 3 and 7. After step 3, say: "An engineer can ask the lawyer for a time-limited exception, and an auditor can verify every decision without an account."

## If something goes wrong

| Problem | What to do |
|---|---|
| The site doesn't open | Switch to the phone hotspot. If it still doesn't open, play the video |
| The AI gives no answer in step 2 | Continue. The parser still reads 72 hours. Say: "The AI is optional. The parser and the prover do the work" |
| The check doesn't change after 30 seconds | Refresh the page. Keep talking about step 3 |
| GitHub is slow | Skip window 2. Window 3 shows the same result |
| "Sign in" appears again | You signed in as two people in one browser. Use two browsers |
| Someone approved the rule too early | Do "Present it again" |

## Questions judges may ask

- **Is this legal advice?** No. The built-in rules are examples. A lawyer approves every rule.
- **What if the AI is wrong?** It can't approve a rule or pass a check. Its number needs the quote and the parser's agreement, and a fix needs a proof.
- **The agent run shows 0 tokens. Is it AI?** The six agents can use AI models, and we tested them that way. This stored run used no model, to keep it free: each agent called its tools directly.
- **What does Z3 prove?** That the facts we read from the code satisfy the rule, or break it. It covers the kinds of rule we support, not every law.
- **Which languages?** SQL, Python and TypeScript code. Contracts in English and Bangla.
- **Does our code leave our servers?** You can host it yourself. AI is off by default, and it can run on your own machine.
- **Is this real?** Yes. The site runs on AWS, and the checks run on a real GitHub repository. FinHealth and its people are a made-up company for the demo.
- **Who would pay for it?** Companies that handle health, money or personal data and must prove they follow contracts and laws.

## Don't say, and don't open

- Don't say "it guarantees compliance". It proves specific rules on specific code.
- Don't say "the AI proves it". Z3 does.
- Don't open **Engine console** while presenting. It is for engineers, and its local AI models aren't on this server.
- Don't show the passwords on the shared screen.
