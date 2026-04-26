# Math Playgrounds — Implementation Patterns (2026-04-24)

## Server/Client Split Pattern

Every playground MUST be 2 files:
- `<slug>.playground.tsx` — NO 'use client', NO hooks, pure define + compute + JSX render call
- `<slug>-view.client.tsx` — 'use client' at top, ALL hooks + interactivity + helper components

The `render` function in playground.tsx is a thin bridge:
```tsx
render: (ctx) => <SlugView ctx={ctx} />,
```

## CSS Strategy (CRITICAL)

Do NOT create separate `.css` files for playground views — tsx validator chokes on CSS imports in .tsx files.
Use inline `<style>{`...`}</style>` tags at the bottom of the view component JSX instead.
This avoids needing to update `app/layout.tsx` for each new playground.

## Viz Primitives Available

- `Plane` — 2D coordinate plane with draggable i-hat/j-hat handles, grid, parallelogram
- `FunctionPlot` — generic f(x) plotter, no 'use client' needed (pure SVG)
- `LineChart` — 'use client', multi-series
- `Matrix`, `MatrixDisplay` — editable matrix cells
- `Neural`, `Graph`, `SortBars`, etc.

For custom canvases (custom drag logic not matching Plane exactly), write inline SVG with
useRef + window.addEventListener('mousemove'/'mouseup') pattern. See dot-product-view.client.tsx.

## Isometric 3D for Cross Product

Used custom isometric projection — no IsoCanvas primitive exists yet. Created inline in cross-product-view.client.tsx:
```ts
function isoProject(vx, vy, vz): [number, number] {
  const screenX = (vx - vy) * Math.cos(Math.PI / 6);
  const screenY = (vx + vy) * Math.sin(Math.PI / 6) - vz;
  return [screenX * ISO_SCALE, screenY * ISO_SCALE];
}
```
If a full IsoCanvas primitive is needed later, extract from this file.

## SVG Arrow Markers

Always define named markers in `<defs>` with unique IDs per component to avoid conflicts:
- `id="dp-arrow-sky"` for dot-product
- `id="cp-arrow-sky"` for cross-product
- etc.

Pattern: `<marker id="X-arrow-Y">` where X = component prefix, Y = color name.

## Drag Handle Keyboard Nav

All handles must support keyboard nav:
- `tabIndex={0}`, `role="slider"`
- `onKeyDown` handles ArrowRight/Left/Up/Down
- `e.shiftKey ? 0.25 : 1` for fine/coarse steps

## State Schema Conventions

- Vec2 as `z.tuple([z.number(), z.number()])`
- Vec3 as `z.tuple([z.number(), z.number(), z.number()])`
- Mat2 as `z.tuple([z.tuple([z.number(), z.number()]), z.tuple([z.number(), z.number()])])`
- Never import zod in view.client.tsx — schema lives only in playground.tsx

## Design Token Rules (violations to avoid)

- NEVER `#ffffff` — use `var(--bg)` or `var(--surface)`
- NEVER Tailwind color classes — always CSS custom properties
- Font: `var(--font-mono)` for all numbers/code/labels
- Spacing: 4, 6, 8, 10, 12, 16, 20, 24, 32, 48px only
- Border-radius: 6, 8, 10, 12, 14, 16, 20, 24, 999px only

## Eigenvalue Math

```ts
// Characteristic polynomial: λ² - trace*λ + det = 0
// Discriminant: trace² - 4*det
// If disc >= 0: real eigenvalues
// If disc < 0: complex conjugate eigenvalues
function eigenvalues2x2(M) {
  const t = M[0][0] + M[1][1];
  const d = M[0][0]*M[1][1] - M[0][1]*M[1][0];
  const disc = t*t - 4*d;
  // ...
}
```

## Fourier Series

Used 256 SAMPLES, range [0, 2π]. Five harmonics n=1..5 with amplitude+phase+enabled per harmonic.
Presets: Square (odd harmonics 1/n), Sawtooth (all harmonics 1/n), Triangle (odd harmonics with alternating phase).
