# Algo Playgrounds Build — April 2026

## Files Created

### Viz Primitives (D:/Dev/NumLab/components/viz/)
- `ArrayBlocks.tsx` — SVG block array for Binary Search. Pure SVG, no 'use client'. States: default/active/eliminated/mid/found.
- `TreeViz.tsx` — Binary tree SVG for Heapify. treeLayout() computes positions from heap array index. No 'use client'. States: default/new/swapping/settled/root.
- `HashTable.tsx` — Slot-grid for Hash Collision. Pure div-based (not SVG). States: empty/occupied/colliding/active/probed.
- `CallStack.tsx` — Animated call stack frames using Framer Motion AnimatePresence. 'use client'. States: active/pending/returned.
- `GridCanvas.tsx` — 20×20 SVG grid for A*. Mouse drag for wall painting. 'use client'. States: empty/wall/start/end/open/closed/path.
- `QueueStackPanel.tsx` — BFS queue / DFS stack side panel. Framer Motion AnimatePresence for push/pop. 'use client'.

### Playgrounds (8 pairs)
| Slug | Pattern | Files |
|---|---|---|
| sorting/quicksort-step | step | quicksort-step.playground.tsx + quicksort-step-view.client.tsx |
| sorting/merge-step | step | merge-step.playground.tsx + merge-step-view.client.tsx |
| graph/bfs-dfs | step | bfs-dfs.playground.tsx + bfs-dfs-view.client.tsx |
| graph/astar | step | astar.playground.tsx + astar-view.client.tsx |
| search/binary | step | binary.playground.tsx + binary-view.client.tsx |
| tree/heapify | compute | heapify.playground.tsx + heapify-view.client.tsx |
| search/hash-collision | compute | hash-collision.playground.tsx + hash-collision-view.client.tsx |
| tree/recursion-unwind | step | recursion-unwind.playground.tsx + recursion-unwind-view.client.tsx |

### CSS
- `components/playground/algo-playgrounds.css` — minimal structural CSS for new primitives
- Added import to `app/layout.tsx`

## Key Patterns

### Server/client split
- `.playground.tsx` files NEVER have 'use client' — safe for lib/registry.ts server import
- All hooks, state, animation live in `-view.client.tsx`
- Viz primitives that use Framer Motion (CallStack, GridCanvas, QueueStackPanel) must be 'use client'
- Pure SVG viz (ArrayBlocks, TreeViz, Graph) — NO 'use client' — can import from server context

### Heapify uses compute not step
- Operations (push/pop) are triggered by buttons in the view, not stepper
- The compute() fn just returns current state — view manages animated transitions via local state

### A* state design
- walls[] stored as flat index array (not 2D) for URL serializability
- Grid dimensions (rows, cols) stored in state for flexibility
- initAstarResult + stepAstar exported from playground file (not view) so view can call them

### Recursion Unwinder
- Full trace pre-computed at init (buildTrace) — each step just reads from the trace array
- This avoids re-running recursive calls at each step (expensive, non-deterministic with randomness)
- n capped: fibonacci max 6 (2^6 = 64 frames), factorial max 8, binary-search max 10

## Design Token Usage
- Domain color: peach (algorithms) — all zone-dots, accents use var(--peach) / var(--peach-bg)
- highlight/mid states use gold (var(--gold), var(--gold-bg))
- visited/sorted/found states use sage (var(--sage), var(--sage-bg))
- open/frontier/window states use sky (var(--sky), var(--sky-bg))
- eliminated/wall uses surface-2 (var(--surface-2))
- No custom hex values invented — all traced to tokens

## Registry Snippets
```ts
import quicksortStep from '@/content/sorting/quicksort-step.playground';
import mergeStep from '@/content/sorting/merge-step.playground';
import bfsDfs from '@/content/graph/bfs-dfs.playground';
import astar from '@/content/graph/astar.playground';
import binarySearch from '@/content/search/binary.playground';
import heapify from '@/content/tree/heapify.playground';
import hashCollision from '@/content/search/hash-collision.playground';
import recursionUnwind from '@/content/tree/recursion-unwind.playground';
```
