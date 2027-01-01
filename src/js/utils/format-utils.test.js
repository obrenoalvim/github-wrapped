import { describe, it, expect } from 'vitest';
import { compactNumber, currentGitHubWrappedYear } from './format-utils.js';

describe('compactNumber', () => {
  it('leaves small numbers untouched', () => {
    expect(compactNumber(0)).toBe('0');
    expect(compactNumber(999)).toBe('999');
  });

  it('compacts thousands with a k suffix', () => {
    expect(compactNumber(1000)).toBe('1k');
    expect(compactNumber(1500)).toBe('1.5k');
    expect(compactNumber(999_600)).toBe('999.6k');
  });

  it('compacts millions with an M suffix', () => {
    expect(compactNumber(1_000_000)).toBe('1M');
    expect(compactNumber(2_500_000)).toBe('2.5M');
  });

  it('promotes a value that rounds up to 1000k to 1M', () => {
    expect(compactNumber(999_999)).toBe('1M');
  });

  it('compacts billions with a B suffix, promoting 999.999.999 too', () => {
    expect(compactNumber(999_999_999)).toBe('1B');
    expect(compactNumber(2_000_000_000)).toBe('2B');
  });
});

describe('currentGitHubWrappedYear', () => {
  it('uses the previous year in January and June, when the last 12 months span two years', () => {
    expect(currentGitHubWrappedYear(new Date(2027, 0, 1))).toBe(2026);
    expect(currentGitHubWrappedYear(new Date(2027, 5, 30))).toBe(2026);
  });

  it('uses the current year from July on', () => {
    expect(currentGitHubWrappedYear(new Date(2027, 6, 1))).toBe(2027);
    expect(currentGitHubWrappedYear(new Date(2026, 11, 31))).toBe(2026);
  });
});
