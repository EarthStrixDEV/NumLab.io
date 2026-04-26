export const LOCALES = ['en', 'th', 'zh', 'ko', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  th: 'ไทย',
  zh: '简体中文',
  ko: '한국어',
  ja: '日本語',
};

export const LOCALE_DIR: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  th: 'ltr',
  zh: 'ltr',
  ko: 'ltr',
  ja: 'ltr',
};
