# Playground Authoring Infrastructure Decisions

## Key Patterns

### definePlayground factory (packages/numlab/playground/index.ts)
- Returns config as-is (typed), NO runtime Zod validation — that runs at build time only
- Throws at construction time only for the mutually exclusive compute/step violation
- Re-exports `z` from zod so playground files have a single import source
- `PlaygroundModule` = `PlaygroundConfig<unknown, unknown>` — used in registry.ts

### .playground.tsx files (NOT .ts)
- Registry imports WITHOUT extension: `import x from '@/content/matrix/multiply.playground'`
- Bundler resolves .tsx over .ts. Old .ts stubs were deleted to avoid ambiguity.
- Must import React from 'react' at the top
- Use JSX directly (not React.createElement) — .tsx supports JSX fine

### registry.ts — static import pattern
- Uses static imports (not dynamic import()) so Next.js can tree-shake and statically analyse
- Casts each module `as AnyPlayground` to satisfy Record<string, PlaygroundConfig<unknown,unknown>>
- Path alias: @/content/... resolved via tsconfig @/* -> ./*

### state-url.ts
- Works on server + client — uses TextEncoder/TextDecoder + btoa/atob (available in Node 18+)
- URL-safe base64: replaces +→- /→_ and strips = padding
- decodeState returns null (not throws) on any failure — schema parse or JSON.parse

### Zod schema specifics
- 2x2 matrix: z.array(z.array(z.number()).length(2)).length(2) — validates BOTH dimensions
- Vector2 tuple: z.tuple([z.number(), z.number()]) — strict pair, not array

## Server/Client Boundary Notes
- packages/numlab/playground/index.ts has NO 'use client' — it's pure types/factory, used by both
- lib/registry.ts — server-only import side; playground pages will be client components
- lib/state-url.ts — must remain isomorphic (no window references)

## PlaygroundShell Step Runner (v2)

### Speed control
- `SpeedPreset`: 'slow' | 'normal' | 'fast'
- SPEED_INTERVALS: { slow: 400ms, normal: 150ms, fast: 40ms }
- Default: 'slow' (400ms/step) — user can see compare + swap animation
- `useStepRunner` now accepts `stepIntervalMs: number` as 3rd param
- Uses `setTimeout` + `setInterval`-style recursive loop instead of rAF loop
- `intervalRef` tracks current interval without restarting loop (avoids closure stale ref)
- Speed UI: `.step-speed-group` chip row with 3 `.step-speed-btn` buttons

### Why setTimeout over rAF
- rAF fires ~16ms, too fast for bubble sort visualization
- setTimeout with 400ms lets Framer Motion `layout` animation (550ms ease-bounce) finish
- Compute itself is still fast (<1ms per step); only the shell waits between steps

## Bubble Sort Render (v2)
- Stat pills: `.bubble-stat-pills` top-right of output zone — compares N + swaps N
- highlight: compareIndices = [j, j+1] filtered to unsorted region — peach color
- sortedIndices = last `i` elements — sage color
- Legend: peach=comparing, sage=sorted
- select-all on focus for array inputs

## Matrix Multiply Render (v2)
- `MatrixActionBar`: clear (→ zeroMatrix) + random (→ randomMatrix -5..5) per matrix
- `DotProductHint`: hover output cell → shows colored dot product equation
  - A values: #b06e4f (peach-dark), B values: #3a7ba6 (sky-dark), result: var(--sage)
  - Placeholder: "hover an output cell to see the dot product" (italic, text-tertiary)
  - aria-live="polite" for screen readers
- `matrix-action-bar-spacer`: 34px spacer on output zone to align with input action bars
- `matrix-dot-hint-row`: flex-basis 100% to span full width below the matrix row

## Linear Transform Render (v2)
- `DetPanel`: colored det value + note (sage/peach/#b06e4f/text-tertiary)
- `SamplePointPanel`: fixed v=(1,1), shows original + Av, displays substitution formula
- Plane now uses: showParallelogram, showDeterminant, samplePoint={[1,1]}, labels
- Old `.transform-note` element removed (replaced by DetPanel)

## Sort Race Render (Batch 1 - v3)
- Uses custom animation loop INSIDE render component — step config is a lightweight shim
  so PlaygroundShell shows step controls UI, but actual ticking is self-managed
- `race` state held in useState inside SortRaceRender (not PlaygroundShell)
- 4 independent algorithm states updated each tick: bubble/insertion/quicksort/merge
- Winner detection: first algo whose `.done` transitions false→true gets `winner` label
- `startTime` stored in RaceResult, set on first play, used to calc elapsed ms per algo
- Quicksort: Lomuto partition — one full partition per step (not per comparison)
- Merge: bottom-up iterative — one full pass of width W per step

## Dot Product Playground (Batch 1 - v3)
- Custom `VectorCanvas` component (not Plane primitive) — needed independent A+B vectors
  without the basis-vector semantics of Plane (iHat/jHat)
- Two draggable handles: A (sky, handle-i style) + B (peach, handle-j style)
- Projection: dashed sage line from tip of A perpendicular to B, plus projection vector on B
- Sign indicator: sage=positive, peach=negative, text-tertiary=zero (abs < 0.001)
- Angle calculated via Math.acos(clampedCos) — clamp to [-1,1] to avoid NaN

## Determinant Explorer Playground (Batch 1 - v3)
- Reused Matrix component for 2×2 editable input
- Custom DetPlane SVG (not Plane primitive) — needed to show transformed unit square
  using matrix COLUMNS as basis vectors, not iHat/jHat style
- Preset buttons: Identity / Rotation 45° / Shear / Singular (uses preset key type)
- Pulse animation: CSS @keyframes detPulse on .det-pulse .det-result-val when det=0
  respects prefers-reduced-motion
- mat2Schema: z.tuple([z.tuple([z.number(),z.number()]), z.tuple([z.number(),z.number()])])

## Domain Extension (Batch 1 - v3)
- Domain type extended: 'math'|'algorithms'|'ml'|'dl'|'engineering'|'financial'
- Files updated: packages/numlab/playground/index.ts, scripts/validate-playgrounds.ts,
  app/browse/BrowseClient.tsx, app/domains/[domain]/page.tsx
- engineering → sage color, financial → gold color
- generateStaticParams uses VALID_DOMAINS array → auto-picks up new domains

## Next Steps for Ploy (future)
- Consider making samplePoint draggable in Plane (bonus feature)
- matrix size selector (user picks 2×2 vs 3×3) for matrix playground
- Add more playground types (sorting algorithms beyond bubble sort)
