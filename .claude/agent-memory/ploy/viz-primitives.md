# @numlab/viz Primitives — Implementation Notes

Date: 2026-04-23
Author: Ploy

## Files Created

All live in `components/viz/`:

| File | Type | 'use client' | Lines |
|------|------|:---:|-------|
| `matrix.css`        | shared CSS for Matrix + MatrixDisplay | — | ~155 |
| `Matrix.tsx`        | editable matrix input grid | yes | ~175 |
| `MatrixDisplay.tsx` | read-only output matrix with hover highlight + flash | yes | ~130 |
| `plane.css`         | coordinate plane styles | — | ~145 |
| `Plane.tsx`         | 2D plane with draggable î/ĵ vectors, parallelogram, sample point, SVG | yes | ~270 |
| `neural.css`        | neural network styles | — | ~70 |
| `Neural.tsx`        | neural network viz, Framer Motion fire pulse | yes | ~155 |
| `graph.css`         | graph node/edge styles | — | ~65 |
| `Graph.tsx`         | graph viz, server-renderable if no onNodeClick | no* | ~120 |
| `sort-bars.css`     | sorting bar chart styles | — | ~65 |
| `SortBars.tsx`      | animated sort bars, Framer Motion layout | yes | ~95 |
| `thumbs/ThumbMatrix.tsx`     | static 2×2 matrix preview | no | ~60 |
| `thumbs/ThumbBars.tsx`       | static bar chart 4–6 bars | no | ~40 |
| `thumbs/ThumbNeural.tsx`     | static neural preview | no | ~65 |
| `thumbs/ThumbGraph.tsx`      | static graph SVG | no | ~70 |
| `thumbs/ThumbPlane.tsx`      | static plane with vectors | no | ~75 |
| `thumbs/ThumbGradient.tsx`   | static loss curve | no | ~75 |
| `thumbs/ThumbCluster.tsx`    | static k-means cluster | no | ~95 |
| `thumbs/ThumbActivation.tsx` | ReLU/sigmoid/tanh curve | no | ~80 |
| `index.ts`          | barrel export | — | ~30 |

*Graph.tsx imports CSS but does not use 'use client'. If onNodeClick is provided by a parent 'use client' component, it works fine. If Graph needs to be interactive standalone, add 'use client' then

## Key Design Decisions

### Matrix brackets
- Use `Inter 200` at `96px` for brackets (matches both home-v2.html and playground-matrix-v2.html)
- `.matrix-bracket` class: `font-family: 'Inter', sans-serif; font-size: 96px; font-weight: 200; line-height: 0.7`

### Column tints (Matrix)
- `col-i` peach-dark = `#b06e4f` (NOT var(--peach); this is the darker variant used in templates)
- `col-j` sky-dark = `#3a7ba6` (NOT var(--sky); darker variant)
- These two hex values are explicitly used in home-v2.html and playground-matrix-v2.html
- They are the ONLY non-token hex values permitted per the spec

### editable cells (Matrix.tsx v2)
- Input type="text" with inputMode="decimal" — allows negative, decimal, empty string
- Raw string stored in `rawRef` — shows during editing, cleared on blur
- Empty/invalid → treated as 0 for compute, shows raw string in UI
- Select-all on focus via `e.target.select()`
- Arrow keys: ±1 step, Shift+Arrow: ±0.1 step — clears rawRef cache
- Enter/Tab: navigate to next/prev cell in row-major order via data-cell attribute query
- data-cell="r-c" attribute on each input for keyboard navigation target

### MatrixDisplay flash animation
- `useChangedCells(value)` hook — diffs previous vs current value in useEffect
- Returns `Set<string>` of keys like "0-1" that changed
- Adds `.flashing` CSS class for 220ms, then clears
- `@keyframes cell-flash`: scale 1 → 1.15 → 1, sage-bg background, 200ms ease-out
- `prefers-reduced-motion`: disables animation, shows sage-bg as static highlight

### Neural fire pulse
- Framer Motion `useAnimation` on each neuron
- Pulse: scale [1, 1.28, 1] over 700ms with ease-bounce
- Connection lines drawn via SVG after DOM mount (useEffect measures getBoundingClientRect)
- Re-measures when `layers` or `weights` change

### Plane — new props (v2)
- `showParallelogram?: boolean` — draws filled polygon from origin → î → î+ĵ → ĵ
  - sage fill/border for positive det, peach for negative, border-strong for singular
- `showDeterminant?: boolean` — shows det value text inside parallelogram centroid
- `samplePoint?: [number, number]` — shows original v (dashed grey) + transformed Av (solid sage)
  - Av = iHat * vx + jHat * vy
  - Custom SVG markers: arrow-sage added to defs
- `labels?: boolean` (default true) — shows î/ĵ labels at arrow heads
  - Position: labelOffset() function pushes 14px outward from arrow tip
  - Font: Inter italic 14px (per spec §3A)
- Legend CSS upgraded to Inter italic 14px

