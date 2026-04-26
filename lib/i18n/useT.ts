'use client';

import { useLocale } from './LocaleProvider';
import type { Locale } from './config';

type Vars = Record<string, string | number>;

/**
 * Returns the translation function `t` and current `locale`.
 *
 * Usage:
 *   const { t } = useT();
 *   t('nav.browse')                          → 'Browse'
 *   t('browse.filters.moreTags', { n: 3 })   → '+3 more'
 *   t('browse.filters.resultCount', { n: 1, plural: '' }) → '1 result'
 */
export function useT(): { t: (path: string, vars?: Vars) => string; locale: Locale } {
  const { locale, dict } = useLocale();

  const t = (path: string, vars?: Vars): string => {
    const keys = path.split('.');
    let node: unknown = dict;
    for (const key of keys) {
      if (node == null || typeof node !== 'object') return path;
      node = (node as Record<string, unknown>)[key];
    }
    if (typeof node !== 'string') return path;
    if (!vars) return node;
    return node.replace(/\{(\w+)\}/g, (_, k: string) =>
      vars[k] !== undefined ? String(vars[k]) : `{${k}}`
    );
  };

  return { t, locale };
}
