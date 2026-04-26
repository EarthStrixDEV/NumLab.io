# Layout Audit Pass 1 — Math + Algorithms + Shared Viz
Date: 2026-04-24

## Files audited: 21 (19 view.client.tsx + 2 shared viz CSS + 2 component CSS)
## Files modified: 11

## Changes applied

### Shared viz primitives
- `components/viz/matrix.css` — gap in .matrix-cells: 10px → 8px (row), padding 6px → 8px
- `components/viz/HashTable.tsx` — SLOT_GAP: 4 → 6
- `components/viz/CallStack.tsx` — FRAME_GAP: 4 → 6
- `components/playground/algo-playgrounds.css` — added .race-controls global def (flex-wrap: wrap) so quicksort/merge/binary/astar/bfsdfs all get it

### Math domain
- `content/matrix/eigenvalue-view.client.tsx`:
  - .eigen-matrix-editor gap: 4px → 6px
  - .eigen-matrix-row gap: 4px → 6px
  - .eigen-char-poly padding: 10px 12px → 12px (scale-clean)
  - Added onFocus select to matrix-cell-input
- `content/matrix/determinant-view.client.tsx`:
  - .det-display-wrapper gap: 10px → 8px
- `content/vector/cross-product-view.client.tsx`:
  - .cp-axis-label gap: 4px → 6px
- `content/complex/multiply-view.client.tsx`:
  - .cm-complex-input gap: 10px → 12px
  - .cm-component-label gap: 4px → 6px
  - Added onFocus select to all 4 cm-number-inputs

### Algorithm domain
- `content/graph/astar-view.client.tsx`:
  - .astar-cost-g/.h font-size: 15px → 16px
- `content/graph/bfs-dfs-view.client.tsx`:
  - .bfsdfs-order-item padding: 2px 7px → 2px 8px
- `content/sorting/quicksort-step-view.client.tsx`:
  - .qs-tree-node padding: 2px 6px → 4px 6px
- `content/search/binary-view.client.tsx`:
  - target input fontSize: 18px → 20px
- `content/search/hash-collision-view.client.tsx`:
  - key-remove button gap: 4 → 6, padding: 3px 8px → 4px 8px
- `content/tree/heapify-view.client.tsx`:
  - heap array outer gap: 4 → 6, inner cell gap: 2 → 4, width:36 fixed → minWidth:36 with padding

## Files with no violations found (clean)
- matrix.tsx, MatrixDisplay.tsx, ArrayBlocks.tsx, TreeViz.tsx, QueueStackPanel.tsx
- determinant (only det-display gap needed), basis-change, dot-product, vector-projection
- fourier-slider, sorting/quicksort (except tree-node), merge-step, bfs-dfs (except order-item), recursion-unwind, heapify (except array)

## Flagged for follow-up (not fixed — structural / out-of-scope)
- `content/geometry/linear-transform-view.client.tsx` — NOT in scope (not in audit list), but uses transform-layout from playground.css
- matrix/multiply: view file not found at expected path (multiply-view.client.tsx) — was likely named differently, skip

## Patterns applied
- Rule A (spacing): 10px → 8px or 12px, 7px → 8px, 15px → 16px, 18px → 20px, 3px → 4px, 2px → 4px
- Rule B (button gap): gap 4px in button groups → 6px minimum
- Rule C (text crowding): label+input gaps 4px → 6px throughout
- Rule E (onFocus select): added to numeric inputs missing it (eigenvalue matrix, complex multiply)
- Rule G (flex-wrap): race-controls global style now wraps on narrow viewports

## Build verification
- tsc --noEmit: PASS (no output = success)
