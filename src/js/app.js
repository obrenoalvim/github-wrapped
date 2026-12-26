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
        showError(t('errorDownloadFailed'));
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

  async handleLocaleChange() {
    this.applyStaticI18n();
    if (this.data) await this.renderer.render(this.data, this.orientation);
  }

  async handleGenerate(e) {
    e.preventDefault();
    hideError();

    const username = this.usernameInput.value.trim().replace(/^@/, '');
    const token = this.tokenInput.value.trim();
    if (!username) return;

    showLoading(true, t('loadingRepos'));
    this.heroSection.hidden = true;
    this.stageSection.hidden = false;
    this.downloadBtn.disabled = true;
    this.usedToken = Boolean(token);

    try {
      this.data = await fetchGitHubWrappedData(username, token || undefined);
      showLoading(true, t('loadingPoster'));
      await this.renderer.render(this.data, this.orientation);
      this.updateFacts();
      this.downloadBtn.disabled = false;
    } catch (err) {
      const message = err instanceof GitHubApiError ? err.message : t('errorGeneric');
      showError(message);
      this.heroSection.hidden = false;
      this.stageSection.hidden = true;
    } finally {
      showLoading(false);
      this.renderRateLimit();
    }
  }

  async setOrientation(orientation, btn) {
    this.orientation = orientation;
    document.querySelectorAll('.orientation__btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    if (this.data) await this.renderer.render(this.data, this.orientation);
  }

  updateFacts() {
    const d = this.data;
    renderFacts([
      [t('factRepoCount'), compactNumber(d.repoCount)],
      [t('factForkCount'), compactNumber(d.forkCount)],
      [t('factTotalStars'), compactNumber(d.totalStars)],
      [t('factTopRepo'), d.topRepo ? d.topRepo.name : t('factNone')],
      [t('factPrCount'), d.prCount != null ? compactNumber(d.prCount) : t('factUnavailable')],
      [
        t('factIssueCount'),
        d.issueCount != null ? compactNumber(d.issueCount) : t('factUnavailable'),
      ],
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
