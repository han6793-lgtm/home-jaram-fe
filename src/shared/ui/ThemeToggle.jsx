import React, { useSyncExternalStore } from 'react';
import { Button } from '@/design-system';
import { themeStore } from '@/shared/theme/themeStore';
import { nextTheme } from '@/shared/theme/theme.mjs';

const labels = { system: '자동', light: '라이트', dark: '다크' };

export function ThemeToggle({ style }) {
  const preference = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot);
  const next = nextTheme(preference);
  return (
    <Button
      variant="secondary"
      size="sm"
      style={{ padding: '8px', ...style }}
      onClick={() => themeStore.setPreference(next)}
      aria-label={`테마: ${labels[preference]}. ${labels[next]} 모드로 전환`}
      title={`현재: ${labels[preference]} / 다음: ${labels[next]}`}
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {preference === 'system' ? <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M12 17v4m-4 0h8" /></>
          : preference === 'light' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>
            : <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z" />}
      </svg>
    </Button>
  );
}
