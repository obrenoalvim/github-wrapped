const API = 'https://api.github.com';

class GitHubApiError extends Error {}

async function ghFetch(url, token) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { headers });
  if (res.status === 404) throw new GitHubApiError('Usuário não encontrado no GitHub.');
  if (res.status === 403) {
    const reset = res.headers.get('x-ratelimit-reset');
    const wait = reset ? Math.max(0, Math.ceil(reset - Date.now() / 1000)) : null;
    throw new GitHubApiError(
      wait
        ? `Limite de requisições da API do GitHub atingido. Tenta de novo em ~${Math.ceil(wait / 60)} min, ou cola um token pra aumentar o limite.`
        : 'Limite de requisições da API do GitHub atingido. Cola um token pra aumentar o limite.'
    );
  }
  if (!res.ok) throw new GitHubApiError(`Erro ao consultar a API do GitHub (${res.status}).`);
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
  if (!token || !import.meta.env.DEV) return null; // proxy only exists in `vite dev`
  const to = new Date();
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);

  try {
    const res = await fetch('/api/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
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

export async function fetchGitHubWrappedData(username, token) {
  const user = await fetchUser(username, token);
  const repos = await fetchAllRepos(username, token);

  const [prCount, issueCount, contributions] = await Promise.all([
    safeSearchCount(`author:${username} type:pr`, token),
    safeSearchCount(`author:${username} type:issue`, token),
    fetchContributions(username, token),
  ]);

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const topRepo = repos.reduce(
    (best, r) => ((r.stargazers_count || 0) > (best?.stargazers_count || -1) ? r : best),
    null
  );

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

export { GitHubApiError };
