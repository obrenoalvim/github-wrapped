import { describe, it, expect } from 'vitest';
import en from './en.js';
import pt from './pt.js';

describe('translations', () => {
  it('en and pt have the same keys', () => {
    expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort());
  });

  it('uses the singular for a single contribution', () => {
    expect(en.posterHeadlineContributions(1)).toBe('contribution in the last year');
    expect(pt.posterHeadlineContributions(1)).toBe('contribuição no último ano');
  });

  it.each([
    ['factRepoCount', 'public repository', 'repositório público'],
    ['factForkCount', 'fork', 'fork'],
    ['factTotalStars', 'star earned', 'estrela recebida'],
    ['factPrCount', 'pull request', 'pull request'],
    ['factIssueCount', 'issue opened', 'issue criada'],
    ['posterStatRepos', 'repository', 'repositório'],
    ['posterStatStars', 'star earned', 'estrela recebida'],
    ['posterStatPRs', 'pull request', 'pull request'],
    ['posterStatIssues', 'issue opened', 'issue criada'],
  ])('uses the singular in %s', (key, english, portuguese) => {
    expect(en[key](1)).toBe(english);
    expect(pt[key](1)).toBe(portuguese);
    expect(en[key](2)).not.toBe(english);
  });

  it('uses the singular verb for a single remaining request', () => {
    expect(pt.rateLimitLeft(1, 60)).toBe('Resta 1 de 60 consultas nesta hora.');
    expect(pt.rateLimitLeft(2, 60)).toBe('Restam 2 de 60 consultas nesta hora.');
  });
});
