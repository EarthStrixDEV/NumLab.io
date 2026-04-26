# NumLab.io — System Design (v2.0, Playground-First)

**Version:** 2.0
**Last Updated:** April 2026
**Status:** Revised Draft
**Supersedes:** SYSTEM-DESIGN.md v1.0
**Audience:** Engineers, technical contributors

---

## 0. What Changed from v1.0

NumLab.io has pivoted from a **lesson-based** platform (MDX lessons arranged on a Duolingo-style learning path) to a **playground-first** platform. The core unit of content is no longer "a lesson you complete" — it is **an interactive sandbox you open, manipulate, and close whenever you want**.

| Dimension              | v1.0 (Lesson-based)                          | v2.0 (Playground-first)                       |
|------------------------|----------------------------------------------|-----------------------------------------------|
| Core content unit      | MDX lesson                                   | Playground (self-contained interactive)       |
| Progression model      | Duolingo-style path with prerequisites       | None. No locks, no streaks, no ordering       |
| Primary interaction    | Read text → see viz → try code → take quiz   | Manipulate inputs → see result instantly      |
| Text role              | Primary (walls of explanation)               | Secondary (collapsed by default, on-demand)   |
| Code playground        | Core pillar of every lesson                  | Optional companion to a playground            |
| Quiz                   | Core pillar of every lesson                  | Optional "check your intuition" widget        |
| Navigation             | Path view + domain browse                    | Topic browse + semantic search                |
| Success metric         | Lessons completed                            | Playgrounds explored, interactions per visit  |
| Content file format    | `.mdx`                                       | `.playground.ts` (config + schema)            |
| Ordering source        | `_meta.json` per section                     | Removed entirely                              |

The rest of this document describes v2.0 from scratch. References to "lessons" from v1.0 are retained only where explicitly contrasted.

---

## 1. Overview

NumLab.io v2.0 is a web-first, static-generated library of **interactive playgrounds** for computer science and mathematics. Each playground is a single self-contained page where a learner can manipulate inputs (numbers in a matrix, points on a plane, nodes in a graph, data painted on a canvas) and watch the mathematical or algorithmic result update in real time.

There is no sequence. There is no "you must complete X before Y." A learner arrives with a question — *"how does matrix multiplication work?"* — opens the matrix-multiply playground, plays with it until the concept clicks, and leaves. That is the entire user flow.

Design priorities in order:

1. **Manipulation latency under 16ms** — every input change must produce a visible result in the next animation frame
2. **Zero-text first-glance** — a learner should understand what the playground *is for* without reading a word
3. **Content authoring ergonomics** — playground authors write a small TypeScript config + a pure compute function, not walls of prose
4. **Fast first load** — static HTML + hydrated islands, same as v1.0
5. **Cost efficiency** — static-first, no backend in v1 of the playground system

---

## 2. The Playground as a Unit

### 2.1 Definition

A **playground** is a single page consisting of three zones:

```
┌─────────────────────────────────────────────────────┐
│  HEADER                                             │
│  title · one-line description · ▸ "why this?"       │
├──────────────────────┬──────────────────────────────┤
│                      │                              │
│  INPUT ZONE          │  OUTPUT ZONE                 │
│  editable controls   │  live visual result          │
│  (matrix cells,      │  (transformed plane,         │
│   sliders, paint     │   computed matrix,           │
│   canvas, etc.)      │   animation, etc.)           │
│                      │                              │
├──────────────────────┴──────────────────────────────┤
│  OPTIONAL DRAWERS (collapsed by default)            │
│  ▸ Explain      ▸ Try in code     ▸ Check yourself  │
└─────────────────────────────────────────────────────┘
```

The constraint: **the input zone and output zone must be visible together without scrolling on a 1280×720 viewport**. If a playground cannot fit this constraint, it is too ambitious and should be split.

### 2.2 What Lives in Each Drawer

- **▸ Explain** — collapsed prose (2-3 paragraphs max), renders when the learner wants context. No prerequisites walls. Just "here's what you're looking at."
- **▸ Try in code** — optional Sandpack or Pyodide cell that reproduces the same computation in real code. Present only for playgrounds where code makes sense.
- **▸ Check yourself** — optional 1-3 question inline quiz. Not scored, not tracked, not gated. Just a self-check.

All three drawers are **opt-in**. A playground with only the input/output zones and no drawers is valid.

### 2.3 Non-goals for a Playground

