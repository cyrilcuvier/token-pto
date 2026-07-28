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

// Rough real-world reference: paid AI plans (ChatGPT Plus, Claude Pro,
// Gemini Advanced) commonly allot on the order of 100,000+ tokens per day,
// per platform, per user — most of it unused day to day. 120,000 is a
// conservative blended estimate across the three, used here as the "idle
// capacity" rate this satirical calculator extrapolates from.
export const TOKENS_PER_PROVIDER_PER_DAY = 120_000;

export function computeTokenYield(providerCount, oooDays) {
  if (providerCount <= 0 || oooDays <= 0) {
    return 0;
  }
  return providerCount * oooDays * TOKENS_PER_PROVIDER_PER_DAY;
}

export function formatTokenCount(tokenCount) {
  if (tokenCount >= 1_000_000) {
    return `${(tokenCount / 1_000_000).toFixed(1)}M`;
  }
  if (tokenCount >= 1_000) {
    return `${(tokenCount / 1_000).toFixed(1)}K`;
  }
  return String(tokenCount);
}
