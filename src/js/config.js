export const PORTRAIT_SIZE = { WIDTH: 1080, HEIGHT: 1920 };
export const LANDSCAPE_SIZE = { WIDTH: 1920, HEIGHT: 1080 };

export const FONT_CONFIG = {
  MONO: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace",
  SERIF: "'Fraunces', Georgia, serif",
};

export const COLOR_CONFIG = {
  BACKGROUND: '#0a0a0d',
  BACKGROUND_ALT: '#121216',
  TEXT: '#f2f0e8',
  TEXT_DIM: '#8b8a92',
  LINE: '#26262e',
  FALLBACK_ACCENT: '#e8823c',
};

// Layout is defined per-orientation as fractions of WIDTH/HEIGHT so both
// canvas sizes share one drawing routine (see canvas-renderer.js).
export const LAYOUT = {
  portrait: {
    PERFORATION_TOP: 0.052,
    PERFORATION_BOTTOM: 0.958,
    MARGIN_X: 100,
    HEADER_Y: 150,
    AVATAR: { SIZE: 168, X: 100, Y: 210 },
    USERNAME_X: 300,
    USERNAME_Y: 300,
    HANDLE_Y: 352,
    HEADLINE_Y: 560,
    HEADLINE_SIZE: 122,
    HEADLINE_LABEL_Y: 618,
    STAT_GRID: { X: 100, Y: 700, COLS: 2, CELL_W: 440, CELL_H: 150, GAP: 40 },
    LANG_TITLE_Y: 1090,
    LANG_START_Y: 1140,
    LANG_ROW_H: 68,
    LANG_BAR_X: 380,
    LANG_BAR_W: 600,
    HEATMAP_TITLE_Y: 1560,
    HEATMAP: { X: 100, Y: 1600, CELL: 12, GAP: 4, COLS: 53, ROWS: 7 },
    FOOTER_Y: 1850,
  },
  landscape: {
    PERFORATION_LEFT: 0.031,
    PERFORATION_RIGHT: 0.969,
    MARGIN_X: 110,
    HEADER_Y: 110,
    AVATAR: { SIZE: 140, X: 110, Y: 160 },
    USERNAME_X: 280,
    USERNAME_Y: 220,
    HANDLE_Y: 268,
    HEADLINE_Y: 430,
    HEADLINE_SIZE: 108,
    HEADLINE_LABEL_Y: 480,
    STAT_GRID: { X: 110, Y: 540, COLS: 4, CELL_W: 400, CELL_H: 140, GAP: 30 },
    LANG_TITLE_Y: 755,
    LANG_START_Y: 800,
    LANG_ROW_H: 42,
    LANG_MAX: 4,
    LANG_BAR_X: 330,
    LANG_BAR_W: 380,
    HEATMAP_TITLE_Y: 760,
    HEATMAP: { X: 830, Y: 800, CELL: 13, GAP: 4, COLS: 53, ROWS: 7 },
    FOOTER_Y: 1010,
  },
};
