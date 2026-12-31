import { fetchGitHubWrappedData, getRateLimit, GitHubApiError } from './services/github-api.js';
import { CanvasRenderer } from './services/canvas-renderer.js';
import { compactNumber, currentGitHubWrappedYear } from './utils/format-utils.js';
import {
  showLoading,
  showError,
  hideError,
  renderFacts,
  downloadPoster,
} from './utils/ui-utils.js';
import { t, getLocale, setLocale } from './i18n/index.js';

export class GitHubWrappedApp {
  constructor() {
    this.renderer = new CanvasRenderer('canvas');
    this.orientation = 'portrait';
    this.data = null;
    this.usedToken = false;
    this.requestId = 0;
    this.error = null;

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
    document.documentElement.lang = getLocale() === 'pt' ? 'pt-BR' : 'en';
    document.getElementById('yearBadge').textContent = currentGitHubWrappedYear();
    this.applyStaticI18n();

    this.form.addEventListener('submit', (e) => this.handleGenerate(e));
    this.downloadBtn.addEventListener('click', () => {
      try {
        downloadPoster(this.data.user.login);
      } catch {
        this.setError('errorDownloadFailed');
      }
    });
    this.againBtn.addEventListener('click', () => this.reset());

    document.querySelectorAll('.orientation__btn').forEach((btn) => {
      btn.addEventListener('click', () => this.setOrientation(btn.dataset.orientation, btn));
    });

    document.querySelectorAll('.lang-switch__btn').forEach((btn) => {
      btn.addEventListener('click', () => setLocale(btn.dataset.lang));
    });

    window.addEventListener('i18n:change', () => this.handleLocaleChange());

    this.usernameInput.addEventListener('input', () => {
      document.getElementById('kickerUser').textContent =
        this.usernameInput.value || t('kickerDefaultUser');
    });
  }

  applyStaticI18n() {
    const locale = getLocale();

    document.querySelectorAll('.lang-switch__btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lang === locale);
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === locale));
    });

    if (!this.usernameInput || !this.usernameInput.value) {
      document.getElementById('kickerUser').textContent = t('kickerDefaultUser');
    }
    document.getElementById('heroTitle').innerHTML = t('heroTitleHTML');
    document.getElementById('heroSub').textContent = t('heroSub');
    document.getElementById('generateBtn').textContent = t('generateBtn');
    document.getElementById('tokenSummary').textContent = t('tokenSummary');
    document.getElementById('tokenHintMain').textContent = t('tokenHint');
    document.getElementById('downloadBtn').textContent = t('downloadBtn');
    if (this.downloadBtn) this.downloadBtn.textContent = t('downloadBtn');
    document.getElementById('againBtn').textContent = t('againBtn');
    document.getElementById('footerCredit').textContent = t('footerCredit');
    document.getElementById('footerSourceLink').textContent = t('footerSource');

    const orientationGroup = document.getElementById('orientationGroup');
    orientationGroup.setAttribute('aria-label', t('orientationAriaLabel'));
    document.querySelector('.orientation__btn[data-orientation="portrait"]').textContent =
      t('orientationPortrait');
    document.querySelector('.orientation__btn[data-orientation="landscape"]').textContent =
      t('orientationLandscape');

    if (this.data) this.updateFacts();
    this.renderRateLimit();
  }

  renderRateLimit() {
    const rate = getRateLimit();
    let text = '';
    if (rate && rate.remaining <= 15) {
      text = t('rateLimitLeft', rate.remaining, rate.limit);
      if (!this.usedToken) text += ` ${t('rateLimitTokenHint')}`;
    }
    document.querySelectorAll('[data-rate-notice]').forEach((el) => {
      el.textContent = text;
      el.hidden = !text;
    });
  }

  setError(key, ...args) {
    this.error = { key, args };
    showError(t(key, ...args));
  }

  async renderPoster() {
    this.downloadBtn.disabled = true;
    const drawn = await this.renderer.render(this.data, this.orientation);
    if (drawn) this.downloadBtn.disabled = false;
  }

  async handleLocaleChange() {
    this.applyStaticI18n();
    if (this.error) showError(t(this.error.key, ...this.error.args));
    if (this.data) await this.renderPoster();
  }

  async handleGenerate(e) {
    e.preventDefault();
    hideError();
    this.error = null;

    const username = this.usernameInput.value.trim().replace(/^@/, '');
    const token = this.tokenInput.value.trim();
    if (!username) return;

    const requestId = ++this.requestId;
    const isLatest = () => requestId === this.requestId;
    this.data = null;
    this.renderer.cancel();

    showLoading(true, t('loadingRepos'));
    this.heroSection.hidden = true;
    this.stageSection.hidden = false;
    this.downloadBtn.disabled = true;
    this.usedToken = Boolean(token);

    try {
      const data = await fetchGitHubWrappedData(username, token || undefined);
      if (!isLatest()) return;
      this.data = data;
      showLoading(true, t('loadingPoster'));
      await this.renderPoster();
      if (!isLatest()) return;
      this.updateFacts();
    } catch (err) {
      if (!isLatest()) return;
      const { key, args } = err instanceof GitHubApiError ? err : { key: 'errorGeneric', args: [] };
      this.data = null;
      this.setError(key, ...args);
      this.heroSection.hidden = false;
      this.stageSection.hidden = true;
    } finally {
      if (isLatest()) {
        showLoading(false);
        this.renderRateLimit();
      }
    }
  }

  async setOrientation(orientation, btn) {
    this.orientation = orientation;
    document.querySelectorAll('.orientation__btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    if (this.data) await this.renderPoster();
  }

  updateFacts() {
    const d = this.data;
    renderFacts([
      [t('factRepoCount', d.repoCount), compactNumber(d.repoCount)],
      [t('factForkCount', d.forkCount), compactNumber(d.forkCount)],
      [t('factTotalStars', d.totalStars), compactNumber(d.totalStars)],
      [t('factTopRepo'), d.topRepo ? d.topRepo.name : t('factNone')],
      [
        t('factPrCount', d.prCount),
        d.prCount != null ? compactNumber(d.prCount) : t('factUnavailable'),
      ],
      [
        t('factIssueCount', d.issueCount),
        d.issueCount != null ? compactNumber(d.issueCount) : t('factUnavailable'),
      ],
    ]);
  }

  reset() {
    this.requestId++;
    this.renderer.cancel();
    this.data = null;
    this.error = null;
    this.downloadBtn.disabled = true;
    showLoading(false);
    this.heroSection.hidden = false;
    this.stageSection.hidden = true;
    hideError();
    this.usernameInput.focus();
  }
}
