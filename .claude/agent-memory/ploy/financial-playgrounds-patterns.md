# Financial Playgrounds — Build Notes (2026-04-24)

## Pattern: Server/Client Split
- `*.playground.tsx` — no `'use client'`, exports types + definePlayground
- `*-view.client.tsx` — `'use client'`, receives `ctx: RenderContext<State, Result>`
- Types (State, Result) must be exported from playground file so view can import them

## Normal CDF without math library
Use Abramowitz & Stegun rational approximation (max error 7.5e-8):
```ts
function normCDF(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const poly = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const c = 1 - (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-x * x / 2) * poly;
  return x >= 0 ? c : 1 - c;
}
```

## Seeded RNG for determinism (URL sharing)
LCG + Box-Muller normal: see monte-carlo.playground.tsx
Pattern: `seed` in state → deterministic output → URL reproducible

## IRR computation
Bisection method in range [-99%, 1000%] — robust for educational use
Newton-Raphson skipped (risk of divergence without guardrails)

## Inline SVG scatter/frontier plots
ScatterCanvas primitive not available — built FrontierCanvas, RiskReturnCanvas inline
Both use `line-chart-grid`, `line-chart-axis`, `line-chart-tick-label`, `line-chart-axis-label` CSS classes (reuse from LineChart.css)

## Bond Duration Center-of-Mass viz
CashFlowTimeline SVG: bars at each period height = PV(CF), peach dashed line at duration

## Monte Carlo Spaghetti
- 1000 full paths computed in compute() (GBM)
- Only 20 sample paths passed to view (evenly spaced by final value rank) → keep result small
- Percentile bands (p10, p50, p90) computed month-by-month in compute()
- Distribution histogram built inline (20 bins, color-coded: loss=peach, gain=gold, 2x=sage)

## CSS
All new styles appended to: `components/playground/financial-playgrounds.css`
Shared slider styles use multi-selector pattern (all 8 playground classes in one rule)

## Registry
`lib/registry.ts` — imports use `@/content/finance/*.playground` (no .tsx extension)
