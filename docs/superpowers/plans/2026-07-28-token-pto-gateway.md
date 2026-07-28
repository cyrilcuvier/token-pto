# Token PTO Gateway Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone, single-container satirical web app ("Token PTO Gateway") where a user "redeems" AI subscription tokens for vacation days, with a fake Bitcoin payout step — while guaranteeing, by construction, that no API key, private key, or passphrase is ever stored, logged, or sent over the network.

**Architecture:** Static HTML/CSS/vanilla-JS frontend (ES modules, zero npm dependencies, zero build step) served by nginx inside a single container built from a SUSE BCI image. All "token redemption" math and animation run entirely in the browser from data that is read once per handler and discarded. A strict CSP (`connect-src 'none'`) makes outbound network calls from the page impossible at the browser level, not just by code convention.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript (ES modules), Node.js built-in test runner (`node:test`, dev-only, not shipped), nginx on a SUSE BCI base image, Docker.

## Global Constraints

- Zero npm dependencies, zero bundler, zero build step for the shipped app (spec: "Stack").
- No backend, no API routes, no database (spec: "Architecture").
- No `fetch`, `XMLHttpRequest`, `WebSocket`, `localStorage`, `sessionStorage`, `document.cookie`, or `console.log`/`console.*` touching user-entered data anywhere in `src/*.js` (spec: "Règle de traitement des données", "Sécurité & conteneur").
- Every sensitive input (API keys, Bitcoin private key, passphrase) is read only inside the handler that consumes it, used only to derive visual parameters, and reset to `''` immediately after (spec: "Règle de traitement des données").
- Providers: ChatGPT, Claude, Gemini only (spec: clarifying answers).
- Container: single container, SUSE BCI base image + nginx, non-root, read-only filesystem compatible (spec: "Sécurité & conteneur").
- CSP and security headers exactly as listed in spec's "Sécurité & conteneur" section.
- Legal/disclaimer section required, in plain readable text, not hidden (spec: "Mentions légales").
- No CI/CD, no GitHub Actions, no automated deploy (spec: "Hors périmètre").
- No heavy test framework — only `node:test` (built into Node, not an npm dependency) for the pure logic module, plus a grep-based security check script and manual browser verification (spec: "Hors périmètre").

---

### Task 1: Project scaffolding, legal files, and static assets

**Files:**
- Create: `token-pto-gateway/.gitignore`
- Create: `token-pto-gateway/LICENSE`
- Create: `token-pto-gateway/README.md`
- Create: `token-pto-gateway/SECURITY.md`
- Create: `token-pto-gateway/src/assets/ai-logos/chatgpt.svg`
- Create: `token-pto-gateway/src/assets/ai-logos/claude.svg`
- Create: `token-pto-gateway/src/assets/ai-logos/gemini.svg`
- Create: `token-pto-gateway/src/assets/deckchair-logo.svg`

**Interfaces:**
- Produces: `src/assets/ai-logos/{chatgpt,claude,gemini}.svg` and `src/assets/deckchair-logo.svg`, referenced by `<img>` tags in Task 3's `index.html`.

- [ ] **Step 1: Create directory structure**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
mkdir -p src/assets/ai-logos tests scripts
```

- [ ] **Step 2: Copy the AI provider logos and deckchair logo from the existing token-pto site**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
cp "../github/token-pto/public/ai-logos/chatgpt.svg" src/assets/ai-logos/chatgpt.svg
cp "../github/token-pto/public/ai-logos/claude.svg" src/assets/ai-logos/claude.svg
cp "../github/token-pto/public/ai-logos/gemini.svg" src/assets/ai-logos/gemini.svg
cp "../github/token-pto/public/favicon.svg" src/assets/deckchair-logo.svg
ls src/assets/ai-logos/ src/assets/
```

Expected: all four files listed with non-zero size.

- [ ] **Step 3: Write `.gitignore`**

```text
node_modules/
*.log
.DS_Store
.env*
```

- [ ] **Step 4: Write `LICENSE`** (MIT, matching the parent `token-pto` project)

```text
MIT License

Copyright (c) 2026 Cyril Cuvier

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

- [ ] **Step 5: Write `SECURITY.md`**

```markdown
# Security Policy

Token PTO Gateway is a satirical, static, single-page toy. It has no backend,
no database, no authentication, and no server-side state.

## Data handling

- No API key, Bitcoin private key, or passphrase entered on this page is ever
  stored (no `localStorage`, `sessionStorage`, or cookies), logged (no
  `console.log`), or transmitted over the network.
- The page's Content-Security-Policy sets `connect-src 'none'`, so the browser
  itself blocks any outbound network request the page's JavaScript could ever
  attempt to make.
