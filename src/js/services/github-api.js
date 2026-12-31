import { t } from '../i18n/index.js';

const API = 'https://api.github.com';

const CACHE_TTL_MS = 10 * 60 * 1000;

class GitHubApiError extends Error {
  constructor(key, ...args) {
    super(t(key, ...args));
    this.key = key;
    this.args = args;
  }
}

let lastRateLimit = null;
const cache = new Map();

export function getRateLimit() {
  return lastRateLimit;
}

async function ghFetch(url, token) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(url, { headers });
  } catch {
    throw new GitHubApiError('errorNetwork');
  }
  const remaining = res.headers.get('x-ratelimit-remaining');
  const limit = res.headers.get('x-ratelimit-limit');
  if (!url.includes('/search/') && remaining !== null && limit !== null) {
    lastRateLimit = { remaining: Number(remaining), limit: Number(limit) };
  }
  if (res.status === 404) throw new GitHubApiError('errorUserNotFound');
  if (res.status === 401) throw new GitHubApiError('errorBadToken');
  if (res.status === 403 || res.status === 429) {
    const reset = res.headers.get('x-ratelimit-reset');
    const wait = reset ? Math.max(0, Math.ceil(reset - Date.now() / 1000)) : null;
    throw wait
      ? new GitHubApiError('errorRateLimitWait', Math.ceil(wait / 60))
      : new GitHubApiError('errorRateLimit');
  }
  if (!res.ok) throw new GitHubApiError('errorApiStatus', res.status);
  return res.json();
}

export async function fetchUser(username, token) {
  return ghFetch(`${API}/users/${encodeURIComponent(username)}`, token);
}

export async function fetchAllRepos(username, token) {
  const repos = [];
  for (let page = 1; page <= 5; page++) {
    const batch = await ghFetch(
      `${API}/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}&sort=pushed`,
      token
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos;
}

async function safeSearchCount(query, token) {
  try {
    const data = await ghFetch(`${API}/search/issues?q=${encodeURIComponent(query)}&per_page=1`, token);
    return data.total_count ?? 0;
  } catch {
    return null; // search API has its own, stricter rate limit — degrade quietly
  }
}

export function aggregateLanguages(repos) {
  const weight = new Map();
  for (const repo of repos) {
    if (!repo.language || repo.fork) continue;
    const w = 1 + (repo.stargazers_count || 0) * 0.15;
    weight.set(repo.language, (weight.get(repo.language) || 0) + w);
  }
  const total = [...weight.values()].reduce((a, b) => a + b, 0) || 1;
  return [...weight.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, w]) => ({ name, pct: w / total }));
}

const CONTRIBUTIONS_QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date contributionCount }
          }
        }
      }
    }
  }
`;

export async function fetchContributions(username, token) {
  if (!token) return null;
  const to = new Date();
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);

  try {
    const res = await fetch(`${API}/graphql`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: CONTRIBUTIONS_QUERY,
        variables: { login: username, from: from.toISOString(), to: to.toISOString() },
      }),
    });
    const json = await res.json();
    const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) return null;

    const days = calendar.weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount));
    return { total: calendar.totalContributions, days };
  } catch {
    return null; // best-effort — poster still renders with REST-only stats
  }
}

export function pickTopRepo(repos) {
  return repos.reduce(
    (best, r) => ((r.stargazers_count || 0) > (best?.stargazers_count ?? -1) ? r : best),
    null
  );
}

async function loadGitHubWrappedData(username, token) {
  const user = await fetchUser(username, token);
  const repos = await fetchAllRepos(username, token);

  const [prCount, issueCount, contributions] = await Promise.all([
    safeSearchCount(`author:${username} type:pr`, token),
    safeSearchCount(`author:${username} type:issue`, token),
    fetchContributions(username, token),
  ]);

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const topRepo = pickTopRepo(repos);

  return {
    user,
    repoCount: repos.filter((r) => !r.fork).length,
    forkCount: repos.filter((r) => r.fork).length,
    totalStars,
    topRepo,
    prCount,
    issueCount,
    languages: aggregateLanguages(repos),
    contributions,
  };
}

export async function fetchGitHubWrappedData(username, token) {
  const key = `${username.toLowerCase()}|${token ? 'token' : 'anon'}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data;
  const data = await loadGitHubWrappedData(username, token);
  const failed =
    data.prCount === null || data.issueCount === null || (token && data.contributions === null);
  if (!failed) cache.set(key, { at: Date.now(), data });
  return data;
}

export { GitHubApiError };
