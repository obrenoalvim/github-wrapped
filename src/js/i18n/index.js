import en from './en.js';
import pt from './pt.js';

const DICTS = { en, pt };
const STORAGE_KEY = 'ghw_locale';
const DEFAULT_LOCALE = 'en';

export function getLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'pt') return stored;
  } catch {
    /* localStorage unavailable, fall through to default */
  }
  return DEFAULT_LOCALE;
}

export function setLocale(locale) {
  if (locale !== 'en' && locale !== 'pt') return;
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* localStorage unavailable, locale just won't persist across reloads */
  }
  document.documentElement.lang = locale === 'pt' ? 'pt-BR' : 'en';
  window.dispatchEvent(new CustomEvent('i18n:change', { detail: { locale } }));
}

export function t(key, ...args) {
  const locale = getLocale();
  const entry = DICTS[locale][key] ?? DICTS[DEFAULT_LOCALE][key];
  return typeof entry === 'function' ? entry(...args) : entry;
}