- All "token redemption" math and animations run entirely from values read
  once in a form handler and discarded immediately after.

## Reporting a vulnerability

This is a non-commercial joke project with no user accounts and no real
financial or AI functionality. If you still find a security issue (e.g. a way
for the page to make an outbound network call, or a way for entered data to
persist across a reload), open an issue on the project's GitHub repository.
```

- [ ] **Step 6: Write `README.md`**

```markdown
# Token PTO Gateway

A satirical "API Gateway for Out of Office Tokens." Enter fake AI provider
API keys, pick your vacation dates, click **I'M OUT OF THE OFFICE**, and
watch an animation "redeem" your unused AI tokens into vacation tokens —
with a fake Bitcoin payout screen at the end.

This is a joke. See the in-app legal notice for details.

## What this is not

- Not a real API gateway. No request is ever sent to ChatGPT, Claude, Gemini,
  or any other service.
- Not a wallet. Never enter a real Bitcoin private key or passphrase here, or
  anywhere else you don't fully control and understand.
- Not financial advice.

## Running locally

Open `src/index.html` directly in a browser, or serve the `src/` folder with
any static file server.

## Running the container

```bash
docker build -t token-pto-gateway .
docker run --rm -p 8080:8080 token-pto-gateway
```

Then open `http://localhost:8080/`.

## Development

Pure logic (the fake tokenomics math) lives in `src/logic.js` and is unit
tested with Node's built-in test runner (no dependencies required):

```bash
node --test tests/
```

A grep-based check guards against any code path that would send user input
over the network or persist it:

```bash
./scripts/check-no-network.sh
```
```

- [ ] **Step 7: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add .gitignore LICENSE README.md SECURITY.md src/assets
git commit -m "Scaffold project, legal files, and reused visual assets"
```

---

### Task 2: Pure tokenomics logic module (TDD)

**Files:**
- Create: `token-pto-gateway/src/logic.js`
- Test: `token-pto-gateway/tests/logic.test.mjs`

**Interfaces:**
- Produces: `computeOooDays(startDateStr, endDateStr): number`, `computeTokenYield(providerCount, oooDays): number` — both pure functions, exported from `src/logic.js` as ES module exports. Task 4's `app.js` imports these two names.

- [ ] **Step 1: Write the failing tests**

Create `tests/logic.test.mjs`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeOooDays, computeTokenYield } from '../src/logic.js';

test('computeOooDays returns whole days between two ISO dates', () => {
  assert.equal(computeOooDays('2026-08-01', '2026-08-08'), 7);
});

test('computeOooDays returns 0 when end is before or equal to start', () => {
  assert.equal(computeOooDays('2026-08-08', '2026-08-01'), 0);
  assert.equal(computeOooDays('2026-08-01', '2026-08-01'), 0);
});

test('computeOooDays returns 0 for invalid or missing dates', () => {
  assert.equal(computeOooDays('not-a-date', '2026-08-08'), 0);
  assert.equal(computeOooDays('', ''), 0);
});

test('computeTokenYield scales with provider count and days', () => {
  assert.equal(computeTokenYield(2, 7), 2 * 7 * 1337);
});

