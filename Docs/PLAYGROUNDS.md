# NumLab.io — Playground Catalog

**Version:** 2.0
**Last Updated:** 2026-04-23
**Target:** 30 playgrounds across 4 domains
**Source of truth:** `PROJECT-PROPOSAL-v2.md §6.2` · `SYSTEM-DESIGN-v2.md §4` · `content/**/*.playground.tsx`

---

## 0. Overview

NumLab.io เป็น library ของ **interactive playgrounds** สำหรับ CS และคณิตศาสตร์ — แต่ละอันเป็น self-contained sandbox ที่ผู้เรียนสามารถ manipulate inputs แล้วดู result update แบบ real-time (input-to-paint ≤16ms)

แต่ละ playground มีสิทธิ์เลือก pattern ได้ 1 จาก 2 แบบ:

- **compute** — pure function รันทุกครั้งที่ state เปลี่ยน (<8ms) — เหมาะกับการคำนวณเร็วๆ เช่น matrix, geometry
- **step** — incremental update บน `requestAnimationFrame` loop — เหมาะกับ training, sorting, pathfinding

---

## 1. Summary Statistics

| Domain | Target | Built | Planned | % Done |
|---|---:|---:|---:|---:|
| Mathematics | 10 | 2 | 8 | 20% |
| Algorithms | 10 | 1 | 9 | 10% |
| Machine Learning | 6 | 0 | 6 | 0% |
| Deep Learning | 4 | 0 | 4 | 0% |
| **Total** | **30** | **3** | **27** | **10%** |

**Legend:**
- `built` — ไฟล์ `.playground.tsx` อยู่ใน `content/` และ pass validation แล้ว
- `planned` — อยู่ใน roadmap แต่ยังไม่ได้สร้าง
- `featured` — แสดงบน home + browse pages ก่อน (ใน `definePlayground({ featured: true })`)
- `compute` / `step` — computation pattern

---

## 2. Mathematics (sky-blue domain)

**Tagline:** Touch vectors, edit matrices, drag points. See geometry do its thing.

| # | Status | Title | Slug | Pattern | Tags | Tagline / What it teaches |
|---|---|---|---|---|---|---|
| 1 | built · featured | Matrix Multiplication | `matrix/multiply` | compute | `linear-algebra`, `matrix` | Edit A and B. Hover any result cell to see the dot product highlighted. |
| 2 | built | Linear Transformation | `geometry/linear-transform` | compute | `transformation`, `vector` | Drag i-hat and j-hat. Watch the unit grid warp, the determinant change. |
| 3 | planned | Determinant as Area | `math/determinant` | compute | `determinant`, `area` | Move vectors, watch the parallelogram area update. |
| 4 | planned | Dot Product | `math/dot-product` | compute | `vector`, `geometry` | Two vectors, one scalar. See how angle drives the value. |
| 5 | planned | Vector Projection | `math/projection` | compute | `vector`, `geometry` | Drop a vector onto another. Shadow updates in real time. |
| 6 | planned | Eigenvector Hunter | `math/eigenvector` | compute | `linear-algebra`, `eigen` | Rotate an input vector until only its length changes. You found an eigenvector. |
| 7 | planned | Basis Change | `math/basis` | compute | `linear-algebra`, `basis` | Same point, two coordinate systems. Click to swap perspectives. |
| 8 | planned | Cross Product | `math/cross-product` | compute | `vector`, `3d` | Two 3D vectors, perpendicular result. Rotate to see the right-hand rule. |
| 9 | planned | Complex Multiplication | `math/complex-multiply` | compute | `complex`, `rotation` | Multiply two complex numbers. Watch rotation + scale combine. |
| 10 | planned | Fourier Slider | `math/fourier` | step | `fourier`, `wave` | Add sine waves, watch square-wave emerge. Slide harmonics in/out. |

---

## 3. Algorithms (peach domain)

**Tagline:** Sort arrays, traverse graphs, find paths. Watch algorithms compete and reveal themselves.

