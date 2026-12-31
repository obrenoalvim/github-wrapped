import { describe, it, expect } from 'vitest';
import { compactNumber } from './format-utils.js';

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
