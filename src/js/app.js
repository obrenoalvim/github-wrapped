import { fetchGitHubWrappedData, GitHubApiError } from './services/github-api.js';
import { CanvasRenderer } from './services/canvas-renderer.js';
import { compactNumber } from './utils/format-utils.js';
import { showLoading, showError, hideError, renderFacts, downloadPoster } from './utils/ui-utils.js';

export class GitHubWrappedApp {
  constructor() {
    this.renderer = new CanvasRenderer('canvas');
    this.orientation = 'portrait';
    this.data = null;

    this.form = document.getElementById('generateForm');
    this.usernameInput = document.getElementById('usernameInput');
    this.tokenInput = document.getElementById('tokenInput');
    this.heroSection = document.getElementById('heroSection');
    this.stageSection = document.getElementById('stageSection');
    this.downloadBtn = document.getElementById('downloadBtn');
    this.againBtn = document.getElementById('againBtn');

    this.init();
  }

  init() {
    this.form.addEventListener('submit', (e) => this.handleGenerate(e));
    this.downloadBtn.addEventListener('click', () => downloadPoster(this.data.user.login));
    this.againBtn.addEventListener('click', () => this.reset());

    document.querySelectorAll('.orientation__btn').forEach((btn) => {
      btn.addEventListener('click', () => this.setOrientation(btn.dataset.orientation, btn));
    });

    this.usernameInput.addEventListener('input', () => {
      document.getElementById('kickerUser').textContent = this.usernameInput.value || 'você';
    });

    if (!import.meta.env.DEV) {
      const hint = document.getElementById('tokenModeHint');
      if (hint) {
        hint.textContent =
          ' (o build estático não expõe o proxy do token. Roda "npm run dev" pra usar essa opção.)';
      }
    }
  }

  async handleGenerate(e) {
    e.preventDefault();
    hideError();

    const username = this.usernameInput.value.trim().replace(/^@/, '');
    const token = this.tokenInput.value.trim();
    if (!username) return;

    showLoading(true, 'puxando seus repositórios…');
    this.heroSection.hidden = true;
    this.stageSection.hidden = false;
    this.downloadBtn.disabled = true;

    try {
      this.data = await fetchGitHubWrappedData(username, token || undefined);
      showLoading(true, 'montando o poster…');
      await this.renderer.render(this.data, this.orientation);
      this.updateFacts();
      this.downloadBtn.disabled = false;
    } catch (err) {
      const message = err instanceof GitHubApiError ? err.message : 'Algo deu errado. Tenta de novo.';
      showError(message);
      this.heroSection.hidden = false;
      this.stageSection.hidden = true;
    } finally {
      showLoading(false);
    }
  }

  async setOrientation(orientation, btn) {
    this.orientation = orientation;
    document.querySelectorAll('.orientation__btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    if (this.data) await this.renderer.render(this.data, this.orientation);
  }

  updateFacts() {
    const d = this.data;
    renderFacts([
      ['repositórios públicos', compactNumber(d.repoCount)],
      ['forks', compactNumber(d.forkCount)],
      ['estrelas recebidas', compactNumber(d.totalStars)],
      ['repo mais popular', d.topRepo ? d.topRepo.name : 'nenhum'],
      ['pull requests', d.prCount != null ? compactNumber(d.prCount) : 'indisponível'],
      ['issues abertas', d.issueCount != null ? compactNumber(d.issueCount) : 'indisponível'],
    ]);
  }

  reset() {
    this.data = null;
    this.heroSection.hidden = false;
    this.stageSection.hidden = true;
    hideError();
    this.usernameInput.focus();
  }
}
