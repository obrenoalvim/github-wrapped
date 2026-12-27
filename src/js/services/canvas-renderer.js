import {
  PORTRAIT_SIZE,
  LANDSCAPE_SIZE,
  LAYOUT,
  FONT_CONFIG,
  COLOR_CONFIG,
} from '../config.js';
import { mixColor, hexToRgba } from '../utils/color-utils.js';
import { compactNumber, currentGitHubWrappedYear } from '../utils/format-utils.js';
import { LANGUAGE_COLORS } from '../data/language-colors.js';
import { t } from '../i18n/index.js';

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(t('errorAvatarLoad')));
    img.src = url;
  });
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Deterministic pseudo-random in [0,1) from a string seed + index — used to draw
// a decorative heatmap when no token/real contribution data is available.
function seededNoise(seed, i) {
  let h = 2166136261 ^ (seed.length + i);
  for (let c = 0; c < seed.length; c++) {
    h = Math.imul(h ^ seed.charCodeAt(c), 16777619);
  }
  h += i * 2654435761;
  return ((h >>> 0) % 1000) / 1000;
}

export class CanvasRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.renderId = 0;
  }

  cancel() {
    this.renderId++;
  }

  async render(data, orientation) {
    const renderId = ++this.renderId;
    const size = orientation === 'landscape' ? LANDSCAPE_SIZE : PORTRAIT_SIZE;
    const cfg = LAYOUT[orientation];
    this.canvas.width = size.WIDTH;
    this.canvas.height = size.HEIGHT;

    await Promise.allSettled(
      [
        ...[400, 500, 700, 800].map((weight) => `${weight} 20px ${FONT_CONFIG.MONO}`),
        ...[500, 600].map((weight) => `${weight} 20px ${FONT_CONFIG.SERIF}`),
      ].map((font) => document.fonts.load(font))
    );
    const avatar = await loadImage(data.user.avatar_url + '&s=200').catch(() => null);
    if (renderId !== this.renderId) return false;

    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size.WIDTH, size.HEIGHT);

    const accent =
      data.languages[0]?.name && LANGUAGE_COLORS[data.languages[0].name]
        ? LANGUAGE_COLORS[data.languages[0].name]
        : COLOR_CONFIG.FALLBACK_ACCENT;

    this.drawBackground(size, accent);
    this.drawPerforation(size, orientation);
    this.drawHeader(data, cfg, accent, size, avatar);
    this.drawHeadline(data, cfg, accent);
    this.drawStatGrid(data, cfg, accent);
    this.drawLanguages(data, cfg, accent);
    this.drawHeatmap(data, cfg, accent);
    this.drawFooter(data, cfg, size);
    return true;
  }

  drawBackground(size, accent) {
    const { ctx } = this;
    const grad = ctx.createLinearGradient(0, 0, size.WIDTH, size.HEIGHT);
    grad.addColorStop(0, COLOR_CONFIG.BACKGROUND);
    grad.addColorStop(0.55, COLOR_CONFIG.BACKGROUND_ALT);
    grad.addColorStop(1, mixColor(COLOR_CONFIG.BACKGROUND_ALT, accent, 0.22));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size.WIDTH, size.HEIGHT);

    // soft corner glow
    const glow = ctx.createRadialGradient(
      size.WIDTH,
      0,
      0,
      size.WIDTH,
      0,
      size.WIDTH * 0.7
    );
    glow.addColorStop(0, hexToRgba(accent, 0.18));
    glow.addColorStop(1, hexToRgba(accent, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size.WIDTH, size.HEIGHT);
  }

  drawPerforation(size, orientation) {
    const { ctx } = this;
    ctx.strokeStyle = COLOR_CONFIG.LINE;
    ctx.setLineDash([2, 14]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (orientation === 'portrait') {
      const y = size.HEIGHT * LAYOUT.portrait.PERFORATION_BOTTOM;
      ctx.moveTo(0, y);
      ctx.lineTo(size.WIDTH, y);
    } else {
      const x = size.WIDTH * LAYOUT.landscape.PERFORATION_RIGHT;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size.HEIGHT);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawHeader(data, cfg, accent, size, avatar) {
    const { ctx } = this;
    const { AVATAR } = cfg;

    // eyebrow
    ctx.fillStyle = accent;
    ctx.font = `700 26px ${FONT_CONFIG.MONO}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`GITHUB WRAPPED / ${currentGitHubWrappedYear()}`, cfg.MARGIN_X, cfg.HEADER_Y);

    if (avatar) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(
        AVATAR.X + AVATAR.SIZE / 2,
        AVATAR.Y + AVATAR.SIZE / 2,
        AVATAR.SIZE / 2,
        0,
        Math.PI * 2
      );
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(avatar, AVATAR.X, AVATAR.Y, AVATAR.SIZE, AVATAR.SIZE);
      ctx.restore();
    } else {
      ctx.fillStyle = mixColor(COLOR_CONFIG.BACKGROUND_ALT, accent, 0.4);
      ctx.beginPath();
      ctx.arc(AVATAR.X + AVATAR.SIZE / 2, AVATAR.Y + AVATAR.SIZE / 2, AVATAR.SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const nameX = cfg.USERNAME_X;
    ctx.fillStyle = COLOR_CONFIG.TEXT;
    ctx.font = `600 40px ${FONT_CONFIG.SERIF}`;
    ctx.fillText(data.user.name || data.user.login, nameX, cfg.USERNAME_Y, size.WIDTH - nameX - cfg.MARGIN_X);

    ctx.fillStyle = COLOR_CONFIG.TEXT_DIM;
    ctx.font = `500 26px ${FONT_CONFIG.MONO}`;
    ctx.fillText(`@${data.user.login}`, nameX, cfg.HANDLE_Y, size.WIDTH - nameX - cfg.MARGIN_X);
  }

  drawHeadline(data, cfg, accent) {
    const { ctx } = this;
    const commits = data.contributions?.total;
    const value = commits != null ? commits : data.repoCount + (data.prCount || 0) + (data.issueCount || 0);
    const label = commits != null ? t('posterHeadlineContributions', commits) : t('posterHeadlineFallback');

    ctx.fillStyle = accent;
    ctx.font = `800 ${cfg.HEADLINE_SIZE}px ${FONT_CONFIG.MONO}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(compactNumber(value), cfg.MARGIN_X, cfg.HEADLINE_Y);

    ctx.fillStyle = COLOR_CONFIG.TEXT_DIM;
    ctx.font = `500 28px ${FONT_CONFIG.SERIF}`;
    ctx.fillText(label, cfg.MARGIN_X, cfg.HEADLINE_LABEL_Y);
  }

  drawStatGrid(data, cfg, accent) {
    const { ctx } = this;
    const g = cfg.STAT_GRID;
    const na = t('posterNA');
    const stats = [
      [t('posterStatRepos', data.repoCount), compactNumber(data.repoCount)],
      [t('posterStatStars', data.totalStars), compactNumber(data.totalStars)],
      [t('posterStatPRs', data.prCount), data.prCount != null ? compactNumber(data.prCount) : na],
      [
        t('posterStatIssues', data.issueCount),
        data.issueCount != null ? compactNumber(data.issueCount) : na,
      ],
    ];

    stats.forEach((stat, i) => {
      const col = i % g.COLS;
      const row = Math.floor(i / g.COLS);
      const x = g.X + col * (g.CELL_W + g.GAP);
      const y = g.Y + row * (g.CELL_H + g.GAP);

      ctx.strokeStyle = COLOR_CONFIG.LINE;
      ctx.lineWidth = 1.5;
      roundedRect(ctx, x, y, g.CELL_W, g.CELL_H, 14);
      ctx.stroke();

      ctx.fillStyle = COLOR_CONFIG.TEXT;
      ctx.font = `700 44px ${FONT_CONFIG.MONO}`;
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(stat[1], x + 28, y + 68);

      ctx.fillStyle = accent;
      ctx.font = `500 20px ${FONT_CONFIG.MONO}`;
      ctx.fillText(stat[0], x + 28, y + 104);
    });
  }

  drawLanguages(data, cfg, accent) {
    const { ctx } = this;
    ctx.fillStyle = COLOR_CONFIG.TEXT;
    ctx.font = `600 30px ${FONT_CONFIG.SERIF}`;
    ctx.fillText(t('posterLanguagesTitle'), cfg.MARGIN_X, cfg.LANG_TITLE_Y);

    const langs = (data.languages.length ? data.languages : [{ name: t('posterNA'), pct: 1 }]).slice(
      0,
      cfg.LANG_MAX || 5
    );
    langs.forEach((lang, i) => {
      const y = cfg.LANG_START_Y + i * cfg.LANG_ROW_H;
      const color = LANGUAGE_COLORS[lang.name] || accent;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cfg.MARGIN_X + 8, y - 8, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = COLOR_CONFIG.TEXT;
      ctx.font = `500 24px ${FONT_CONFIG.MONO}`;
      ctx.fillText(lang.name, cfg.MARGIN_X + 30, y, cfg.LANG_BAR_X - cfg.MARGIN_X - 50);

      const barX = cfg.LANG_BAR_X;
      const barW = cfg.LANG_BAR_W;
      ctx.strokeStyle = COLOR_CONFIG.LINE;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(barX, y - 7);
      ctx.lineTo(barX + barW, y - 7);
      ctx.stroke();

      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(barX, y - 7);
      ctx.lineTo(barX + barW * Math.max(lang.pct, 0.03), y - 7);
      ctx.stroke();

      ctx.fillStyle = COLOR_CONFIG.TEXT_DIM;
      ctx.font = `400 20px ${FONT_CONFIG.MONO}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(lang.pct * 100)}%`, barX + barW + 60, y);
      ctx.textAlign = 'left';
    });
  }

  drawHeatmap(data, cfg, accent) {
    const { ctx } = this;
    const h = cfg.HEATMAP;
    const days = data.contributions?.days;

    ctx.fillStyle = COLOR_CONFIG.TEXT;
    ctx.font = `600 26px ${FONT_CONFIG.SERIF}`;
    ctx.fillText(
      days ? t('posterHeatmapReal') : t('posterHeatmapFake'),
      h.X,
      cfg.HEATMAP_TITLE_Y - 12
    );

    const max = days ? Math.max(1, ...days) : 1;
    for (let col = 0; col < h.COLS; col++) {
      for (let row = 0; row < h.ROWS; row++) {
        const idx = col * h.ROWS + row;
        let t;
        if (days) {
          const v = days[idx] ?? 0;
          t = v === 0 ? 0.06 : Math.min(1, 0.25 + (v / max) * 0.75);
        } else {
          t = 0.05 + seededNoise(data.user.login, idx) * 0.22;
        }
        ctx.fillStyle = hexToRgba(accent, t);
        roundedRect(
          ctx,
          h.X + col * (h.CELL + h.GAP),
          h.Y + row * (h.CELL + h.GAP),
          h.CELL,
          h.CELL,
          2
        );
        ctx.fill();
      }
    }
  }

  drawFooter(data, cfg, size) {
    const { ctx } = this;
    ctx.fillStyle = COLOR_CONFIG.TEXT_DIM;
    ctx.font = `500 22px ${FONT_CONFIG.MONO}`;
    ctx.textBaseline = 'alphabetic';
    const brand = 'github-wrapped';
    const brandW = ctx.measureText(brand).width;
    ctx.fillText(
      `github.com/${data.user.login}`,
      cfg.MARGIN_X,
      cfg.FOOTER_Y,
      size.WIDTH - 2 * cfg.MARGIN_X - brandW - 24
    );

    ctx.textAlign = 'right';
    ctx.fillText(brand, size.WIDTH - cfg.MARGIN_X, cfg.FOOTER_Y);
    ctx.textAlign = 'left';
  }
}
