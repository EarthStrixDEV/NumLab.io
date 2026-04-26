# i18n System — NumLab v2.0

## Architecture (2026-04-25)

Custom lightweight i18n — NO external deps (no next-intl, no i18next).

### File structure

```
lib/i18n/
├── config.ts              # LOCALES array, Locale type, DEFAULT_LOCALE, LOCALE_LABELS
├── LocaleProvider.tsx     # 'use client' context + useLocale() hook
├── useT.ts                # dot-path translation hook with {var} interpolation
├── usePlaygroundT.ts      # slug-keyed hook for playground title/tagline/intro
└── dictionaries/
    ├── en.ts              # English (canonical) — MUST have explicit type annotation
    ├── th.ts              # Thai
    ├── zh.ts              # Chinese Simplified
    ├── ko.ts              # Korean
    └── ja.ts              # Japanese

lib/i18n/playground-meta/
├── en.ts                  # { 'matrix/multiply': { title, tagline, intro } }
├── th.ts / zh.ts / ko.ts / ja.ts
```

### Critical: en.ts type annotation

`en.ts` MUST use explicit `{ ... }: ExplicitType = { ... }` NOT `as const`.
If you use `as const`, TS infers string literal types and rejects translated values.

```ts
export const en: { nav: { browse: string; ... }; ... } = { ... };
export type Dict = typeof en;
```

### localStorage key
`numlab.locale` — persists locale across sessions

### Integration points
1. `app/layout.tsx` — wraps body with `<LocaleProvider>` (inside ThemeProvider)
2. `components/ui/Nav.tsx` — `useT('use client')`, shows `<LangSwitcher />`
3. `components/ui/Footer.tsx` — `'use client'`, uses `useT()`
4. `app/browse/BrowseClient.tsx` — domain labels, filter strings, section titles
5. `components/playground/PlaygroundShell.tsx` — `usePlaygroundT(slug)` for title/tagline override
6. `components/playground/PlaygroundHeader.tsx` — accepts `titleOverride`/`taglineOverride` props
7. `components/playground/HowToPlayDrawer.tsx` — label, stepCount, notice, intro from i18n
8. `components/playground/PlaygroundDrawerRow.tsx` — `'use client'` added, drawer labels translated

### LangSwitcher component
`components/ui/LangSwitcher.tsx` + `lang-switcher.css`
- `variant="pill"` — for floating nav (no border)
- `variant="sticky"` — for sticky nav (with border)
- Globe icon + locale code + chevron
- Dropdown closes on Escape key and outside click

### Translation decisions (TH)
- Keep English: ML, DL, Gradient Descent, Feature Scaling, Regularization (L1/L2), K-Means, PCA, SVM, BFS, DFS, A*, PID, RC Circuit, Fourier, Monte Carlo, Black-Scholes, DCA, NPV & IRR
- Translate: domain names, UI chrome, mathematical concept names with established Thai equivalents
- "ค่าไอเกน" acceptable but kept as "Eigenvalue" in taglines

### Domain colors added in PlaygroundHeader
- engineering: `var(--sage)`
- financial: `var(--gold)`
(previously missing — both defaulted to text-tertiary)