test('computeTokenYield returns 0 when providerCount or oooDays is 0 or negative', () => {
  assert.equal(computeTokenYield(0, 7), 0);
  assert.equal(computeTokenYield(2, 0), 0);
  assert.equal(computeTokenYield(-1, 7), 0);
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
node --test tests/
```

Expected: FAIL — `Cannot find module '../src/logic.js'`.

- [ ] **Step 3: Write minimal implementation**

Create `src/logic.js`:

```js
export function computeOooDays(startDateStr, endDateStr) {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) {
    return 0;
  }
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function computeTokenYield(providerCount, oooDays) {
  if (providerCount <= 0 || oooDays <= 0) {
    return 0;
  }
  return providerCount * oooDays * 1337;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
node --test tests/
```

Expected: PASS, 5 tests passing.

- [ ] **Step 5: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add src/logic.js tests/logic.test.mjs
git commit -m "Add pure tokenomics logic module with unit tests"
```

---

### Task 3: HTML skeleton and dark cloud-native theme

**Files:**
- Create: `token-pto-gateway/src/index.html`
- Create: `token-pto-gateway/src/styles.css`

**Interfaces:**
- Produces DOM elements/IDs consumed by Task 4's `app.js`:
  - `#gateway-form` (form element wrapping step 1)
  - `#provider-chatgpt-key`, `#provider-claude-key`, `#provider-gemini-key` (password inputs)
  - `#start-date`, `#end-date` (date inputs)
  - `#ooo-day-count` (element to display live day count)
  - `#submit-btn` (the "I'M OUT OF THE OFFICE" button, `disabled` by default)
  - `#step-form`, `#step-animation`, `#step-result` (the three `<section>`s toggled between steps)
  - `#animation-stage` (container the animation renders into)
  - `#boarding-pass` (result card container)
  - `#btc-card` (the locked Bitcoin card, starts with class `locked`)
  - `#btc-form`, `#btc-private-key`, `#btc-passphrase` (Bitcoin form and its two inputs)
  - `#legal-link`, `#legal-section` (footer link and legal/disclaimer section)

- [ ] **Step 1: Write `src/index.html`**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Token PTO Gateway</title>
  <link rel="icon" href="assets/deckchair-logo.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="topbar">
    <img src="assets/deckchair-logo.svg" alt="" class="logo" width="32" height="32" />
    <span class="brand">Token PTO Gateway</span>
    <span class="badge">Zero-shot redemption</span>
  </header>

  <main>
    <section id="step-form" class="step active">
      <h1>API Gateway for Out of Office Tokens</h1>
      <p class="tagline">Vector-native. RAG-secured payout. Cloud-agnostic idleness.</p>

      <form id="gateway-form">
        <div class="provider-row">
          <img src="assets/ai-logos/chatgpt.svg" alt="" class="provider-logo" width="24" height="24" />
          <label for="provider-chatgpt-key">ChatGPT API key</label>
          <input type="password" id="provider-chatgpt-key" placeholder="sk-..." autocomplete="off" />
          <button type="button" class="toggle-visibility" data-target="provider-chatgpt-key" aria-label="Show key">👁</button>
        </div>

        <div class="provider-row">
          <img src="assets/ai-logos/claude.svg" alt="" class="provider-logo" width="24" height="24" />
          <label for="provider-claude-key">Claude API key</label>
          <input type="password" id="provider-claude-key" placeholder="sk-ant-..." autocomplete="off" />
          <button type="button" class="toggle-visibility" data-target="provider-claude-key" aria-label="Show key">👁</button>
        </div>

        <div class="provider-row">
          <img src="assets/ai-logos/gemini.svg" alt="" class="provider-logo" width="24" height="24" />
          <label for="provider-gemini-key">Gemini API key</label>
          <input type="password" id="provider-gemini-key" placeholder="AIza..." autocomplete="off" />
          <button type="button" class="toggle-visibility" data-target="provider-gemini-key" aria-label="Show key">👁</button>
        </div>

        <div class="date-row">
          <label for="start-date">Vacation start</label>
          <input type="date" id="start-date" />
          <label for="end-date">Vacation end</label>
          <input type="date" id="end-date" />
        </div>

        <p class="ooo-counter">Out-of-office days detected: <span id="ooo-day-count">0</span></p>

        <button type="submit" id="submit-btn" disabled>I'M OUT OF THE OFFICE</button>
      </form>
    </section>

    <section id="step-animation" class="step">
      <div id="animation-stage" aria-live="polite"></div>
    </section>

    <section id="step-result" class="step">
      <div id="boarding-pass" class="glass-card"></div>

      <div id="btc-card" class="glass-card locked">
        <h2>Redeem community pool as Bitcoin</h2>
        <p class="btc-hint">Unlocks once your tokens have finished redeeming.</p>
        <form id="btc-form">
          <label for="btc-private-key">Wallet private key</label>
          <input type="password" id="btc-private-key" autocomplete="off" disabled />
          <label for="btc-passphrase">Recovery passphrase</label>
          <input type="password" id="btc-passphrase" autocomplete="off" disabled />
          <button type="submit" id="btc-submit" disabled>Recover my funds</button>
        </form>
      </div>
    </section>
  </main>

  <footer>
    <button type="button" id="legal-link">Legal notice</button>
  </footer>

  <div id="legal-section" hidden>
    <div class="legal-panel">
      <h2>Legal notice</h2>
      <p>This page is a joke. Nothing here is real.</p>
      <ul>
        <li>No API key you enter is ever sent anywhere or stored anywhere. There is no server behind this page.</li>
        <li>No AI provider token is actually exchanged, redeemed, or converted.</li>
        <li>This is not a financial service and nothing here is financial advice.</li>
        <li>Never enter a real Bitcoin private key or recovery passphrase on this site, or on any site. Doing so on a real wallet elsewhere would let anyone who sees it steal your funds.</li>
        <li>You are solely responsible for how you use this page.</li>
      </ul>
      <button type="button" id="legal-close">Close</button>
    </div>
  </div>

  <script type="module" src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: Write `src/styles.css`**

```css
:root {
  color-scheme: dark;
  --bg-start: #05010f;
  --bg-end: #0a1a2f;
  --cyan: #4dd8ff;
  --violet: #9b6bff;
  --glass-bg: rgba(255, 255, 255, 0.06);
  --glass-border: rgba(255, 255, 255, 0.14);
  --text: #eaf2ff;
  --muted: #9fb0c9;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  font-family: "JetBrains Mono", "SFMono-Regular", ui-monospace, Menlo, monospace;
  color: var(--text);
  background: radial-gradient(ellipse at top, var(--bg-end), var(--bg-start));
  display: flex;
  flex-direction: column;
}

.topbar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
}

.brand { font-weight: 700; letter-spacing: 0.02em; }

.badge {
  margin-left: auto;
  font-size: 0.7rem;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  color: var(--cyan);
  background: rgba(77, 216, 255, 0.08);
}

main {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 2rem 1rem 4rem;
}

.step { display: none; width: 100%; max-width: 640px; }
.step.active { display: block; }

h1 { font-size: 1.6rem; margin-bottom: 0.25rem; }
.tagline { color: var(--muted); margin-top: 0; margin-bottom: 1.5rem; }

.glass-card {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 0 40px rgba(77, 216, 255, 0.05);
}

.provider-row {
  display: grid;
  grid-template-columns: 24px 140px 1fr 32px;
  align-items: center;
  gap: 0.75rem;
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  padding: 0.6rem 0.8rem;
  margin-bottom: 0.6rem;
}

.provider-row input {
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid var(--glass-border);
  border-radius: 8px;
  padding: 0.5rem 0.6rem;
  color: var(--text);
  font-family: inherit;
}

.toggle-visibility {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
}

.date-row {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
  margin: 1rem 0;
}

.date-row input {
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid var(--glass-border);
  border-radius: 8px;
  padding: 0.5rem 0.6rem;
  color: var(--text);
  font-family: inherit;
}

.ooo-counter { color: var(--muted); }

#submit-btn, #btc-submit {
  width: 100%;
  padding: 0.9rem;
  font-family: inherit;
  font-weight: 700;
  letter-spacing: 0.04em;
  border-radius: 12px;
  border: 1px solid var(--cyan);
  background: linear-gradient(120deg, rgba(77, 216, 255, 0.25), rgba(155, 107, 255, 0.25));
  color: var(--text);
  cursor: pointer;
  box-shadow: 0 0 20px rgba(77, 216, 255, 0.25);
}

#submit-btn:disabled, #btc-submit:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  box-shadow: none;
}

#animation-stage {
  min-height: 320px;
  position: relative;
}

#btc-card.locked { opacity: 0.4; pointer-events: none; }
#btc-card .btc-hint { color: var(--muted); font-size: 0.85rem; }

footer {
  text-align: center;
  padding: 1.5rem;
}

#legal-link {
  background: none;
  border: none;
  color: var(--muted);
  text-decoration: underline;
  cursor: pointer;
  font-family: inherit;
}

#legal-section {
  position: fixed;
  inset: 0;
  background: rgba(5, 1, 15, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

#legal-section[hidden] { display: none; }

.legal-panel {
  max-width: 560px;
  background: var(--bg-end);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  padding: 1.5rem;
}

.legal-panel li { margin-bottom: 0.5rem; line-height: 1.4; }
```

- [ ] **Step 3: Verify visually**

Open `src/index.html` directly in a browser (`open src/index.html` on macOS). Confirm: dark theme renders, three provider rows with logos show, dates render, submit button visible but disabled, footer "Legal notice" link present, clicking it shows the legal panel and closes on "Close".

- [ ] **Step 4: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add src/index.html src/styles.css
git commit -m "Add HTML skeleton and dark cloud-native theme"
```

---

### Task 4: Form wiring — validation, live day counter, legal panel toggle

**Files:**
- Create: `token-pto-gateway/src/app.js`

**Interfaces:**
- Consumes: `computeOooDays(startDateStr, endDateStr): number` and `computeTokenYield(providerCount, oooDays): number` from `src/logic.js` (Task 2). DOM IDs from Task 3.
- Produces: module-level `initGatewayForm()` behavior wired on `DOMContentLoaded`; no exports needed by later tasks except that Task 6 and Task 7 extend this same file's `gateway-form` submit handler (documented inline below so later tasks know exactly what to add to).

- [ ] **Step 1: Write `src/app.js` (form logic only)**

```js
import { computeOooDays, computeTokenYield } from './logic.js';

function bindVisibilityToggles() {
  document.querySelectorAll('.toggle-visibility').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      target.type = target.type === 'password' ? 'text' : 'password';
    });
  });
}

