import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  aggregateLanguages,
  fetchContributions,
  fetchGitHubWrappedData,
  fetchUser,
  getRateLimit,
  GitHubApiError,
  pickTopRepo,
} from './github-api.js';

const fakeGitHub = () =>
  vi.fn(async (url) => {
    const search = url.includes('/search/');
    let body = { login: 'octo' };
    if (search) body = { total_count: 0 };
    else if (url.includes('/repos?')) body = [];
    else if (url.includes('/graphql')) {
      const contributionCalendar = { totalContributions: 0, weeks: [] };
      body = { data: { user: { contributionsCollection: { contributionCalendar } } } };
    }
    const headers = {
      'x-ratelimit-limit': search ? '30' : '60',
      'x-ratelimit-remaining': search ? '1' : '12',
    };
    return Response.json(body, { headers });
  });

describe('fetchGitHubWrappedData', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('reads the core rate limit and ignores the search one', async () => {
    vi.stubGlobal('fetch', fakeGitHub());
    await fetchGitHubWrappedData('rate-user');
    expect(getRateLimit()).toEqual({ remaining: 12, limit: 60 });
  });

  it('serves the same user from memory for 10 minutes, ignoring case', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const fetchMock = fakeGitHub();
    vi.stubGlobal('fetch', fetchMock);

    await fetchGitHubWrappedData('Cache-User');
    const calls = fetchMock.mock.calls.length;
    await fetchGitHubWrappedData('cache-user');
    expect(fetchMock.mock.calls.length).toBe(calls);

    vi.setSystemTime(new Date('2026-01-01T00:09:59Z'));
    await fetchGitHubWrappedData('cache-user');
    expect(fetchMock.mock.calls.length).toBe(calls);

    vi.setSystemTime(new Date('2026-01-01T00:10:00Z'));
    await fetchGitHubWrappedData('cache-user');
    expect(fetchMock.mock.calls.length).toBeGreaterThan(calls);
  });

  it.each([
    ['search', '/search/'],
    ['contributions', '/graphql'],
  ])('does not keep a result when the %s query fails', async (name, path) => {
    const working = fakeGitHub();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url.includes(path)) throw new TypeError('Failed to fetch');
        return working(url);
      })
    );
    await fetchGitHubWrappedData(`failed-${name}`, 'abc');

    const fetchMock = fakeGitHub();
    vi.stubGlobal('fetch', fetchMock);
    const data = await fetchGitHubWrappedData(`failed-${name}`, 'abc');
    expect(fetchMock).toHaveBeenCalled();
    expect(data.prCount).toBe(0);
    expect(data.contributions).toEqual({ total: 0, days: [] });
  });

  it('keeps anonymous and token lookups apart', async () => {
    const fetchMock = fakeGitHub();
    vi.stubGlobal('fetch', fetchMock);

    await fetchGitHubWrappedData('split-user');
    const anonCalls = fetchMock.mock.calls.length;
    await fetchGitHubWrappedData('split-user', 'abc');
    const tokenCalls = fetchMock.mock.calls.length;
    expect(tokenCalls).toBeGreaterThan(anonCalls);
    await fetchGitHubWrappedData('split-user', 'abc');
    expect(fetchMock.mock.calls.length).toBe(tokenCalls);
  });
});

describe('fetchUser', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('turns a network failure into a GitHub error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      })
    );
    await expect(fetchUser('offline-user')).rejects.toBeInstanceOf(GitHubApiError);
  });

  it('keeps the translation key, so the message can follow the current language', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      })
    );
    await expect(fetchUser('offline-user')).rejects.toMatchObject({ key: 'errorNetwork' });
  });
});

describe('pickTopRepo', () => {
  it('picks the most starred repo, and the most recent one when no repo has stars', () => {
    const repo = (name, stargazers_count) => ({ name, stargazers_count });
    expect(pickTopRepo([repo('a', 1), repo('b', 9), repo('c', 3)]).name).toBe('b');
    expect(pickTopRepo([repo('recent', 0), repo('old', 0)]).name).toBe('recent');
    expect(pickTopRepo([])).toBeNull();
  });
});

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

describe('fetchContributions', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks GitHub directly, with the token only in the header', async () => {
    const weeks = [{ contributionDays: [{ contributionCount: 2 }, { contributionCount: 0 }] }];
    const contributionCalendar = { totalContributions: 2, weeks };
    const fetchMock = vi.fn(async () =>
      Response.json({ data: { user: { contributionsCollection: { contributionCalendar } } } })
    );
    vi.stubGlobal('fetch', fetchMock);

    expect(await fetchContributions('octocat', 'abc')).toEqual({ total: 2, days: [2, 0] });
    const [url, { headers, body }] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.github.com/graphql');
    expect(headers.Authorization).toBe('Bearer abc');
    expect(body).not.toContain('abc');
  });

  it('asks nothing without a token', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchContributions('octocat')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