### Plane dragging
- Global mousemove/mouseup listeners (window) for smooth drag outside SVG bounds
- Touch events on the container element (not window) to avoid passive listener warnings
- Snap to 0.25 unit increments for usability
- Max clamp ±5 units

### SortBars
- Framer Motion `layout` prop on each bar column for position animation
- ease-bounce for swap transitions (0.55s)
- Bar state priority: pivot > highlighted > sorted > default
- Value label rendered inside bar at bottom

### Graph server-renderability
- No 'use client' directive — Graph.tsx is a React Server Component by default
- Interactive (onNodeClick) works because Next.js passes event handlers through
- BUT: if Graph needs to use useState internally in the future, add 'use client' then

## CSS Import Pattern
Each component: `import './name.css';` at the top
Thumbs: no CSS file — inline styles only (tiny, no class conflicts needed)

## Barrel export path
`@numlab/viz` → `components/viz/index.ts` (tsconfig path alias confirmed)

## Colors used (non-token)
- `#b06e4f` — col-i peach-dark (template-blessed)
- `#3a7ba6` — col-j sky-dark (template-blessed)
These appear in home-v2.html `.mcell.col-i` and `.mcell.col-j` rules.
All other colors use `var(--*)` tokens.

---

## Batch 2 Additions (2026-04-23)

### FunctionPlot.tsx (pure SVG, no 'use client')
- Props: `fn`, `domain`, `range?`, `samples?`, `width?`, `height?`, `strokeColor?`, `fill?`, `markers?`, `crosshair?`, `gridSpacing?`, `xLabel?`, `yLabel?`, `ariaLabel?`, `fnSecondary?`, `secondaryColor?`, `secondaryDash?`
- `fnSecondary` was added beyond the original spec — required for Activation Shaper to show f'(x) as dashed overlay without a second component
- PAD object: `{ top: 20, right: 20, bottom: 28, left: 32 }` — gives room for axis labels
- Auto y-range: samples all values, pads 10% each side
- clipPath `#fp-clip` prevents curves bleeding into padding area
- Tick label density: `filter((_, i) => i % max(1, floor(len/8)) === 0)` to prevent crowding
- CSS in `function-plot.css`; import added to `app/layout.tsx`

### LossSurface.tsx ('use client' — needs click handler)
- Heatmap approach: 80×60 grid of `<rect>` cells, opacity lerped 0.15–0.85
- Base fill: `var(--lilac-bg)` on `.ls-bg`; cell fill: `var(--peach)` — low loss = lilac, high loss = peach
- Contour approximation: detect cells straddling each iso-level, render 1.2px circle dots
- Auto log-spaced contour levels (8 levels between min+0.001 and max)
- Ball: 7px circle `var(--lilac)`, 2.5px white stroke, CSS transitions for cx/cy
- Trail: dots + connecting path line, opacity fades 0.2→1 from oldest→newest
- Target: sage X (two crossing `<line>` elements)
- Click-to-place: `onClick` on SVG element, converts SVG px → domain coords
- CSS in `loss-surface.css`; import added to `app/layout.tsx`

### CSS import pattern change (IMPORTANT)
Original CLAUDE.md task spec says: do NOT `import './x.css'` in TSX files — add to `app/layout.tsx` instead.
Both new viz files follow this rule correctly (no CSS imports in .tsx).

### Playground CSS additions
All new CSS classes appended to `components/playground/playground.css`:
- `.gd-layout`, `.gd-canvas-zone`, `.gd-controls-zone`, `.gd-section`, `.gd-section-label`
- `.gd-preset-chips`, `.gd-chip` (pill chip buttons, lilac active state)
- `.gd-slider` (accent-color: var(--lilac))
- `.gd-toggle`, `.gd-toggle-thumb` (CSS-only toggle, no JS animation library)
- `.gd-formula` (mono, surface-2 background, formula display)
- `.gd-stats`, `.gd-legend`, `.gd-legend-swatch`
- `.activation-layout`, `.activation-plot-zone`, `.activation-controls-zone`
- `.activation-section`, `.activation-deriv-btn`, `.activation-readout`, `.activation-formula-card`

### Step playground — init re-runs when state changes
The `step.init` function is called every time state changes (new starting point, preset switch, lr change).
This resets the trail and step counter — which is the correct behavior for gradient descent.
The `step.next` function does exactly one gradient step per rAF tick.

### Momentum implementation
v = β·v + ∇f (NOT v = β·v + (1-β)·∇f) — matches PyTorch SGD default (no bias correction).
β = 0.9 hardcoded (toggle only switches between 0 and 0.9).

### GELU approximation
Uses Abramowitz & Stegun erf approximation (max error ~1.5e-7) — accurate enough for visualization.
`erfApprox(x)` inlined in activation.playground.tsx, not shared — keep it local.

### Activation derivative approach
Analytical derivatives for all 5 activations — no finite-diff needed for compute pattern.
For compute pattern, <8ms budget is easily met (5 activations, 200 samples each = ~1000 function calls).
