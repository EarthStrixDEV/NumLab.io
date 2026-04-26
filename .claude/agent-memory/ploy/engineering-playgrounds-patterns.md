# Engineering Playgrounds — Implementation Patterns
Date: 2026-04-24

## Server/Client Split Pattern (CRITICAL)
- `<slug>.playground.tsx` — NO `'use client'`, NO hooks, imports view component
- `<slug>-view.client.tsx` — `'use client'` + all hooks + viz
- All `definePlayground()` calls must be in playground.tsx (server-safe)
- `render: (ctx) => <ViewComponent ctx={ctx} />` pattern

## CSS Pattern
- ALL CSS lives in `components/playground/engineering-playgrounds.css`
- Already imported in `app/layout.tsx` — do NOT add more imports
- No CSS imports inside view .tsx files
- Shared slider class pattern: `<ns>-slider`, `<ns>-slider-label`, `<ns>-slider-value`
- Chip/radio pattern: `<ns>-chip`, `<ns>-chip-active`
- Stats grid: `<ns>-stat-grid`, `<ns>-stat`, `<ns>-stat-label`, `<ns>-stat-val`

## Registry Pattern (lib/registry.ts)
- Import: `import name from '@/content/<slug>.playground';`
- Map: `'<slug>': name as AnyPlayground,`
- DO NOT add `.tsx` extension in import path

## Step Pattern for Animations
- Use `requestAnimationFrame` via `useCallback` + `useRef` for RAF handle
- Always cancel RAF on cleanup in `useEffect` return
- `lastRef.current` tracks previous timestamp for delta time
- Reset pattern: cancel RAF, reset state, reset lastRef on param change

## Compute Pattern (must be <8ms)
- No async, no side effects, no Math.random in compute()
- For heavy simulations (PID, SHM): compute only metrics in server compute()
- Move full simulation to useMemo in view.client.tsx

## Domain Color
- Engineering domain = `sage` color (`var(--sage)`, `var(--sage-bg)`)
- Zone dot: `<span className="zone-dot sage" />`
- Active chips: `background: var(--sage-bg); border-color: var(--sage); color: var(--sage);`

## SVG Inline Pattern
- No new .tsx viz files needed for most engineering — inline SVG in view.client.tsx works well
- Use `className` not `style` for SVG elements whenever possible
- Always include `role="img"` and `aria-label` on SVG root
- Marker IDs must be unique per SVG (use prefix: `beam-arrow`, `fbd-arrow-sky`, etc.)

## Playgrounds Built (2026-04-24)
1. circuits/rc-charge — step, featured
2. mechanics/newton-second — compute
3. mechanics/shm — step, featured
4. structures/beam-bending — compute (Euler-Bernoulli, 3 support types)
5. signals/sampling — compute (Nyquist/aliasing)
6. control/pid — step, featured (full PID + 1st/2nd order plant)
7. thermal/heat-diffusion — step (finite difference)
8. digital/logic-gates — compute (drag-and-drop gates + truth table)

## Numeric formatting helpers used
- `fmtTau(s)` — auto ms/μs scaling
- `fmtN(N)` — force with kN fallback
- `fmtM(Nm)` — moment with kN·m fallback
- `fmtDelta(m)` — deflection with mm fallback
- Pattern: `parseFloat(n.toPrecision(4))` to strip trailing zeros

## Recurring Violations to Watch
- Pure duplicate function in view (fmtSliderR appeared twice in rc-charge — fixed)
- Using `#` hex color in SVG attributes instead of `var(--*)` tokens
- Forgetting `tabular-nums` on numeric output spans
- Forgetting `font-variant-numeric: tabular-nums` in CSS
