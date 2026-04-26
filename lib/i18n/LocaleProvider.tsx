'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { LOCALES, DEFAULT_LOCALE, type Locale } from './config';
import type { Dict } from './dictionaries/en';
import { en } from './dictionaries/en';
import { th } from './dictionaries/th';
import { zh } from './dictionaries/zh';
import { ko } from './dictionaries/ko';
import { ja } from './dictionaries/ja';

const DICTIONARIES: Record<Locale, Dict> = { en, th, zh, ko, ja };

type LocaleCtx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  dict: Dict;
};

const LocaleContext = createContext<LocaleCtx | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('numlab.locale') as Locale | null;
      if (saved && LOCALES.includes(saved as Locale)) {
        setLocaleState(saved as Locale);
        document.documentElement.setAttribute('lang', saved);
      }
    } catch {
      // localStorage unavailable — stay on default
    }
  }, []);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem('numlab.locale', l);
    } catch {
      // ignore
    }
    document.documentElement.setAttribute('lang', l);
  };

  const dict = DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];

  return (
    <LocaleContext.Provider value={{ locale, setLocale, dict }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleCtx {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside <LocaleProvider>');
  return ctx;
}
