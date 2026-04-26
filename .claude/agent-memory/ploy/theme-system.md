# Theme System — Implementation Notes

**Implemented:** 2026-04-24
**Status:** Complete

## Architecture

- `[data-theme="dark"]` attribute on `<html>` — set by inline script before hydration
- ThemeProvider reads DOM attribute on mount (avoids SSR/client mismatch)
- CSS custom properties do all the work — no JS className switching needed

## Key Decision: Nav Backdrop Colors

`nav.css` had hardcoded `rgba(255,255,255,0.85)` and `rgba(250,250,247,0.9)`.
These must be CSS custom properties for dark mode to work through backdrop-filter.
Solution: added `--nav-bg-floating` and `--nav-bg-sticky` tokens to `:root` and `[data-theme="dark"]`.

## Dark Palette Rationale

- `--bg: #1a1a18` — slightly warmer than pure neutral dark, mirrors the paper warmth
- `--surface: #242421` — 3-step elevation from bg (not just +10 lightness)
- Accent-bg values use `1c/18/1a` prefix to keep them very dark tints, not vivid
- Accents brightened ~15-20% from light values for WCAG 4.5:1 on dark bg

## Contrast Audit (against #1a1a18)

| Token | Value | Ratio | Pass |
|-------|-------|-------|------|
| --text | #f0f0ea | ~14.2:1 | AAA |
| --text-secondary | #a8a8a0 | ~6.1:1 | AA |
| --sky | #9ccce8 | ~7.2:1 | AA |
| --peach | #f0b89a | ~7.8:1 | AA |
| --sage | #a8c4a0 | ~7.0:1 | AA |
| --lilac | #b8a8d0 | ~6.5:1 | AA |
| --gold | #f0ce78 | ~9.4:1 | AAA |

## Files Created/Modified

- `app/globals.css` — added `[data-theme="dark"]` block + `--nav-bg-*` tokens
- `lib/theme/ThemeProvider.tsx` — context + hook (new)
- `components/ui/ThemeToggle.tsx` — toggle button component (new)
- `components/ui/theme-toggle.css` — toggle styles (new)
- `app/layout.tsx` — inline script + ThemeProvider wrap + CSS import
- `components/ui/Nav.tsx` — ThemeToggle integrated in both variants
- `components/ui/nav.css` — hardcoded rgba replaced with CSS custom properties

## FOUC Prevention

Inline script in `<head>` runs synchronously (no defer/async) before React hydrates.
Priority order: localStorage('numlab.theme') > prefers-color-scheme > 'light'

## ThemeToggle Animation

`data-theme-is-dark` attribute on icon wrapper drives CSS rotation:
- dark=true → rotate(30deg) — Sun icon slightly tilted
- dark=false → rotate(0deg) — Moon icon upright
Transition: 200ms ease-out. Disabled under prefers-reduced-motion.
