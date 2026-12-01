import React, { useEffect, useState } from 'react';
import { Button } from '@/design-system';

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('jaram-theme');
      return ['light', 'dark', 'system'].includes(saved)
        ? saved : 'system';
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    const media = window.matchMedia(
      '(prefers-color-scheme: dark)'
    );

    const applyTheme = () => {
      const resolved = theme === 'system'
        ? (media.matches ? 'dark' : 'light')
        : theme;

      document.documentElement.dataset.theme = resolved;
    };

    applyTheme();
    media.addEventListener('change', applyTheme);

    try {
      localStorage.setItem('jaram-theme', theme);
    } catch {}

    return () => {
      media.removeEventListener('change', applyTheme);
    };
  }, [theme]);

  const toggleTheme = () => {
    setTheme(current =>
      current === 'system' ? 'light' :
      current === 'light' ? 'dark' : 'system'
    );
  };

  const labels = {
    system: '자동',
    light: '라이트',
    dark: '다크',
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={toggleTheme}
      aria-label={`테마 전환: ${labels[theme]}`}
    >
      {labels[theme]}
    </Button>
  );
}