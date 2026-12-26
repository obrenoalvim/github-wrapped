import { describe, it, expect } from 'vitest';
import en from './en.js';
import pt from './pt.js';

describe('translations', () => {
  it('en and pt have the same keys', () => {
    expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort());
  });
});
