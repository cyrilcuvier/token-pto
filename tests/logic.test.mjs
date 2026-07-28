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
