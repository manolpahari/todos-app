import { useCallback, useEffect, useState } from 'react';
import type { Theme } from '@/types';
import { THEME_KEY } from '@/lib/store';

function resolve(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  return theme;
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const v = localStorage.getItem(THEME_KEY);
      return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    const apply = () => document.documentElement.classList.toggle('dark', resolve(theme) === 'dark');
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (theme !== 'system') return;
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    try { localStorage.setItem(THEME_KEY, JSON.stringify(t)); } catch {}
  }, []);

  return [theme, setTheme];
}
