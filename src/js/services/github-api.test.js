import { describe, it, expect } from 'vitest';
import { aggregateLanguages } from './github-api.js';

describe('aggregateLanguages', () => {
  it('ignores forks and repos without a language', () => {
    const repos = [
      { language: 'JavaScript', fork: false, stargazers_count: 0 },
      { language: 'Python', fork: true, stargazers_count: 100 },
      { language: null, fork: false, stargazers_count: 5 },
    ];
    const result = aggregateLanguages(repos);
    expect(result).toEqual([{ name: 'JavaScript', pct: 1 }]);
  });

  it('weighs languages by repo count and stars, sorted descending', () => {
    const repos = [
      { language: 'JavaScript', fork: false, stargazers_count: 0 },
      { language: 'Rust', fork: false, stargazers_count: 100 },
    ];
    const result = aggregateLanguages(repos);
    expect(result[0].name).toBe('Rust');
    expect(result[1].name).toBe('JavaScript');
    expect(result[0].pct + result[1].pct).toBeCloseTo(1);
  });

  it('caps the result at 5 languages', () => {
    const repos = ['A', 'B', 'C', 'D', 'E', 'F'].map((language) => ({
      language,
      fork: false,
      stargazers_count: 0,
    }));
    expect(aggregateLanguages(repos)).toHaveLength(5);
  });

  it('returns an empty array when there is nothing to aggregate', () => {
    expect(aggregateLanguages([])).toEqual([]);
  });
});
