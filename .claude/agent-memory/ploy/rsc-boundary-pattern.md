# RSC Boundary Pattern — NumLab Playground Files

## Date: 2026-04-23

## Core Rule
`.playground.tsx` files MUST be server-safe:
- No `'use client'` directive
- No hook imports at top level (useEffect, useState, useRef, useCallback, useMemo)
- Only pure functions, Zod schemas, types, and `definePlayground()` call
- `render: (ctx) => <XxxView ctx={ctx} />` delegates to a sibling view file

## Sibling Pattern
For any playground needing hooks:
1. Create `<slug>-view.client.tsx` in same directory with `'use client'`
2. Export `default function XxxView({ ctx }: { ctx: RenderContext<TState, TResult> })`
3. Import `RenderContext` type from `@numlab/playground` (already exported)
4. Move ALL hook-using components + imports into that file
5. In `.playground.tsx` import the view and use `render: (ctx) => <XxxView ctx={ctx} />`

## What stays in .playground.tsx
- Type definitions (TState, TResult)
- Zod stateSchema
- `initialState`
- `compute` or `step` (pure functions only)
- Pure helper functions (no side effects)
- Constants needed by compute/step (e.g., GRAVITY_PRESETS for compute)
- `definePlayground()` call

## What goes to -view.client.tsx
- All hook usage (useState, useEffect, useRef, useCallback)
- All JSX render logic
- Constants only needed for rendering (presets for UI display)
- Inline styles / <style> blocks
- Sub-components that use hooks or call hook-using components
- Imports for viz components (@numlab/viz/*)

## Why This Matters
`lib/registry.ts` runs server-side and imports default exports from all .playground.tsx files.
If a .playground.tsx has 'use client', Next.js converts its default export to a client reference
(an opaque proxy). Registry can't read `.tags`, `.slug`, etc. from a proxy — causes
`TypeError: Cannot read properties of undefined (reading 'forEach')` during `generateStaticParams`.

## Fixed Files (Batch 1-3)
- content/mechanics/projectile.playground.tsx + projectile-view.client.tsx
- content/finance/amortization.playground.tsx + amortization-view.client.tsx
- content/matrix/determinant.playground.tsx + determinant-view.client.tsx
- content/circuits/ohms-law.playground.tsx + ohms-law-view.client.tsx
- content/vector/dot-product.playground.tsx + dot-product-view.client.tsx
- content/ml/gradient-descent.playground.tsx + gradient-descent-view.client.tsx
- content/sorting/race.playground.tsx + race-view.client.tsx

## Reference Implementations (correct pattern, no hooks in playground.tsx)
- content/matrix/multiply.playground.tsx
- content/sorting/bubble-step.playground.tsx