- Multi-step narratives (belong on a blog, not here)
- Assessment or grading
- Time estimates ("this takes 12 minutes") — irrelevant when there is no completion
- Prerequisites — either the playground is self-evident or the Explain drawer covers it

---

## 3. Architecture

### 3.1 High-Level Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                     Browser (Client)                         │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Next.js App (Static + Hydrated Islands)               │  │
│  │                                                        │  │
│  │   ┌──────────────┐   ┌────────────────────────────┐    │  │
│  │   │  Index /     │   │  Playground Page           │    │  │
│  │   │  Browse /    │   │  /play/[...slug]           │    │  │
│  │   │  Search      │   │                            │    │  │
│  │   └──────────────┘   │   ┌─────────────────────┐  │    │  │
│  │                      │   │  PlaygroundShell    │  │    │  │
│  │                      │   │  (layout + drawers) │  │    │  │
│  │                      │   └──────────┬──────────┘  │    │  │
│  │                      │              │             │    │  │
│  │                      │   ┌──────────▼──────────┐  │    │  │
│  │                      │   │  InputController    │  │    │  │
│  │                      │   │  (controlled inputs)│  │    │  │
│  │                      │   └──────────┬──────────┘  │    │  │
│  │                      │              │ state       │    │  │
│  │                      │   ┌──────────▼──────────┐  │    │  │
│  │                      │   │  ComputeFn (pure)   │  │    │  │
│  │                      │   └──────────┬──────────┘  │    │  │
│  │                      │              │ result      │    │  │
│  │                      │   ┌──────────▼──────────┐  │    │  │
│  │                      │   │  @numlab/viz        │  │    │  │
│  │                      │   │  (SVG/Canvas render)│  │    │  │
│  │                      │   └─────────────────────┘  │    │  │
│  │                      └────────────────────────────┘    │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                               │
                  ┌────────────▼────────────┐
                  │  Vercel Edge (Static)   │
                  │  pre-rendered pages     │
                  └─────────────────────────┘
```

The central abstraction is the **Input → Compute → Viz** pipeline. Every playground instantiates this trio. The middle — `ComputeFn` — is a pure function. This is what lets us keep latency tight and authoring simple.

### 3.2 Tech Stack

Mostly unchanged from v1.0, with a few removals:

| Layer              | Choice                      | Notes                                             |
|--------------------|-----------------------------|---------------------------------------------------|
| Framework          | Next.js 15 (App Router)     | Same as v1.0                                      |
| UI library         | React 19                    | Same                                              |
| Styling            | Tailwind + design tokens    | Same                                              |
| Animation          | Framer Motion + SVG         | Same                                              |
| Code execution     | Sandpack (JS), Pyodide (Py) | Now optional per playground, not mandatory       |
| Content format     | TypeScript + Zod            | **Replaces MDX + Contentlayer**                  |
| Hosting            | Vercel                      | Same                                              |
| ~~Contentlayer~~   | ❌ removed                   | No longer needed (no MDX frontmatter validation)  |
| ~~`_meta.json`~~   | ❌ removed                   | No ordering                                       |

### 3.3 Why Drop MDX

MDX was optimized for "prose with embedded components." v2.0 is the inverse — components with optional prose. Keeping MDX would be paying complexity cost (remark/rehype pipeline, frontmatter schemas, build-time compilation) for a feature we no longer use as the primary format.

Instead, each playground is a TypeScript module. Prose content for the Explain drawer is a string (or small JSX block) inside that module. This reduces the pipeline, makes playgrounds hot-reloadable during development, and lets authors write types alongside their compute function.

---

## 4. Playground Authoring Model

### 4.1 File Anatomy

```
content/
├── matrix/
│   ├── multiply.playground.ts
│   ├── transform.playground.ts
│   └── determinant.playground.ts
├── sorting/
│   ├── quicksort-race.playground.ts
│   └── bubble-step.playground.ts
├── neural/
│   ├── paint-and-train.playground.ts
│   └── activation-shaper.playground.ts
└── graph/
    └── bfs-dfs.playground.ts
```

Flat by topic. No section ordering files. No prerequisites. The folder structure is for human navigation only.

### 4.2 Playground Definition

```typescript
// content/matrix/multiply.playground.ts

import { definePlayground, z } from '@numlab/playground';
import { MatrixEditor, MatrixDisplay } from '@numlab/viz/matrix';

