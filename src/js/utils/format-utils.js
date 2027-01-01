const TIERS = [
  [1_000_000_000, 'B'],
  [1_000_000, 'M'],
  [1_000, 'k'],
];

export function compactNumber(n) {
  const tier = TIERS.find(([size]) => n >= size);
  if (!tier) return String(n);
  const [size, suffix] = tier;
  const value = Math.round((n / size) * 10) / 10;
  if (value >= 1000 && size < 1_000_000_000) return compactNumber(size * 1000);
  return `${value}${suffix}`;
}

export function currentGitHubWrappedYear(now = new Date()) {
  return now.getMonth() < 6 ? now.getFullYear() - 1 : now.getFullYear();
}
