# Batch 3 — Engineering + Financial Domains

Date: 2026-04-23

## Files created

### Viz primitives
- `components/viz/LineChart.tsx` + `line-chart.css`
- `components/viz/StackedBars.tsx` + `stacked-bars.css`
- `components/viz/CircuitCanvas.tsx` + `circuit-canvas.css`
- `components/viz/Trajectory.tsx` + `trajectory.css`

### Playground-specific CSS
- `components/playground/engineering-playgrounds.css`
- `components/playground/financial-playgrounds.css`

### Playgrounds
- `content/circuits/ohms-law.playground.tsx`
- `content/mechanics/projectile.playground.tsx`
- `content/finance/compound-interest.playground.tsx`
- `content/finance/amortization.playground.tsx`

### Updated files
- `components/viz/index.ts` — barrel exports added
- `app/layout.tsx` — 6 new CSS imports added
- `components/playground/playground.css` — `.zone-dot.gold` added

## Key patterns discovered

1. **No 'use client' at playground file level** — playground files don't add 'use client' directive; the shell handles this boundary. Only viz components that need browser APIs (Trajectory, StackedBars) mark themselves 'use client'.

2. **CSS separation** — viz CSS lives in `components/viz/`, playground-layout CSS lives in `components/playground/`. Both imported in `app/layout.tsx`. Content files have no CSS of their own.

3. **zone-dot.gold missing** — `playground.css` only had sky/peach/sage/lilac. Added gold variant for financial domain.

4. **Import path pattern** — `@numlab/viz/ComponentName` (direct path) is correct per tsconfig alias `"@numlab/viz/*": ["./components/viz/*"]`

5. **compute() purity** — Trajectory pre-computes full path analytically inside useMemo. The animation loop (rAF in useEffect) reads pre-computed points without calling compute(). This keeps compute < 8ms.

6. **Financial disclaimer** — Both financial playgrounds include `<p className="amort-disclaimer">` / `<p className="compound-disclaimer">` at bottom of render: "For educational purposes only. Not financial advice." at 11px text-tertiary, text-align: center.

7. **GravityPreset as state** — Projectile uses `gravityPreset: 'earth' | 'moon' | 'mars'` enum in state (URL-serializable) rather than storing the numeric g value directly.

## Domain color tokens verified
- Engineering: `var(--sage)` / `var(--sage-bg)` — zone dots, chip active state, circuit highlight
- Financial: `var(--gold)` / `var(--gold-bg)` — zone dots, slider thumb, chip active state, result highlights
