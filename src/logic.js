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
