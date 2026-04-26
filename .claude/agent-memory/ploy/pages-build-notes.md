# NumLab Pages Build — Session Notes (2026-04-23)

## RSC Boundary Pattern (Critical)

PlaygroundModule contains Zod schemas and functions — CANNOT pass to Client Components.

Solution used:
- Browse page: extract plain `PlaygroundCardData` type (slug, title, tagline, domain, tags, featured)
- Play page: `PlaygroundClient` ('use client') calls `getPlayground()` via `useParams()` on the client
- Domain/Tag pages: render `PlaygroundCard` directly on server (no boundary crossing)

## .playground.tsx vs .ts

Registry imports WITHOUT extension: `import x from '@/content/matrix/multiply.playground'`
Bundler resolves .tsx over .ts. Old .ts stubs were deleted to avoid ambiguity.

## ThumbMatrix tone prop

ThumbMatrix accepts `tone: 'i' | 'j' | 'neutral'` — NOT 'sky'/'peach' etc.
Use `tone="j"` for sky-colored matrix thumbs.

## Pre-existing JSX.Element type errors in Plane.tsx

Fixed by changing `JSX.Element[]` to `React.JSX.Element[]` and adding `import React from 'react'` in ThumbPlane.tsx

## Footer.tsx pre-existing issue

Had `<a href="/">` — fixed to `<Link href="/">`

## Build output (19 pages)

All static: /, /about, /browse, /not-found
SSG: /domains/[math|algorithms|ml|dl], /play/[3 slugs], /tags/[6 tags]

## useMemo intentional empty deps warning

PlaygroundShell.tsx line ~100: `useMemo` for initial state deliberately has [] deps 
(we only want to read URL params once on mount, not re-read on every render)
This is correct behavior, suppress with eslint-disable if needed.
Warning: react-hooks/exhaustive-deps — this is intentional, NOT a bug.

## Windows Build EPERM Issue

`next build` on Windows sometimes hits EPERM on `.next/trace` file.
Workarounds tried:
- `NEXT_TELEMETRY_DISABLED=1` — helps with telemetry lock
- `rm -rf .next/trace` before build
- Killing lingering node processes
- TypeScript (`tsc --noEmit`) passes cleanly — code is correct

The EPERM issue is a Windows file lock issue with multiple node processes, not a code error.
`tsc --noEmit` exit 0 is the reliable code-correctness check on this machine.

## Enhancement Session — 2026-04-23

Files modified:
- `components/playground/PlaygroundShell.tsx` — speed control, setTimeout loop, runningRef fix
- `components/playground/playground.css` — speed chip CSS, bubble/matrix/transform new classes
- `components/viz/Matrix.tsx` — type="text" + rawRef + select-all + keyboard nav
- `components/viz/MatrixDisplay.tsx` — flash animation hook + .flashing class
- `components/viz/matrix.css` — @keyframes cell-flash, prefers-reduced-motion
- `components/viz/Plane.tsx` — showParallelogram, showDeterminant, samplePoint, labels props
- `components/viz/plane.css` — parallelogram, det-label, sample point styles
- `content/sorting/bubble-step.playground.tsx` — stat pills, legend, compareIndices filter
- `content/matrix/multiply.playground.tsx` — DotProductHint, MatrixActionBar, clear/random
- `content/geometry/linear-transform.playground.tsx` — DetPanel, SamplePointPanel, new Plane props
