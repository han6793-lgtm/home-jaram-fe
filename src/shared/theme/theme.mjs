export const THEME_KEY = 'jaram-theme';
export const THEMES = ['system', 'light', 'dark'];
export const normalizeTheme = (value) => THEMES.includes(value) ? value : 'system';
export const nextTheme = (value) => THEMES[(THEMES.indexOf(normalizeTheme(value)) + 1) % THEMES.length];
export const resolveTheme = (preference, prefersDark) =>
  normalizeTheme(preference) === 'system' ? (prefersDark ? 'dark' : 'light') : preference;

export function createThemeStore(win) {
  const media = win.matchMedia('(prefers-color-scheme: dark)');
  const listeners = new Set();
  const read = () => {
    try { return normalizeTheme(win.localStorage.getItem(THEME_KEY)); }
    catch { return 'system'; }
  };
  let preference = read();
  const apply = () => {
    win.document.documentElement.dataset.theme = resolveTheme(preference, media.matches);
    listeners.forEach((listener) => listener());
  };
  const setPreference = (value) => {
    preference = normalizeTheme(value);
    try { win.localStorage.setItem(THEME_KEY, preference); }
    catch { /* 저장이 차단되어도 현재 탭에서는 전환할 수 있습니다. */ }
    apply();
  };
  const onStorage = (event) => {
    if (event.key === THEME_KEY || event.key === null) {
      preference = read();
      apply();
    }
  };
  media.addEventListener('change', apply);
  win.addEventListener('storage', onStorage);
  apply();
  return {
    getSnapshot: () => preference,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setPreference,
    dispose() {
      media.removeEventListener('change', apply);
      win.removeEventListener('storage', onStorage);
      listeners.clear();
    },
  };
}