function bindLegalPanel() {
  const legalLink = document.getElementById('legal-link');
  const legalSection = document.getElementById('legal-section');
  const legalClose = document.getElementById('legal-close');
  legalLink.addEventListener('click', () => { legalSection.hidden = false; });
  legalClose.addEventListener('click', () => { legalSection.hidden = true; });
}

function getFormState() {
  const startDate = document.getElementById('start-date').value;
  const endDate = document.getElementById('end-date').value;
  const chatgptKey = document.getElementById('provider-chatgpt-key').value;
  const claudeKey = document.getElementById('provider-claude-key').value;
  const geminiKey = document.getElementById('provider-gemini-key').value;
  return { startDate, endDate, chatgptKey, claudeKey, geminiKey };
}

function updateLiveCounters() {
  const { startDate, endDate, chatgptKey, claudeKey, geminiKey } = getFormState();
  const oooDays = computeOooDays(startDate, endDate);
  document.getElementById('ooo-day-count').textContent = String(oooDays);

  const providerCount = [chatgptKey, claudeKey, geminiKey].filter((v) => v.length > 0).length;
  const hasDates = oooDays > 0;
  document.getElementById('submit-btn').disabled = !(providerCount > 0 && hasDates);
}

function bindLiveCounters() {
  ['start-date', 'end-date', 'provider-chatgpt-key', 'provider-claude-key', 'provider-gemini-key']
    .forEach((id) => document.getElementById(id).addEventListener('input', updateLiveCounters));
}

