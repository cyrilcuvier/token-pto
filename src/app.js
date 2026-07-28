import { computeOooDays, computeTokenYield, formatTokenCount } from './logic.js';

function bindVisibilityToggles() {
  document.querySelectorAll('.toggle-visibility').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      target.type = target.type === 'password' ? 'text' : 'password';
      btn.setAttribute('aria-label', target.type === 'password' ? 'Show key' : 'Hide key');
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


const BURST_EMOJI = ['🏖️', '🍹', '🌊', '🏝️', '☀️', '🩴'];

function buildTokenBurst(tokenYield) {
  const burst = document.createElement('div');
  burst.className = 'token-burst';
  const emojiCount = Math.min(Math.max(Math.round(tokenYield / 120000), 4), 20);
  for (let i = 0; i < emojiCount; i += 1) {
    const span = document.createElement('span');
    span.className = 'burst-emoji';
    span.textContent = BURST_EMOJI[i % BURST_EMOJI.length];
    span.style.animationDelay = `${i * 90}ms`;
    span.style.left = `${(i * 53) % 100}%`;
    burst.appendChild(span);
  }
  return burst;
}

function showResultStep(providers, oooDays) {
  const tokenYield = computeTokenYield(providers.length, oooDays);
  const boardingPass = document.getElementById('boarding-pass');
  boardingPass.innerHTML = `
    <h2>Redemption complete</h2>
    <p class="token-hero">${formatTokenCount(tokenYield)}<span class="token-hero-unit"> VTK</span></p>
    <p class="token-hero-exact">${tokenYield.toLocaleString('en-US')} vacation tokens issued exactly</p>
    <p class="boarding-row"><span>Providers redeemed</span><strong>${providers.map((p) => p.name).join(', ')}</strong></p>
    <p class="boarding-row"><span>Out-of-office days</span><strong>${oooDays}</strong></p>
    <p class="token-hero-factoid">Real-world basis: paid AI plans commonly grant well over 100,000 tokens per day, per platform, per user &mdash; most of it quietly unused. This gateway just does the math on what your vacation is worth in raw idle compute.</p>
  `;
  boardingPass.appendChild(buildTokenBurst(tokenYield));

  showStep('step-result');
  unlockBtcCard();
}

function unlockBtcCard() {
  const btcCard = document.getElementById('btc-card');
  btcCard.classList.remove('locked');
  document.getElementById('btc-private-key').disabled = false;
  document.getElementById('btc-submit').disabled = false;
}
const PROVIDER_SCENES = {
  ChatGPT: { caption: 'builds a sandcastle', emoji: '🏖️' },
  Claude: { caption: 'packs a suitcase', emoji: '🧳' },
  Gemini: { caption: 'floats on an inner tube', emoji: '🛟' },
};

const REDEMPTION_EQUATIONS = [
  '∫₀^∞ e^-x² dx = √π / 2',
  '∂²ψ/∂t² = c² ∇²ψ',
  'Σ_{n=1}^∞ 1/n² = π² / 6',
  'lim_{x→0} sin(x)/x = 1',
  '∇ × E = -∂B/∂t',
  'dP/dt = rP(1 - P/K)',
  'f(x) = Σ aₙ (x - c)ⁿ',
  '∮ E · dA = Q_enc / ε₀',
];

function buildEquationDrift(count) {
  const container = document.createElement('div');
  container.className = 'scene-equations';
  for (let i = 0; i < count; i += 1) {
    const span = document.createElement('span');
    span.className = 'floating-equation';
    span.textContent = REDEMPTION_EQUATIONS[(i * 3) % REDEMPTION_EQUATIONS.length];
    span.style.animationDelay = `${i * 450}ms`;
    span.style.left = `${(i * 41) % 80}%`;
    container.appendChild(span);
  }
  return container;
}

function buildProviderScene(provider, oooDays) {
  const tokenCount = Math.min(computeTokenYield(1, oooDays) / 24000, 40) || 1;
  const scene = document.createElement('div');
  scene.className = 'provider-scene';
  const sceneInfo = PROVIDER_SCENES[provider.name] || { caption: 'redeems tokens', emoji: '◈' };
  scene.innerHTML = `
    <p class="scene-caption">${provider.name} ${sceneInfo.caption}</p>
    <div class="scene-tokens"></div>
  `;
  const tokensEl = scene.querySelector('.scene-tokens');
  for (let i = 0; i < Math.round(tokenCount); i += 1) {
    const token = document.createElement('span');
    token.className = 'flying-token';
    token.style.animationDelay = `${i * 60}ms`;
    token.style.left = `${(i * 37) % 100}%`;
    token.textContent = sceneInfo.emoji;
    tokensEl.appendChild(token);
  }
  scene.appendChild(buildEquationDrift(3));
  return scene;
}

function runRedemptionAnimation(providers, oooDays) {
  const stage = document.getElementById('animation-stage');
  stage.innerHTML = '<img src="assets/deckchair-logo.svg" alt="" class="deckchair-deploy" width="64" height="64" />';

  const sceneSpacing = 2200;
  providers.forEach((provider, index) => {
    setTimeout(() => {
      stage.appendChild(buildProviderScene(provider, oooDays));
    }, 500 + index * sceneSpacing);
  });

  const totalDelay = 500 + providers.length * sceneSpacing + 2600;
  setTimeout(() => showResultStep(providers, oooDays), totalDelay);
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
  runRedemptionAnimation(providers, oooDays);
}

let vacationDismissTimer = null;

function showVacationMessage() {
  const overlay = document.getElementById('vacation-message');
  if (vacationDismissTimer) {
    clearTimeout(vacationDismissTimer);
  }
  const dismiss = () => {
    overlay.hidden = true;
    overlay.removeEventListener('click', dismiss);
    clearTimeout(vacationDismissTimer);
    vacationDismissTimer = null;
  };
  overlay.hidden = false;
  overlay.addEventListener('click', dismiss);
  vacationDismissTimer = setTimeout(dismiss, 6000);
}

function handleBtcSubmit(event) {
  event.preventDefault();
  const privateKeyInput = document.getElementById('btc-private-key');

  // Read once, purely to size the cosmetic "conversion" animation, then
  // discard immediately. Nothing derived from this value is stored,
  // logged, or reused outside this handler's scope.
  const conversionWeight = Math.min(privateKeyInput.value.length, 60);
  privateKeyInput.value = '';

  const btcCard = document.getElementById('btc-card');
  btcCard.querySelectorAll('.btc-conversion-result').forEach((el) => el.remove());
  const resultEl = document.createElement('p');
  resultEl.className = 'btc-conversion-result';
  resultEl.textContent = `Converting ${conversionWeight} conceptual units into imaginary BTC...`;
  btcCard.appendChild(resultEl);

  setTimeout(() => {
    resultEl.textContent = 'Imaginary funds "recovered". None of this was real.';
  }, 1200);

  showVacationMessage();
}

function resetToForm() {
  document.getElementById('gateway-form').reset();
  ['provider-chatgpt-key', 'provider-claude-key', 'provider-gemini-key'].forEach((id) => {
    const input = document.getElementById(id);
    input.value = '';
    input.type = 'password';
  });
  document.querySelectorAll('.toggle-visibility[data-target]').forEach((btn) => {
    btn.setAttribute('aria-label', 'Show key');
  });
  document.getElementById('ooo-day-count').textContent = '0';
  document.getElementById('submit-btn').disabled = true;

  document.getElementById('animation-stage').innerHTML = '';
  document.getElementById('boarding-pass').innerHTML = '';

  const btcCard = document.getElementById('btc-card');
  btcCard.classList.add('locked');
  const conversionResult = btcCard.querySelector('.btc-conversion-result');
  if (conversionResult) {
    conversionResult.remove();
  }

  const privateKeyInput = document.getElementById('btc-private-key');
  privateKeyInput.value = '';
  privateKeyInput.disabled = true;
  document.getElementById('btc-submit').disabled = true;

  document.getElementById('vacation-message').hidden = true;

  showStep('step-form');
}

export function initGatewayForm() {
  bindVisibilityToggles();
  bindLegalPanel();
  bindLiveCounters();
  updateLiveCounters();
  document.getElementById('gateway-form').addEventListener('submit', handleGatewaySubmit);
  document.getElementById('btc-form').addEventListener('submit', handleBtcSubmit);
  document.getElementById('restart-btn').addEventListener('click', resetToForm);
}

document.addEventListener('DOMContentLoaded', initGatewayForm);
