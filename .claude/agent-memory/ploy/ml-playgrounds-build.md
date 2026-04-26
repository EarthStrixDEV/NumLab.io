# ML Playgrounds Build — Memory

## Build date: 2026-04-24

## Files created

### Viz primitives
- `D:\Dev\NumLab\components\viz\ScatterCanvas.tsx` — interactive scatter, click-to-add, drag, Voronoi regions, centroid diamonds, line overlays, renderOverlaySvg callback
- `D:\Dev\NumLab\components\viz\scatter-canvas.css`
- `D:\Dev\NumLab\components\viz\Histogram.tsx` — SVG bar chart, deterministic bin building
- `D:\Dev\NumLab\components\viz\histogram.css`

### CSS
- `D:\Dev\NumLab\components\playground\ml-playgrounds.css` — shared layout: ml-layout, km-layout, bv-layout, fs-layout, dt-layout, reg-layout, svm-layout, pca-layout, lr-layout, lb-layout + shared tokens: zone-label, ml-chips, ml-slider, ml-stats, ml-legend, ml-action-btn, ml-toggle, reg-coef-bar-wrap

### layout.tsx CSS imports added
- `@/components/viz/scatter-canvas.css`
- `@/components/viz/histogram.css`
- `@/components/playground/ml-playgrounds.css`

### Playground pairs (all in content/ml/)
| slug | pattern | files |
|---|---|---|
| ml/kmeans | step | kmeans.playground.tsx + kmeans-view.client.tsx |
| ml/linear-regression | compute | linear-regression.playground.tsx + -view.client.tsx |
| ml/logistic-boundary | compute | logistic-boundary.playground.tsx + -view.client.tsx |
| ml/pca | compute | pca.playground.tsx + pca-view.client.tsx |
| ml/decision-tree | step | decision-tree.playground.tsx + -view.client.tsx |
| ml/bias-variance | compute | bias-variance.playground.tsx + -view.client.tsx |
| ml/feature-scaling | compute | feature-scaling.playground.tsx + -view.client.tsx |
| ml/regularization | compute | regularization.playground.tsx + -view.client.tsx |
| ml/svm-margin | compute | svm-margin.playground.tsx + -view.client.tsx |

## Key patterns observed

### Server/client split rule
- `.playground.tsx` — NO 'use client', imports only from @numlab/playground and React (for JSX type)
- `-view.client.tsx` — 'use client' at top, hooks, interaction, ScatterCanvas usage
- `render: (ctx) => <View ctx={ctx} />` in playground file (JSX requires React in scope but no hooks)

### ScatterCanvas import path
```ts
import ScatterCanvas from '@numlab/viz/ScatterCanvas';  // direct subpath import
```
NOT `import { ScatterCanvas } from '@numlab/viz'` — the client component needs direct import to avoid circular 'use client' propagation.

### Math correctness verified
- K-Means: Lloyd's algorithm (assign → update), K-Means++ initialization
- Linear Regression: OLS closed-form `β₁ = (nΣxᵢyᵢ − ΣxᵢΣyᵢ) / (nΣxᵢ² − (Σxᵢ)²)`
- Logistic: sigmoid + gradient descent 200 iterations, boundary at w·x+b=0
- PCA: covariance matrix, characteristic polynomial eigenvalues, analytical eigenvectors
- Decision Tree: Gini impurity `1 - Σpᵢ²`, weighted Gini for splits
- Bias-Variance: polynomial OLS via Gauss-Jordan on normal equations, centered x for stability
- Feature Scaling: min-max, z-score, robust (median/IQR) — exact formulas
- Regularization: Ridge = (AᵀA + λI)⁻¹Aᵀy; Lasso via coordinate descent + soft thresholding
- SVM: SGD on hinge loss + L2 reg, soft margin C parameter

### Commandment violations avoided
- NO `#ffffff` page backgrounds — used `var(--bg)`, `var(--surface)`, `var(--surface-2)`
- NO `system-ui` fonts — used `var(--font-mono)`, `var(--font-inter)` via CSS vars
- NO emoji in UI — clean text labels
- NO gamification — "clusters" not "achievements"
- NO progression UI — no locks, checkmarks, completion bars
- All colors via design tokens only
- tabular-nums on all numeric displays
- 4px-base spacing throughout