| # | Status | Title | Slug | Pattern | Tags | Tagline / What it teaches |
|---|---|---|---|---|---|---|
| 1 | built | Bubble Sort Step | `sorting/bubble-step` | step | `sorting`, `step` | Step through bubble sort. See every compare, every swap, every pass. |
| 2 | planned · featured | Sort Race | `sorting/sort-race` | step | `sorting`, `comparison` | Bubble · insertion · quick · merge. Same array, four races, live. |
| 3 | planned | Quicksort Step-by-Step | `sorting/quicksort` | step | `sorting`, `divide-conquer` | Choose a pivot. Watch partition. Rewind to any step. |
| 4 | planned | Merge Sort Step | `sorting/merge-step` | step | `sorting`, `recursion` | Split. Split. Merge back up. Visualize the call tree. |
| 5 | planned | BFS vs DFS | `graph/bfs-dfs` | step | `graph`, `traversal` | Same graph, two traversal orders. Click start to compare side by side. |
| 6 | planned | A* Pathfinding | `graph/a-star` | step | `graph`, `pathfinding` | Paint walls. Drop start and end. Watch the heuristic work. |
| 7 | planned | Heapify | `heap/heapify` | step | `heap`, `tree` | Insert, bubble up, extract, bubble down. The dance of heap ops. |
| 8 | planned | Binary Search | `search/binary` | step | `search`, `divide-conquer` | Edit the array. Pick a target. Narrow down log-n style. |
| 9 | planned | Hash Collision | `hash/collision` | compute | `hashtable`, `hash` | Type a key. See which bucket it lands in. Pick a hash, compare distributions. |
| 10 | planned | Tree Balancer | `tree/balance` | step | `tree`, `avl` | Insert values. Watch AVL / red-black self-balance. |
| 11 | planned | Recursion Unwinder | `recursion/unwind` | step | `recursion`, `callstack` | Trace factorial, fibonacci, or a custom function. See the call stack build + unwind. |

*Note: #11 Recursion Unwinder overflows target by 1 — may replace or combine with one of the 10 above.*

---

## 4. Machine Learning (lilac domain)

**Tagline:** Fit a line, cluster points, drop a decision boundary. See models learn.

| # | Status | Title | Slug | Pattern | Tags | Tagline / What it teaches |
|---|---|---|---|---|---|---|
| 1 | planned · featured | Gradient Descent | `ml/gradient-descent` | step | `optimization`, `gradient` | Click anywhere on the loss surface. Adjust learning rate. Watch it roll. |
| 2 | planned | K-Means Clustering | `ml/k-means` | step | `clustering`, `unsupervised` | Paint points, set K, step through the algorithm. See centroids settle. |
| 3 | planned | Linear Regression | `ml/linear-regression` | compute | `regression`, `supervised` | Drag points. Best-fit line updates with OLS. See residuals shrink. |
| 4 | planned | Logistic Boundary | `ml/logistic` | compute | `classification`, `logistic` | Paint two classes. Logistic regression finds the boundary. |
| 5 | planned | PCA Projection | `ml/pca` | compute | `pca`, `dimensionality` | Rotate a 2D cloud. Watch PC1 and PC2 axes align with variance. |
| 6 | planned | Decision Tree Split | `ml/decision-tree` | step | `tree`, `split` | Edit a dataset. Tree picks a split. See Gini / entropy decrease. |

---

## 5. Deep Learning (lilac domain)

**Tagline:** Paint data, train small nets, shape activations, watch attention. Deep learning made tactile.

| # | Status | Title | Slug | Pattern | Tags | Tagline / What it teaches |
|---|---|---|---|---|---|---|
| 1 | planned · featured | Paint & Train | `dl/paint-train` | step | `classification`, `training` | Draw a 2D dataset. Tune the network. Watch loss drop live. |
| 2 | planned | Activation Shaper | `dl/activation` | compute | `activation`, `function` | ReLU, sigmoid, tanh, GELU. See the shape, not the formula. Compose them. |
| 3 | planned | Convolution Kernel | `dl/convolution` | compute | `conv`, `vision` | Edit a 3x3 kernel. See edges, blur, emboss emerge on the image. |
| 4 | planned | Attention Heatmap | `dl/attention` | compute | `attention`, `transformer` | Type a sentence. See which words attend to which. Pick a head, a layer. |

---

## 6. Currently Built — Detailed Inspection

### 6.1 `content/matrix/multiply.playground.tsx`

- **Domain:** Mathematics (sky)
- **Pattern:** compute
- **Featured:** yes
- **State:** 2x2 matrices A and B (free numeric input, decimals + negatives allowed)
- **Compute:** `C = A x B` with cell-level trace for hover
- **Features:**
  - Editable cells with Arrow keys (±1), Shift+Arrow (±0.1), Enter/Tab navigation
  - Clear + random-fill action bars per matrix
  - Interactive hover tracer: highlights row of A and column of B, shows dot-product equation
  - Value flash animation on recompute
