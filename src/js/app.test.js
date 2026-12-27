import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GitHubWrappedApp } from './app.js';
import { fetchGitHubWrappedData } from './services/github-api.js';

vi.mock('./services/github-api.js', async (importActual) => ({
  ...(await importActual()),
  fetchGitHubWrappedData: vi.fn(),
}));

let elements;
let drawn;
let avatars;
let fetches;

const fakeElement = () => ({
  value: '',
  textContent: '',
  innerHTML: '',
  hidden: false,
  disabled: false,
  dataset: {},
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  setAttribute() {},
  addEventListener() {},
  focus() {},
  getContext: () => fakeContext,
});

const fakeContext = new Proxy(
  {
    fillText: (text) => drawn.push(text),
    measureText: () => ({ width: 0 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  },
  { get: (target, key) => (key in target ? target[key] : () => {}) }
);

const element = (id) => {
  if (!elements.has(id)) elements.set(id, fakeElement());
  return elements.get(id);
};

const fakeData = (login) => ({
  user: { login, avatar_url: `https://avatars.invalid/${login}?v=1` },
  repoCount: 2,
  forkCount: 0,
  totalStars: 3,
  topRepo: { name: `${login}-repo` },
  prCount: 4,
  issueCount: 5,
  languages: [],
  contributions: null,
});

const settle = () => new Promise((resolve) => setTimeout(resolve));

async function search(app, login) {
  element('usernameInput').value = login;
  app.handleGenerate({ preventDefault() {} });
  await settle();
}

async function answer(index, login) {
  fetches[index](fakeData(login));
  await settle();
}

async function loadAvatar(index) {
  avatars[index].onload();
  await settle();
}

describe('GitHubWrappedApp with overlapping work', () => {
  let app;

  beforeEach(() => {
    elements = new Map();
    drawn = [];
    avatars = [];
    fetches = [];
    vi.mocked(fetchGitHubWrappedData).mockImplementation(
      () => new Promise((resolve) => fetches.push(resolve))
    );
    vi.stubGlobal('document', {
      documentElement: {},
      fonts: { load: async () => {} },
      getElementById: element,
      querySelector: () => fakeElement(),
      querySelectorAll: () => [],
    });
    vi.stubGlobal('window', { addEventListener() {} });
    vi.stubGlobal(
      'Image',
      class {
        constructor() {
          avatars.push(this);
        }
      }
    );
    app = new GitHubWrappedApp();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('ignores a first search that is answered after the second', async () => {
    await search(app, 'alice');
    await search(app, 'bruno');
    await answer(1, 'bruno');
    await loadAvatar(0);
    drawn = [];
    await answer(0, 'alice');

    expect(app.data.user.login).toBe('bruno');
    expect(element('factsPanel').innerHTML).toContain('bruno-repo');
    expect(element('factsPanel').innerHTML).not.toContain('alice');
    expect(drawn).toEqual([]);
    expect(element('downloadBtn').disabled).toBe(false);
  });

  it('drops a render still waiting for the avatar once another search starts', async () => {
    await search(app, 'alice');
    await answer(0, 'alice');
    app.reset();
    await search(app, 'bruno');
    drawn = [];
    await loadAvatar(0);

    expect(drawn).toEqual([]);
    expect(element('downloadBtn').disabled).toBe(true);

    await answer(1, 'bruno');
    await loadAvatar(1);

    expect(drawn).toContain('@bruno');
    expect(drawn).not.toContain('@alice');
    expect(element('downloadBtn').disabled).toBe(false);
  });

  it('lets only the latest orientation render draw and enable the download', async () => {
    await search(app, 'alice');
    await answer(0, 'alice');
    app.setOrientation('landscape');
    await settle();
    await loadAvatar(1);

    expect(element('downloadBtn').disabled).toBe(false);

    drawn = [];
    await loadAvatar(0);

    expect(drawn).toEqual([]);
  });
});
