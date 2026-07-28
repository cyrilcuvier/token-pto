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

export function initGatewayForm() {
  bindVisibilityToggles();
  bindLegalPanel();
  bindLiveCounters();
  document.getElementById('gateway-form').addEventListener('submit', handleGatewaySubmit);
  document.getElementById('btc-form').addEventListener('submit', handleBtcSubmit);
}

document.addEventListener('DOMContentLoaded', initGatewayForm);