- **Drawers:** Explain · Try in code (Python / NumPy) · Check yourself (2 questions)

### 6.2 `content/sorting/bubble-step.playground.tsx`

- **Domain:** Algorithms (peach)
- **Pattern:** step
- **Featured:** no
- **State:** array of 9 numbers (5, 2, 8, 1, 9, 3, 7, 4, 6)
- **Step loop:** compare `array[j]` with `array[j+1]`, swap if needed, increment j, next pass when row done
- **Features:**
  - Speed control: slow (400ms) / normal (150ms) / fast (40ms)
  - Play / pause / reset controls
  - Live stat pills: compares N, swaps N
  - Color-coded bars: peach (comparing), sage (sorted), default (unsorted)
  - Legend explaining colors
- **Drawers:** Explain (how bubble sort works)

### 6.3 `content/geometry/linear-transform.playground.tsx`

- **Domain:** Mathematics (sky)
- **Pattern:** compute
- **Featured:** no
- **State:** `iHat: [1, 0]`, `jHat: [0, 1]` — draggable basis vectors
- **Compute:** full transformation matrix + determinant
- **Features:**
  - Draggable i-hat and j-hat on 320x320 coordinate plane (mouse + touch + keyboard)
  - Live transformation matrix display (MatrixDisplay component)
  - Determinant panel with sign-colored value (sage if positive, peach if negative, neutral if 0)
  - Parallelogram visualization showing area = |det|
  - Sample point v = (1, 1) demo with arrow from origin, showing v -> v' transformation
  - Labels on basis vector heads (i-hat peach italic, j-hat sky italic)
- **Drawers:** Explain (about basis vectors and linear transforms)

---

## 7. Roadmap Alignment (from PROJECT-PROPOSAL v2.0 §9)

### Phase 1 — Foundation (Months 1-2) — **current**
- Repository setup ✅
- `@numlab/playground` package ✅
- Build 5 reference playgrounds across domains:
  - matrix multiply ✅
  - sort race ❌ (only bubble step shipped, not full race)
  - paint-and-train ❌
  - A* pathfind ❌
  - gradient descent ❌

### Phase 2 — Library Buildout (Months 3-4)
- Expand to 20 playgrounds
- Onboard 3-5 external contributors
- Browse page ✅
- Home page with hero demos ✅
- URL state serialization ✅

### Phase 3 — Public Beta (Month 5)
- Soft launch
- Reach 25 playgrounds

### Phase 4 — v2.0 Launch (Month 6)
- Hit 30-playground target
- Embed mode
- Dark mode

---

## 8. Next Priorities (suggested order)

Given only 3/30 are done, here is a pragmatic order to reach the Phase 1 target of 5:

1. **Sort Race** (`sorting/sort-race`) — extend existing `SortBars` viz, add 4 columns racing the same data
2. **Gradient Descent** (`ml/gradient-descent`) — new viz primitive needed (loss surface contour + moving ball)
3. **Paint & Train** (`dl/paint-train`) — reuse existing `Neural` viz, add painting canvas for input data

After Phase 1:

4. **Dot Product** (`math/dot-product`) — simple, good for Math breadth
5. **Determinant as Area** (`math/determinant`) — extends existing Plane viz
6. **BFS vs DFS** (`graph/bfs-dfs`) — new viz: reuse `Graph` primitive

---

## 9. How to Add a New Playground

See `SYSTEM-DESIGN-v2.md §4` for the full authoring model. TL;DR:

1. Create `content/<domain>/<slug>.playground.tsx` using `definePlayground()`
2. Define `stateSchema` with Zod, `initialState`, `compute` or `step`, and `render` function
3. Add the default export to `lib/registry.ts` `PLAYGROUNDS` map keyed by slug
4. `npm run validate` to check slug match, schema validity, 8ms compute budget
5. `npm run dev` — playground live at `/play/<domain>/<slug>`

**Contracts every playground must satisfy:**
- `compute` is pure (no side effects, no async, no random unless seeded)
- `compute` returns in <8ms for reasonable input sizes
- State is JSON-serializable (required for shareable URLs)

---

*Last audit against `content/` tree: 2026-04-23 · 3/30 built · on track for Phase 1 reference set*
