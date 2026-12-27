'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: 'light',
  setTheme: () => {},
});

/** Flips a theme in one go. Page, cards, text and glass each ease their own
 *  colours, so left alone they'd trail one another behind the switch. A single
 *  preview passes itself as `root`, so the rest of the page isn't restyled. */
export function flipTheme(apply: () => void, root: Element = document.documentElement) {
  root.setAttribute('data-theme-flip', '');
  apply();
  requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-theme-flip')));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, set] = useState<Theme>('light');

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (current === 'dark' || current === 'light') set(current);
  }, []);

  const setTheme = useCallback((next: Theme) => flipTheme(() => {
    set(next);
    const root = document.documentElement;
    root.dataset.theme = next;
    root.style.colorScheme = next;
    document.getElementById('theme-color')?.setAttribute('content', next === 'dark' ? '#000000' : '#ffffff');
    try {
      localStorage.setItem('lg-theme', next);
    } catch {
      /* private mode */
    }
  }), []);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
