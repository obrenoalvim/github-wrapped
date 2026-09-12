import { describe, it, expect } from 'vitest';
import { mixColor, hexToRgba } from './color-utils.js';

describe('mixColor', () => {
  it('returns the first color at t=0', () => {
    expect(mixColor('#000000', '#ffffff', 0)).toBe('rgb(0, 0, 0)');
  });

  it('returns the second color at t=1', () => {
    expect(mixColor('#000000', '#ffffff', 1)).toBe('rgb(255, 255, 255)');
  });

  it('blends proportionally in between', () => {
    expect(mixColor('#000000', '#ffffff', 0.5)).toBe('rgb(128, 128, 128)');
  });
});

describe('hexToRgba', () => {
  it('converts a hex color and alpha to an rgba string', () => {
    expect(hexToRgba('#e8823c', 0.5)).toBe('rgba(232, 130, 60, 0.5)');
  });

  it('handles full opacity', () => {
    expect(hexToRgba('#000000', 1)).toBe('rgba(0, 0, 0, 1)');
  });
});