export default definePlayground({
  slug: 'matrix/multiply',
  title: 'Matrix Multiplication',
  tagline: 'Edit A and B. Watch A×B compute, cell by cell.',
  tags: ['linear-algebra', 'matrix', 'multiplication'],

  // Initial state — this is what users see on load
  initialState: {
    A: [[1, 2], [3, 4]],
    B: [[5, 6], [7, 8]],
  },

  // State schema — used for URL serialization + validation
  stateSchema: z.object({
    A: z.array(z.array(z.number())),
    B: z.array(z.array(z.number())),
  }),

  // Pure compute function — must be synchronous, must be fast
  compute: (state) => {
    const { A, B } = state;
    const C = multiply(A, B);
    const trace = buildCellTrace(A, B); // for hover highlights
    return { C, trace };
  },

  // Render function — composes viz primitives
  render: ({ state, result, setState, hovered, setHovered }) => (
    <div className="pg-grid">
      <MatrixEditor
        label="A"
        value={state.A}
        onChange={(A) => setState({ ...state, A })}
        highlightRow={hovered?.row}
      />
      <MatrixEditor
        label="B"
        value={state.B}
        onChange={(B) => setState({ ...state, B })}
        highlightCol={hovered?.col}
      />
      <MatrixDisplay
        label="A × B"
        value={result.C}
        trace={result.trace}
        onHoverCell={setHovered}
      />
    </div>
  ),

  // Optional drawers
  explain: `Multiplying an m×n matrix by an n×p matrix produces an m×p
matrix. Each cell C[i][j] is the dot product of row i of A and column
j of B. Hover any output cell to see which row and column combined
to produce it.`,

  codeCompanion: {
    language: 'python',
    source: `
import numpy as np
A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])
C = A @ B
print(C)
    `.trim(),
  },

  checkYourself: [
    {
      prompt: 'If A is 3×2 and B is 2×4, what shape is A×B?',
      options: ['3×4', '2×2', '4×3', 'undefined'],
      correct: 0,
    },
  ],
});
```

### 4.3 The Contract

Three rules every playground must satisfy:

1. **`compute` is pure.** No side effects, no async, no random (unless seeded and declared). Given the same state, it returns the same result. This is what makes URL-sharing work and what guarantees rendering determinism.

2. **`compute` returns in under 8ms** for reasonable input sizes. If a computation is heavier (e.g., training a neural net), it belongs in a separate `stepFn` that runs on `requestAnimationFrame` or in a Web Worker — not in `compute`.

3. **State is JSON-serializable.** This is what enables shareable URLs (see §6.3).

### 4.4 Build-Time Validation

A lightweight build step walks `content/**/*.playground.ts`, imports each, and validates:

- `slug` matches file path
- `stateSchema.parse(initialState)` succeeds
- `compute(initialState)` completes without throwing
- No duplicate slugs across the content tree

Invalid playgrounds fail the build. This replaces the Contentlayer Zod validation from v1.0.

---

## 5. Rendering Strategy

### 5.1 Static Generation First

Same as v1.0. Every playground page is pre-rendered at build time. The pre-rendered HTML shows the initial state of the viz, so even if JavaScript is slow to load, the learner sees something meaningful.

Hydration attaches the React event handlers and activates the compute pipeline. From that moment on, every input change re-runs `compute` and re-renders the viz.

### 5.2 Islands of Interactivity

Each playground page has exactly **one** interactive island (the playground itself) plus **three optional ones** (the drawers). This is simpler than v1.0 where a lesson could have 5-10 separately-hydrated islands. Simpler hydration = faster time to interactive.

### 5.3 Why No SSR

We never need per-request rendering. Every input permutation is computed in the browser. There is no user state on the server. Vercel's edge serves static files.

---

## 6. State, URLs, and Sharing

### 6.1 State Lives in React

Playground state is held in a single `useState`. `compute` is called on every render as a derived value (memoized with `useMemo` on state). No global store, no Redux.

### 6.2 No Server Persistence

v2.0 does not persist user state to any backend. This is deliberate:

- No accounts needed
- No GDPR surface area
- No infrastructure cost
- If a user wants to save or share, they copy the URL

### 6.3 URL-Serializable State

Every playground's state can be encoded as a URL search parameter. When state changes, we debounce (300ms) and push a new `?s=<base64-json>` to the history.

This means: **any playground configuration is a shareable link**. A teacher can share `?s=...` with a specific matrix pre-filled. A Twitter post can link directly to a trained network. This replaces the role of "course progress" — sharing is the social artifact, not completion.

### 6.4 What About Local Storage?

One small exception: **recently visited playgrounds** are stored in local storage so the home page can show "continue where you left off" without a login. This is the *only* local-storage-backed feature. No quiz scores, no completion status, no streaks — those concepts don't exist in v2.0.

---

## 7. Navigation and Discovery

### 7.1 The Three Entry Points

There are exactly three ways a learner finds a playground:

1. **Home page** — hero demos (same as current `home-visual.html`), plus "recently visited" row
2. **Browse** — flat grid of all playgrounds, grouped by topic tag, filterable by tag
3. **Search** — fuzzy search by title, tagline, and tags (client-side, using a pre-built index)

That is the entire navigation surface. No learning path view, no "next lesson" CTA, no prerequisites graph.

### 7.2 Browse Page Structure

```
/browse
├── filter bar: [matrix] [sorting] [neural] [graph] [all]
└── grid of playground cards
    └── each card: thumbnail (auto-generated), title, tagline