function showStep(stepId) {
  document.querySelectorAll('.step').forEach((el) => el.classList.remove('active'));
  document.getElementById(stepId).classList.add('active');
}

function handleGatewaySubmit(event) {
  event.preventDefault();
  const { startDate, endDate, chatgptKey, claudeKey, geminiKey } = getFormState();
  const oooDays = computeOooDays(startDate, endDate);
  const providers = [
    { name: 'ChatGPT', keyLength: chatgptKey.length },
    { name: 'Claude', keyLength: claudeKey.length },
    { name: 'Gemini', keyLength: geminiKey.length },
  ].filter((p) => p.keyLength > 0);

  // Clear sensitive inputs immediately; nothing beyond this point keeps a
  // reference to the raw key strings themselves, only derived numbers.
  document.getElementById('provider-chatgpt-key').value = '';
  document.getElementById('provider-claude-key').value = '';
  document.getElementById('provider-gemini-key').value = '';

  showStep('step-animation');
  // Task 6 attaches the redemption animation here, called with (providers, oooDays).
  window.__runRedemptionAnimation(providers, oooDays);
}

export function initGatewayForm() {
  bindVisibilityToggles();
  bindLegalPanel();
  bindLiveCounters();
  document.getElementById('gateway-form').addEventListener('submit', handleGatewaySubmit);
}

document.addEventListener('DOMContentLoaded', initGatewayForm);
```

Note: `window.__runRedemptionAnimation` is a deliberate, narrow integration seam — Task 6 defines it in the same `app.js` file (not truly global state carrying user data, just a function reference) so the animation module can be added without restructuring this handler. When Task 6 lands, replace this call convention by importing the animation function directly instead of via `window` (see Task 6 Step 1 note).

- [ ] **Step 2: Manual verification**

Open `src/index.html` in a browser. Fill one provider key and both dates. Confirm the day counter updates live and the submit button becomes enabled. Clear the key and confirm the button disables again. Submit with the button enabled (it will throw a `TypeError` about `window.__runRedemptionAnimation` not being a function — expected until Task 6; confirm in the browser console that the error is exactly that, and that the provider key inputs were already cleared to `''` before the throw, by inspecting the DOM inputs).

- [ ] **Step 3: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add src/app.js
git commit -m "Wire gateway form validation and live OOO day counter"
```

---

### Task 5: Security grep guard script

**Files:**
- Create: `token-pto-gateway/scripts/check-no-network.sh`

**Interfaces:**
- Produces: an executable shell script, exit code 0 when clean, exit code 1 with a message when a forbidden pattern is found. Used by Task 8 and Task 10 as a repeatable check; not imported by any JS.

- [ ] **Step 1: Write `scripts/check-no-network.sh`**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

PATTERN='fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|document\.cookie|console\.(log|info|debug|warn|error)'

