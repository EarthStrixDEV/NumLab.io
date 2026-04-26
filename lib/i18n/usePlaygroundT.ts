'use client';

import { useLocale } from './LocaleProvider';
import type { PlaygroundMeta } from './playground-meta/en';
import { enPlayground } from './playground-meta/en';
import { thPlayground } from './playground-meta/th';
import { zhPlayground } from './playground-meta/zh';
import { koPlayground } from './playground-meta/ko';
import { jaPlayground } from './playground-meta/ja';
import type { HowToContentEntry } from './playground-meta/_en-howto';
import { enHowToContent } from './playground-meta/_en-howto';
import { thHowToContent } from './playground-meta/_th-howto';
import { zhHowToContent } from './playground-meta/_zh-howto';
import { koHowToContent } from './playground-meta/_ko-howto';
import { jaHowToContent } from './playground-meta/_ja-howto';
import type { Locale } from './config';

const PLAYGROUND_META: Record<Locale, Record<string, PlaygroundMeta>> = {
  en: enPlayground,
  th: thPlayground,
  zh: zhPlayground,
  ko: koPlayground,
  ja: jaPlayground,
};

const HOWTO_BY_LOCALE: Record<Locale, Record<string, HowToContentEntry>> = {
  en: enHowToContent,
  th: thHowToContent,
  zh: zhHowToContent,
  ko: koHowToContent,
  ja: jaHowToContent,
};

/**
 * Returns localized title, tagline, intro, steps, notice, and presets for a playground slug.
 *
 * Resolution chain (per field):
 *   1. Current locale's translated value (if present)
 *   2. English fallback
 *   3. Empty / undefined
 */
export function usePlaygroundT(slug: string): PlaygroundMeta {
  const { locale } = useLocale();

  // Base meta (title/tagline/intro)
  const baseMap = PLAYGROUND_META[locale] ?? enPlayground;
  const base = baseMap[slug] ?? enPlayground[slug];
  if (!base) return { title: slug, tagline: '' };

  // HowTo content (steps/notice/presets) — locale-first, EN fallback per field
  const localized = HOWTO_BY_LOCALE[locale]?.[slug];
  const enFallback = enHowToContent[slug];

  return {
    title: base.title,
    tagline: base.tagline,
    intro: base.intro ?? enPlayground[slug]?.intro,
    steps: localized?.steps ?? enFallback?.steps,
    notice: localized?.notice ?? enFallback?.notice,
    presets: localized?.presets ?? enFallback?.presets,
  };
}