```

Cards are sortable by: alphabetical (default), most recently added, most visited (from anonymous analytics).

### 7.3 Related Playgrounds (Soft Suggestion)

At the bottom of each playground, a small "related" strip surfaces 3-5 other playgrounds that share tags. This is a **suggestion**, not a path. No ordering is implied. No lock icons.

---

## 8. Visualization Layer

### 8.1 `@numlab/viz` Package

The viz primitives package stays largely the same as v1.0, with these additions for v2.0:

**New primitives needed:**
- `<MatrixEditor />` — grid of editable numeric cells (replaces static display from v1)
- `<MatrixDisplay />` — grid of computed numeric cells with hover highlights
- `<NumericInput />` — monospace single-cell numeric editor with keyboard up/down stepping
- `<SliderPill />` — compact slider with label and live value (borrowed from `neural-visual.html`)
- `<PaintCanvas />` — 2D drawable canvas returning point samples (borrowed from NN playground)
- `<HoverTracer />` — SVG overlay that draws lines between hovered source/target cells

All existing primitives (`<SortingBars />`, `<Plane />`, `<NeuralNetwork />`, `<GraphCanvas />`) remain.

### 8.2 Input → Compute → Viz Timing

```
User edits a matrix cell
       │
       ▼
  onChange fires
       │
       ▼
  setState(newState)          ── React state update
       │
       ▼
  React re-renders
       │
       ▼
  useMemo detects state change
       │
       ▼
  compute(state) runs          ── must be <8ms
       │
       ▼
  render(state, result) runs
       │
       ▼
  Viz primitives diff & update DOM
       │
       ▼
  Browser paints next frame    ── target: <16ms total
