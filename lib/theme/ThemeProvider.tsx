'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark';

type ThemeCtx = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Default to 'light' — the inline script has already set the DOM attribute
  // before React hydrates, so there is no flash. We sync from DOM on mount.
  const [theme, setThemeState] = useState<Theme>('light');

  useEffect(() => {
    // The SSR-safe inline script (in <head>) runs before hydration and sets
    // data-theme on <html>. Read it back so React state matches the DOM.
    const domTheme = document.documentElement.getAttribute('data-theme') as Theme | null;
    if (domTheme === 'dark' || domTheme === 'light') {
      setThemeState(domTheme);
    }
  }, []);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    document.documentElement.setAttribute('data-theme', t);
    try {
      localStorage.setItem('numlab.theme', t);
    } catch {
      // localStorage unavailable (private browsing, storage quota, etc.) — ignore
    }
  };

  const toggle = () => setTheme(theme === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
