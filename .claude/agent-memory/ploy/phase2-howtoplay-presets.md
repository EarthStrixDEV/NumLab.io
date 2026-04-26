# Phase 2 — howToPlay + presets content

## Session 2 completed: 2026-04-24

All 10 ML playgrounds updated with `howToPlay` and `presets` fields.

### ML-specific type patterns

- `logistic-boundary`, `decision-tree`, `svm-margin` all use `label: 0 | 1` or `label: -1 | 1`
  in point arrays — preset state must cast with `as Array<{x:number;y:number;label:0|1}>` etc.
  to avoid TS widening the literal to `number`.
- `kmeans` presets reference helper functions `generateBlobs()` and `generateUniform()` directly
  in the preset state — these are exported from the same file so it works fine.
- `pca` presets reference `makePreset()` — also exported from same file.
- `gradient-descent` preset state must include all 5 state fields because the preset system
  uses `Partial<TState>` but the step-pattern init depends on all fields being present.
- `regularization` and `bias-variance` are compute-pattern with simple numeric state —
  presets are clean and minimal.
- `feature-scaling` presets cover all 3 main scaling methods + the `preset` enum field.
- `svm-margin` presets use hard-coded point arrays with explicit label casts.

### Ordering verified across all 10 ML files
render → howToPlay → presets → explain (TypeScript zero errors)

## Session 1 completed: 2026-04-24

All 10 Math playgrounds updated with `howToPlay` and `presets` fields.

## Placement rule established
New fields go AFTER `render:` and BEFORE `explain:` — readability pattern.

## Type notes per playground

### fourier-slider
- `presets[].state` must include BOTH `harmonics` (full 5-element tuple) AND `preset: string`
- Cannot use partial state for harmonics because the tuple schema requires all 5 items
- If partial state omits `harmonics`, runtime merge uses initialState for missing fields — OK

### eigenvalue
- State has `preset: string` field alongside `matrix`
- Presets should include both `matrix` and `preset` label for view consistency

### basis-change
- Presets only need to override `e1`, `e2` (partial state) — `v` and `showBothGrids` inherit from initialState

## Icon usage patterns established
- `drag` — for Plane component vectors (linear-transform, dot-product, projection, basis-change)
- `type` — for numeric inputs (cross-product, complex/multiply, matrix cells)
- `slide` — for range sliders (fourier-slider harmonics)
- `click` — for buttons and preset chips
- `observe` — for passive watching (determinant color, eigenvalue spirals, stats panels)

## Files edited
- content/matrix/multiply.playground.tsx
- content/matrix/determinant.playground.tsx
- content/matrix/eigenvalue.playground.tsx
- content/matrix/basis-change.playground.tsx
- content/geometry/linear-transform.playground.tsx
- content/vector/dot-product.playground.tsx
- content/vector/cross-product.playground.tsx
- content/vector/projection.playground.tsx
- content/signals/fourier-slider.playground.tsx
- content/complex/multiply.playground.tsx
