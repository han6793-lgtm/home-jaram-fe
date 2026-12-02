import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createThemeStore, resolveTheme, nextTheme, THEME_KEY } from '../src/shared/theme/theme.mjs';

function browser(saved, dark = false, blocked = false) {
  const win = new EventTarget();
  const media = new EventTarget();
  media.matches = dark;
  win.matchMedia = () => media;
  win.document = { documentElement: { dataset: {} } };
  win.localStorage = {
    getItem() { if (blocked) throw Error(); return saved; },
    setItem(key, value) { assert.equal(key, THEME_KEY); if (blocked) throw Error(); saved = value; },
  };
  return { win, media, get theme() { return win.document.documentElement.dataset.theme; } };
}

test('기본값과 잘못된 저장값은 시스템 테마를 따릅니다', () => {
  for (const saved of [null, 'invalid']) {
    const b = browser(saved, true);
    const store = createThemeStore(b.win);
    assert.equal(store.getSnapshot(), 'system');
    assert.equal(b.theme, 'dark');
    b.media.matches = false;
    b.media.dispatchEvent(new Event('change'));
    assert.equal(b.theme, 'light');
    store.dispose();
  }
});

test('수동 선택은 시스템보다 우선하고 새로고침 후 유지됩니다', () => {
  const b = browser(null, true);
  let store = createThemeStore(b.win);
  store.setPreference('light');
  assert.equal(b.theme, 'light');
  b.media.dispatchEvent(new Event('change'));
  assert.equal(b.theme, 'light');
  store.dispose();
  store = createThemeStore(b.win);
  assert.equal(store.getSnapshot(), 'light');
  store.setPreference('dark');
  assert.equal(b.theme, 'dark');
  store.setPreference('system');
  assert.equal(b.theme, 'dark');
  store.dispose();
});

test('저장소 접근이 차단되어도 수동 전환이 가능합니다', () => {
  const b = browser(null, false, true);
  const store = createThemeStore(b.win);
  store.setPreference('dark');
  assert.equal(b.theme, 'dark');
  store.dispose();
});

test('전환 순서 및 테마 해석', () => {
  assert.equal(nextTheme('system'), 'light');
  assert.equal(nextTheme('light'), 'dark');
  assert.equal(nextTheme('dark'), 'system');
  assert.equal(resolveTheme('dark', false), 'dark');
});

test('다른 탭의 저장 이벤트를 반영하고 정리합니다', () => {
  const b = browser(null);
  const store = createThemeStore(b.win);
  let updates = 0;
  const unsubscribe = store.subscribe(() => updates++);
  b.win.localStorage.setItem(THEME_KEY, 'dark');
  const event = new Event('storage');
  Object.defineProperty(event, 'key', { value: THEME_KEY });
  b.win.dispatchEvent(event);
  assert.equal(b.theme, 'dark');
  assert.equal(updates, 1);
  unsubscribe();
  store.dispose();
  b.win.localStorage.setItem(THEME_KEY, 'light');
  b.win.dispatchEvent(event);
  assert.equal(b.theme, 'dark');
});
