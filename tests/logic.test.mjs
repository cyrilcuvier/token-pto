import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeOooDays, computeTokenYield, formatTokenCount, TOKENS_PER_PROVIDER_PER_DAY } from '../src/logic.js';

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
  assert.equal(computeTokenYield(2, 7), 1_680_000);
});

test('TOKENS_PER_PROVIDER_PER_DAY is the documented real-world reference value', () => {
  assert.equal(TOKENS_PER_PROVIDER_PER_DAY, 120_000);
});

test('computeTokenYield returns 0 when providerCount or oooDays is 0 or negative', () => {
  assert.equal(computeTokenYield(0, 7), 0);
  assert.equal(computeTokenYield(2, 0), 0);
  assert.equal(computeTokenYield(-1, 7), 0);
});

test('formatTokenCount returns the raw number below 1,000', () => {
  assert.equal(formatTokenCount(0), '0');
  assert.equal(formatTokenCount(999), '999');
});

test('formatTokenCount formats thousands with a K suffix', () => {
  assert.equal(formatTokenCount(1000), '1.0K');
  assert.equal(formatTokenCount(28077), '28.1K');
});

test('formatTokenCount formats millions with an M suffix', () => {
  assert.equal(formatTokenCount(1_000_000), '1.0M');
  assert.equal(formatTokenCount(2_500_000), '2.5M');
});