if grep -rnE "$PATTERN" src/*.js; then
  echo "FAIL: forbidden network/storage/logging pattern found in src/*.js" >&2
  exit 1
fi

echo "OK: no forbidden network/storage/logging patterns in src/*.js"
```

- [ ] **Step 2: Make it executable and run it**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
chmod +x scripts/check-no-network.sh
./scripts/check-no-network.sh
```

Expected: `OK: no forbidden network/storage/logging patterns in src/*.js` (Task 4's `app.js` contains none of these patterns).

- [ ] **Step 3: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add scripts/check-no-network.sh
git commit -m "Add grep-based guard script against network calls and storage"
```

---

### Task 6: Token redemption animation

**Files:**
- Modify: `token-pto-gateway/src/app.js`
- Modify: `token-pto-gateway/src/styles.css`

**Interfaces:**
- Consumes: `computeTokenYield(providerCount, oooDays): number` from `src/logic.js`; `providers: {name: string, keyLength: number}[]` and `oooDays: number` as passed from Task 4's `handleGatewaySubmit`.
- Produces: `runRedemptionAnimation(providers, oooDays)` function, called at the end of the animation to trigger `showResultStep(providers, oooDays)` (defined in Task 7 — this task calls it via direct in-file function reference since it lives in the same `app.js`, not via `window`).

- [ ] **Step 1: Replace the `window.__runRedemptionAnimation` seam with a direct function**

In `src/app.js`, replace the line `window.__runRedemptionAnimation(providers, oooDays);` inside `handleGatewaySubmit` with:

```js
  runRedemptionAnimation(providers, oooDays);
```

And remove the `window.__runRedemptionAnimation` note comment above `initGatewayForm` (it's no longer needed once this direct call exists).

- [ ] **Step 2: Add the animation functions to `src/app.js`**

Add above `function handleGatewaySubmit`:

```js
const PROVIDER_SCENES = {
  ChatGPT: 'builds a sandcastle',
  Claude: 'packs a suitcase',
  Gemini: 'floats on an inner tube',
};

function buildProviderScene(provider, oooDays) {
  const tokenCount = Math.min(computeTokenYield(1, oooDays) / 100, 40) || 1;
  const scene = document.createElement('div');
  scene.className = 'provider-scene';
  scene.innerHTML = `
    <p class="scene-caption">${provider.name} ${PROVIDER_SCENES[provider.name] || 'redeems tokens'}</p>
    <div class="scene-tokens"></div>
  `;
  const tokensEl = scene.querySelector('.scene-tokens');
  for (let i = 0; i < Math.round(tokenCount); i += 1) {
    const token = document.createElement('span');
    token.className = 'flying-token';
    token.style.animationDelay = `${i * 60}ms`;
    token.style.left = `${(i * 37) % 100}%`;
    token.textContent = '◈';
    tokensEl.appendChild(token);
  }
  return scene;
}

function runRedemptionAnimation(providers, oooDays) {
  const stage = document.getElementById('animation-stage');
  stage.innerHTML = '<img src="assets/deckchair-logo.svg" alt="" class="deckchair-deploy" width="64" height="64" />';

  providers.forEach((provider, index) => {
    setTimeout(() => {
      stage.appendChild(buildProviderScene(provider, oooDays));
    }, 500 + index * 700);
  });

  const totalDelay = 500 + providers.length * 700 + 900;
  setTimeout(() => showResultStep(providers, oooDays), totalDelay);
}
```

- [ ] **Step 3: Add animation styles to `src/styles.css`**

```css
.deckchair-deploy {
  display: block;
  margin: 2rem auto 1rem;
  animation: drop-in 0.6s ease-out;
}

@keyframes drop-in {
  from { transform: translateY(-40px) scale(0.6); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}

.provider-scene {
  position: relative;
  height: 70px;
  margin-bottom: 0.5rem;
}

.scene-caption { color: var(--muted); font-size: 0.85rem; margin: 0 0 0.25rem; }

.scene-tokens { position: relative; height: 40px; }

.flying-token {
  position: absolute;
  top: 20px;
  color: var(--cyan);
  font-size: 1rem;
  animation: token-flight 0.8s ease-in forwards;
}

@keyframes token-flight {
  from { transform: translateY(-30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
```

- [ ] **Step 4: Run the security guard script**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
./scripts/check-no-network.sh
```

Expected: `OK: no forbidden network/storage/logging patterns in src/*.js`.

- [ ] **Step 5: Manual verification**

Open `src/index.html`, fill all three provider keys and valid dates, submit. Confirm: the deckchair logo drops in, then three provider scenes appear one after another with floating token glyphs, and after all scenes finish the app moves to the result step (Task 7 renders an empty/placeholder result section for now — confirm no console errors other than possibly a `showResultStep is not defined` if Task 7 hasn't landed yet, which is expected at this point in the plan).

- [ ] **Step 6: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add src/app.js src/styles.css
git commit -m "Add token redemption animation with per-provider scenes"
```

---

### Task 7: Result screen and Bitcoin card unlock

**Files:**
- Modify: `token-pto-gateway/src/app.js`

**Interfaces:**
- Consumes: `computeTokenYield(providerCount, oooDays): number` from `src/logic.js`; `providers` and `oooDays` as passed from Task 6's `runRedemptionAnimation`.
- Produces: `showResultStep(providers, oooDays)`, called by Task 6. Unlocks `#btc-card` and enables its inputs/button.

- [ ] **Step 1: Add `showResultStep` to `src/app.js`**

Add above `function runRedemptionAnimation` (so it's defined before use, since these are regular function declarations they're hoisted, but keep the file readable top-to-bottom in call order):

```js
function showResultStep(providers, oooDays) {
  const tokenYield = computeTokenYield(providers.length, oooDays);
  const boardingPass = document.getElementById('boarding-pass');
  boardingPass.innerHTML = `
    <h2>Redemption complete</h2>
    <p class="boarding-row"><span>Providers redeemed</span><strong>${providers.map((p) => p.name).join(', ')}</strong></p>
    <p class="boarding-row"><span>Out-of-office days</span><strong>${oooDays}</strong></p>
    <p class="boarding-row"><span>Vacation tokens issued</span><strong>${tokenYield.toLocaleString('en-US')} VTK</strong></p>
  `;

  showStep('step-result');
  unlockBtcCard();
}

function unlockBtcCard() {
  const btcCard = document.getElementById('btc-card');
  btcCard.classList.remove('locked');
  document.getElementById('btc-private-key').disabled = false;
  document.getElementById('btc-passphrase').disabled = false;
  document.getElementById('btc-submit').disabled = false;
}
```

- [ ] **Step 2: Add boarding pass row styling to `src/styles.css`**

```css
.boarding-row {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px dashed var(--glass-border);
  padding: 0.4rem 0;
  margin: 0;
}
```

- [ ] **Step 3: Run the security guard script**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
./scripts/check-no-network.sh
```

Expected: `OK: no forbidden network/storage/logging patterns in src/*.js`.

- [ ] **Step 4: Manual verification**

Repeat the Task 6 manual flow end to end. Confirm the result step now shows a boarding-pass card with provider names, OOO days, and a token count, and that the Bitcoin card visually unlocks (no longer dimmed) with its inputs and button enabled.

- [ ] **Step 5: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add src/app.js src/styles.css
git commit -m "Add boarding pass result screen and Bitcoin card unlock"
```

---

### Task 8: Bitcoin form — cosmetic-only submission

**Files:**
- Modify: `token-pto-gateway/src/app.js`

**Interfaces:**
- Consumes: DOM IDs `#btc-form`, `#btc-private-key`, `#btc-passphrase` from Task 3.
- Produces: nothing consumed by later tasks — this is the last piece of app behavior.

- [ ] **Step 1: Add the Bitcoin form handler to `src/app.js`**

Add a new function and call it from `initGatewayForm`:

```js
function handleBtcSubmit(event) {
  event.preventDefault();
  const privateKeyInput = document.getElementById('btc-private-key');
  const passphraseInput = document.getElementById('btc-passphrase');

  // Read once, purely to size the cosmetic "conversion" animation, then
  // discard immediately. Nothing derived from these values is stored,
  // logged, or reused outside this handler's scope.
  const conversionWeight = Math.min(privateKeyInput.value.length + passphraseInput.value.length, 60);
  privateKeyInput.value = '';
  passphraseInput.value = '';

  const btcCard = document.getElementById('btc-card');
  const resultEl = document.createElement('p');
  resultEl.className = 'btc-conversion-result';
  resultEl.textContent = `Converting ${conversionWeight} conceptual units into imaginary BTC...`;
  btcCard.appendChild(resultEl);

  setTimeout(() => {
    resultEl.textContent = 'Imaginary funds "recovered". None of this was real.';
  }, 1200);
}
```

In `initGatewayForm`, add this line alongside the existing `gateway-form` binding:

```js
  document.getElementById('btc-form').addEventListener('submit', handleBtcSubmit);
```

- [ ] **Step 2: Add conversion result styling to `src/styles.css`**

```css
.btc-conversion-result {
  margin-top: 0.75rem;
  color: var(--cyan);
  font-size: 0.85rem;
}
```

- [ ] **Step 3: Run the security guard script**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
./scripts/check-no-network.sh
```

Expected: `OK: no forbidden network/storage/logging patterns in src/*.js`.

- [ ] **Step 4: Manual verification**

Complete the full flow through to the result step. Type into the Bitcoin private key and passphrase fields, submit. Confirm a "Converting... / recovered" message appears, and inspect the DOM (browser dev tools) to confirm both inputs are empty immediately after submit.

- [ ] **Step 5: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add src/app.js src/styles.css
git commit -m "Add cosmetic-only Bitcoin recovery form handling"
```

---

### Task 9: nginx config and Dockerfile on a SUSE BCI base image

**Files:**
- Create: `token-pto-gateway/nginx.conf`
- Create: `token-pto-gateway/Dockerfile`

**Interfaces:**
- Produces: a Docker image serving `src/` as static content on port 8080 with the spec's security headers.

- [ ] **Step 1: Inspect the SUSE BCI nginx image's defaults before overwriting them**

```bash
docker pull registry.suse.com/bci/nginx:1.25
docker run --rm registry.suse.com/bci/nginx:1.25 cat /etc/nginx/nginx.conf
docker run --rm registry.suse.com/bci/nginx:1.25 id
```

Note the default `root` directive, listen port, and the user nginx runs as (SUSE's BCI nginx image runs as a non-root `nginx` user and listens on port 8080 by default, serving from `/srv/www/htdocs` — confirm this against the actual output before continuing, and adjust Steps 2–3 below if the inspected image differs).

- [ ] **Step 2: Write `nginx.conf`**

```nginx
worker_processes 1;
events {
  worker_connections 1024;
}
http {
  include       mime.types;
  default_type  application/octet-stream;
  access_log off;
  sendfile on;

  server {
    listen 8080;
    server_name _;
    root /srv/www/htdocs;
    index index.html;

    add_header Content-Security-Policy "default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header Referrer-Policy "no-referrer" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), usb=(), payment=()" always;

    location / {
      try_files $uri $uri/ =404;
    }
  }
}
```

- [ ] **Step 3: Write `Dockerfile`**

```dockerfile
FROM registry.suse.com/bci/nginx:1.25

COPY nginx.conf /etc/nginx/nginx.conf
COPY src/ /srv/www/htdocs/

USER nginx
EXPOSE 8080
```

- [ ] **Step 4: Build the image**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
docker build -t token-pto-gateway .
```

Expected: build succeeds. If it fails because the base image's writable paths differ from `/srv/www/htdocs` or the config path differs from `/etc/nginx/nginx.conf`, use the Step 1 inspection output to correct both this Dockerfile and `nginx.conf`, then rebuild.

- [ ] **Step 5: Run and verify headers and content**

```bash
docker run --rm -d -p 8080:8080 --name token-pto-gateway-test token-pto-gateway
sleep 1
curl -sI http://localhost:8080/
curl -s http://localhost:8080/ | grep -o "<title>.*</title>"
docker stop token-pto-gateway-test
```

Expected: the `curl -sI` output includes `content-security-policy: ... connect-src 'none' ...`, `x-frame-options: DENY`, `referrer-policy: no-referrer`, and `x-content-type-options: nosniff`; the title check prints `<title>Token PTO Gateway</title>`.

- [ ] **Step 6: Commit**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add nginx.conf Dockerfile
git commit -m "Add nginx config and Dockerfile on SUSE BCI base image"
```

---

### Task 10: End-to-end verification and security review passes

**Files:** none created; this task verifies the whole project.

**Interfaces:** none — terminal task.

- [ ] **Step 1: Run the full automated check suite**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
node --test tests/
./scripts/check-no-network.sh
```

Expected: all `node:test` tests pass; the guard script prints `OK`.

- [ ] **Step 2: Manual golden-path browser test**

Run the container (`docker run --rm -p 8080:8080 token-pto-gateway`) and open `http://localhost:8080/` in a real browser. Walk through: fill all three provider keys and valid vacation dates → submit → watch the redemption animation play for all three providers → confirm the boarding-pass result renders with a non-zero token count → confirm the Bitcoin card is unlocked → submit the Bitcoin form → confirm the cosmetic conversion message appears → open the legal notice link and confirm the disclaimer text is readable and closes correctly.

- [ ] **Step 3: Manual edge-case browser test**

Test: submitting with only one provider key filled (should still work); submitting with an end date before the start date (submit button should stay disabled, day counter should show 0); reloading the page mid-flow (should return to a blank step-form with no leftover values, confirming nothing persisted).

- [ ] **Step 4: Run the security-review skill**

Invoke the `security-review` skill against the full `token-pto-gateway/` project (frontend JS, nginx config, Dockerfile) and address any findings it reports before considering the project complete, per the spec's requirement for "plusieurs passes de revue sécurité."

- [ ] **Step 5: Final commit (if the security review produced fixes)**

```bash
cd "/Users/cyril/Documents/Cyril_Brain/00-INBOX/FUN/TOKEN PTO/token-pto-gateway"
git add -A
git status
git commit -m "Apply security review fixes"
```

(Skip this step if the security review found nothing to change.)
