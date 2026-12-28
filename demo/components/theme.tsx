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

function paint(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.getElementById('theme-color')?.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, set] = useState<Theme>('light');

  useEffect(() => {
    const root = document.documentElement;
    // Set before first paint by the script in layout.tsx. If React had to redraw
    // the page it is gone, and the glass would follow the system on its own.
    if (!root.dataset.theme) {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem('lg-theme');
      } catch {
        /* private mode */
      }
      const dark = saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
      paint(dark ? 'dark' : 'light');
    }
    set(root.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  const setTheme = useCallback((next: Theme) => flipTheme(() => {
    set(next);
    paint(next);
    try {
      localStorage.setItem('lg-theme', next);
    } catch {
      /* private mode */
    }
  }), []);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
