# DL Playgrounds Session — 2026-04-24

## Canonical server/client split pattern (confirmed from determinant.playground.tsx)

Every playground.tsx:
1. Imports view component: `import { FooView } from './foo-view.client'`
2. Has `render: (ctx) => React.createElement(FooView, ctx as Parameters<typeof FooView>[0])`
3. Has `compute` or `step` (mutually exclusive — enforced in definePlayground)
4. NO `'use client'` — must be server-safe for registry.ts import

## DL domain

- Domain: `dl`, color token: `--lilac` / `--lilac-bg`
- Zone dots use class `.zone-dot.lilac`

## New viz primitives created (session)

- `components/viz/PaintCanvas.tsx` — canvas for painting class-0/class-1 points
- `components/viz/HeatmapMatrix.tsx` — SVG rect heatmap, colorScale sky/lilac/peach
- `components/viz/ImageGrid.tsx` — pixel grid for convolution visualization
- All exported from `components/viz/index.ts`

## CSS file

- `components/playground/dl-playgrounds.css` — all DL playground styles
- Imported in `app/layout.tsx`

## Registry snippets added (9 playgrounds)

```ts
import dlNeuron        from '@/content/dl/neuron.playground';
import dlBatchNorm     from '@/content/dl/batch-norm.playground';
import dlEmbedding     from '@/content/dl/embedding.playground';
import dlLossLandscape from '@/content/dl/loss-landscape.playground';
import dlAttention     from '@/content/dl/attention.playground';
import dlConvolution   from '@/content/dl/convolution.playground';
import dlBackprop      from '@/content/dl/backprop.playground';
import dlDropout       from '@/content/dl/dropout.playground';
import dlPaintTrain    from '@/content/dl/paint-train.playground';
```

## Patterns reused from existing playgrounds

- `activation-section`, `activation-section-label`, `activation-chips`, `gd-chip`, `gd-slider`,
  `gd-param-val`, `activation-readout`, `stat-row`, `stat-label`, `stat-val`,
  `activation-formula-card`, `activation-formula-label`, `activation-formula-text`
  — all defined in existing playground CSS (gradient-descent or activation playgrounds)

## Cross-dependency notes

- PaintCanvas not from Ploy-C (ScatterCanvas) — built own lightweight version
- LossSurface primitive reused for loss-landscape
- LineChart primitive reused for paint-train loss curve
- Neural primitive NOT reused (backprop uses custom inline SVG for edge labels/gradients)

## Known issues / follow-up

- paint-train.playground.tsx: `@numlab/viz/PaintCanvas` import path changed to local type
  (PaintPoint duplicated in file — should be reconciled with viz/PaintCanvas.tsx export)
- backprop uses `step` pattern but also has `compute` — this WILL throw error from definePlayground.
  Need to pick one. Current implementation uses compute (snapshots per phase transition via setState).
- attention-view.client.tsx uses unicode escapes for formula: &#7488; etc — verify display correctly
