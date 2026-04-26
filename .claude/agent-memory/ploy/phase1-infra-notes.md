# Phase 1 Infra Notes — 2026-04-24

## Drawer pattern decision
- `Drawer.tsx` now accepts optional `onClose?: () => void` callback
- Fired when user toggles drawer FROM open TO closed
- Backward-compatible — no existing usage broke (callback is optional)

## HowToPlayDrawer localStorage pattern
- Key: `numlab.guide-seen.${slug}`
- Value: `"true"` string (localStorage only stores strings)
- Read synchronously in useState initializer using SSR guard `typeof window === 'undefined'`
- Written only on close (not on mount) — so users who just opened it but haven't dismissed won't have it marked seen
- Pulse dot uses CSS `::before` on `.drawer-head`, shifted via `padding-left: 28px` on `.htp-wrapper--pulse .drawer-head`

## PlaygroundDrawerRow slug threading
- `PlaygroundShell.tsx` passes `playground.slug` as `slug` prop to `PlaygroundDrawerRow`
- `PlaygroundDrawerRow` then passes it to `HowToPlayDrawer`
- No other change needed — slug is already on the playground object

## interaction utilities
- `useFlashOnChange` — uses `Object.is` for equality (handles primitives + reference equality)
  - Initial mount skip: checks `Object.is(prevRef.current, value)` before setting prevRef — but prevRef is initialized to `value`, so first call never fires. This is intentional.
  - Does NOT SSR-check inside effect — effect only runs client-side anyway
- `HoverSuggest` — wraps children in `<span className="hover-suggest">` (inline-flex + relative)
  - Must NOT use a div wrapper as children might be inline
- `PresetPicker` — chip wrapper needs `position: relative` for Hint absolute positioning
  - Uses `span` not `div` wrapper for chip-wrap for inline context

## CSS architecture decisions
- `hint.css` — all positional variants use `calc(100% + 8px)` offset (8px gap from parent edge)
- Arrow pointer uses rotated square with selective border removal per direction
- `interaction.css` — `.flashing` uses `forwards` fill mode so background clears after animation
- `@media (prefers-reduced-motion: reduce)` blocks at bottom of EACH css file (not centralized)

## Type exports
- `HowToPlayIcon` exported as union type (not enum) — simpler for playground authors
- `Preset<TState>` uses `Partial<TState>` so only changed fields need specifying
- `PlaygroundModule` (the `unknown`-typed alias) inherits `howToPlay?` and `presets?` correctly because they're on `PlaygroundConfig<TState, TResult>` before the alias