```

The 16ms budget is non-negotiable. Any playground that cannot meet it either needs to split its compute into incremental steps or move work to a Web Worker.

### 8.3 Long-Running Computations

Some playgrounds (neural network training, graph traversal animations) are inherently multi-step. For these, the pattern is:

```typescript
definePlayground({
  // ...
  initialState: { ... },

  // Instead of compute, provide step.
  step: (state) => nextState,  // called on rAF when "playing"

  // UI controls for play/pause/reset
  controls: { play: true, pause: true, reset: true, speed: true },
});
```

The `step` function runs on a loop when the user presses Play. Each tick produces a new state, which re-renders. This lets us keep the same pure-function discipline while supporting animation.

---

## 9. Performance Budgets

Tighter than v1.0 because there is less content to amortize over:

| Metric                          | Target     | Max        |
|---------------------------------|------------|------------|
| Time to First Byte              | 150ms      | 400ms      |
| First Contentful Paint          | 0.8s       | 1.5s       |
| Time to Interactive             | 1.5s       | 2.5s       |
| Input change → next paint       | **16ms**   | **33ms**   |
| Per-playground JS (gzipped)     | 20 KB      | 40 KB      |
| Pyodide (lazy, code drawer)     | 6 MB       | 8 MB       |

The new metric — **input change latency** — is the one that matters most. It is what makes a playground feel like a toy versus feel like a form.

---

## 10. Accessibility

### 10.1 Inputs

Every editable cell, slider, and control is a real `<input>` with a label. Keyboard up/down adjusts numeric inputs by 1 (or 0.1 if decimals). Tab order follows reading order.

### 10.2 Viz

Every playground exposes a **"Read state"** button that opens a screen-reader panel describing the current input and result in plain text. For matrix multiply, that's:

> "Matrix A is 2 by 2 with values 1, 2, 3, 4. Matrix B is 2 by 2 with values 5, 6, 7, 8. The product A times B equals 19, 22, 43, 50."

`prefers-reduced-motion` disables all transitions; state changes are shown as discrete jumps.

### 10.3 No Dark Patterns

Because there are no streaks, no progress bars, and no completion states, v2.0 eliminates an entire class of accessibility and dark-pattern risks. There is nothing to shame a learner for abandoning.

---

## 11. Progress Tracking

**Removed entirely.**

No `progress` object. No `stepsViewed`. No `quizScore`. No `timeSpent`. No `completedAt`.

The only local-storage persistence is `recentlyVisited` (§6.4) — a list of the last 10 playground slugs visited, nothing more.

Analytics (anonymous, privacy-respecting via Vercel Analytics) still count page views and rough interaction counts for the purpose of "popular playgrounds" sorting. That is the extent of tracking.

---

## 12. Migration Plan from v1.0

Since v1.0 is still in planning (no users exist yet), "migration" here means **re-scoping the backlog**, not data migration.

### 12.1 Keep

- `@numlab/ui` design system — unchanged
- `@numlab/viz` primitives — unchanged, augmented with editable variants
- `@numlab/eval` (Sandpack + Pyodide) — unchanged, now optional per playground
- Design tokens (DESIGN-ELEMENTS.md) — unchanged
- Existing prototype HTML files (`home-visual.html`, `neural-visual.html`, `algo-race.html`, etc.) — they are already playgrounds in spirit; they become the reference implementations

### 12.2 Remove

- Contentlayer and MDX pipeline
- `_meta.json` ordering files
- Learning path view and related React routes
- Streak, completion, and progress tracking
- Quiz as a core pillar (retained only as optional drawer)
- Prerequisites concept entirely

### 12.3 New Work

- `@numlab/playground` package (the `definePlayground()` factory + validation)
- Editable viz primitives (`MatrixEditor`, `NumericInput`, etc.)
- Playground build-time validation script
- Home/Browse/Search redesign around playground cards
- URL state serialization
- Thumbnail auto-generation for playground cards (SSR render of initial state → PNG)

### 12.4 Content Re-scoping

v1.0 planned 53 lessons across 4 domains. v2.0 re-scopes to **~30 playgrounds** across the same 4 domains. Fewer, tighter, each one a clear concept-in-a-box.

| Domain           | v1.0 lessons | v2.0 playgrounds | Examples                                      |
|------------------|--------------|------------------|-----------------------------------------------|
| Algorithms       | 20           | 10               | Sort race, BFS/DFS, quicksort step, A*        |
| Mathematics      | 15           | 10               | Matrix multiply, transform, determinant, dot  |
| Machine Learning | 10           | 6                | Gradient descent, k-means, regression line    |
| Deep Learning    | 8            | 4                | Paint-and-train, activation shaper, attention |
| **Total**        | **53**       | **30**           |                                               |

---

## 13. Open Questions

These are decisions Min-Ju flagged for discussion before v2.0 spec is locked:

1. **Embedding** — should playgrounds be iframe-embeddable for blog posts? (Was "could have" in v1.0; possibly promote to "should have" for v2.0 because URL-state makes embeds far more valuable.)
2. **Thumbnail generation** — auto-generate from initial state, or let authors upload static PNGs? Auto is more work but always accurate.
3. **Playground chaining** — should we allow a playground to link to another with state pre-filled? (e.g., "take your trained network to the attention playground"). Powerful but slippery slope back toward a learning path.
4. **Fork button** — should every playground have a "fork this state" button that copies the URL and lets the user mutate from there? Likely yes; cheap to implement.
5. **Mobile** — current playgrounds assume 1280px+ viewport. Is mobile acceptable as "view only, no edit"?

---

## 14. Summary

v2.0 is a simplification, not an expansion. We remove the learning path, the completion tracking, the quiz-as-pillar, and the MDX pipeline. What remains is the thing NumLab was actually good at in the v1.0 prototypes: **beautiful, fast, interactive toys that teach by being touched.**

The product reduces to one sentence:

> *A library of interactive playgrounds for CS and math. No lessons. No progress. Just toys that explain themselves.*
