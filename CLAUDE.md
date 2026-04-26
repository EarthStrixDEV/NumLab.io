# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Status

NumLab.io is currently **pre-implementation** (documentation and design phase). The repo contains:
- `Docs/` — architecture, design system, and style guide
- `Templates/` — 6 reference HTML implementations (vanilla HTML/CSS/JS)

No Next.js app exists yet. When implementation begins, read `Docs/SYSTEM-DESIGN-v2.md` for the planned directory structure and `Docs/STYLE-GUIDE.md` as the canonical source of truth for all UI decisions.

---

## What This Project Is

NumLab.io v2.0 is a **playground-first** interactive learning platform for CS and mathematics. The core unit is a self-contained sandbox — learners manipulate inputs and watch mathematical/algorithmic results update in real time. There is no progression, no accounts, no completion tracking.

Target: 30 playgrounds across 4 domains (Math, Algorithms, ML, Deep Learning), hosted statically on Vercel.

---

## Planned Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, static generation) |
| UI | React 19 |
| Styling | Tailwind CSS + CSS custom properties (design tokens) |
| Animation | Framer Motion + SVG/Canvas |
| Content format | `.playground.ts` files (TypeScript + Zod) — **not MDX** |
| Code execution (optional) | Sandpack (JS), Pyodide (Python via WASM) |
| Hosting | Vercel (edge, static) |

No backend database. No auth. All state lives in URL (`?s=<base64-json>`) and `localStorage` (recently visited only).

---

## Core Architecture: Input → Compute → Viz

Every playground instantiates exactly this pipeline:

```
User edits input
    ↓ setState(newState)
useMemo detects change
    ↓ compute(state)        ← pure function, must be <8ms, synchronous
    ↓ result
@numlab/viz renders         ← SVG/Canvas update
    ↓ Browser paints        ← target: <16ms total from input
```

**Two computation patterns:**
- **Compute-pattern** — pure function runs on every state change (`playground-matrix-v2.html`)
- **Step-pattern** — incremental updates on `requestAnimationFrame` loop for heavy computations like neural net training (`playground-neural-v2.html`)

If `compute` cannot complete in <8ms, it **must** become `stepFn` running on rAF or in a Web Worker.

---

## Playground Authoring Model

Each playground is a `.playground.ts` file using `definePlayground()`:

```typescript
// content/matrix/multiply.playground.ts
import { definePlayground, z } from '@numlab/playground';

export default definePlayground({
  slug: 'matrix/multiply',       // must match file path
  title: 'Matrix Multiplication',
  tagline: 'Edit A and B. Watch A×B compute, cell by cell.',
  tags: ['linear-algebra', 'matrix'],

  initialState: { A: [[1,2],[3,4]], B: [[5,6],[7,8]] },

  stateSchema: z.object({        // validates URL deserialization
    A: z.array(z.array(z.number())),
    B: z.array(z.array(z.number())),
  }),

  compute: (state) => { ... },   // PURE. No side effects. No async. No random.

  render: ({ state, result, setState }) => ( ... ),

  // Optional drawers:
  explain: `2-3 paragraph max...`,
  codeCompanion: { language: 'python', source: `...` },
  checkYourself: [{ prompt: '...', options: [...], correct: 0 }],
});
```

**The three contracts every playground must satisfy:**
1. `compute` is pure — same state → same result, always
2. `compute` returns in <8ms for any reasonable input
3. State is JSON-serializable (required for URL sharing)

**Build-time validation** (walk `content/**/*.playground.ts`):
- `slug` matches file path
- `stateSchema.parse(initialState)` succeeds
- `compute(initialState)` completes without throwing
- No duplicate slugs

---

## Non-Negotiables (Fatal if Broken)

These are from `Docs/STYLE-GUIDE.md §1`. Breaking any means the artifact is wrong.

1. **Fonts:** Inter for UI text; JetBrains Mono for numbers, code, tags, eyebrows. No other fonts ever. Include `font-feature-settings: "cv11", "ss01"` on `body`.
2. **Design tokens:** Use the exact `:root` block from `STYLE-GUIDE.md §2`. Never invent new color values.
3. **Page background:** `var(--bg)` which is `#fafaf7` (warm off-white). Never `#ffffff` for page background.
4. **No pure black:** Use `var(--text)` which is `#1c1c1a`.
5. **No emoji in UI** — hard banned in rendered output.
6. **No gamification language** — "streak", "level up", "achievement", "unlock", "XP", "badge", "you did it!" are all banned.
7. **No progression UI** — no progress bars, completion checkmarks, locks, or prerequisite warnings.
8. **No login gates** — playgrounds are 100% anonymous.
9. **Text collapsed by default** — visualization is always primary and visible; Explain drawer is collapsed.
10. **16ms input-to-paint budget** — enforced by keeping `compute` under 8ms.

---

## Common AI Agent Mistakes (Read `STYLE-GUIDE.md §13`)

- Using `system-ui` or `sans-serif` instead of Inter + JetBrains Mono
- Using `#ffffff` for page background instead of `#fafaf7`
- Inventing colors outside the token palette (especially gradients between accents)
- Writing enthusiastic copy ("Let's get started!") — tone is calm and precise
- Debouncing visual updates — update on every `input` event, no debounce for display
- Adding sidebars, progress tracking, or "next playground" CTAs
- Using Tailwind color utilities in plain CSS context
- Spacing with non-4px-base values (13px, 27px are wrong; use 8, 12, 16, 24, etc.)
- Border-radius values outside the scale: 6, 8, 10, 12, 14, 16, 20, 24, 999px only

---

## Reference Implementations

When building anything, compare against the closest template in `Templates/`:

| Template | Use for |
|---|---|
| `home-v2.html` | Marketing/home pages |
| `browse-v2.html` | Browse/grid/search pages |
| `playground-matrix-v2.html` | Compute-pattern playgrounds |
| `playground-neural-v2.html` | Step-pattern playgrounds |
| `playground-geometry-v2.html` | Drag-interaction playgrounds |
| `not-found-v2.html` | Utility/error pages |

If your output diverges from the reference templates in font, color, or component shape, that's a bug.

---

## Planned Directory Structure

```
app/
├── page.tsx                     # Home
├── browse/page.tsx              # Browse page
└── play/[...slug]/page.tsx      # Playground pages

content/                         # Playground definitions
├── matrix/
│   └── multiply.playground.ts
├── sorting/
└── neural/

components/
├── @numlab/ui/                  # Design system components
└── @numlab/viz/                 # Viz primitives (Matrix, Graph, Neural, Plane)

packages/
├── @numlab/playground           # definePlayground() factory + Zod schema
└── @numlab/viz                  # Visualization primitives
```

---

## Key Documentation

| File | Purpose |
|---|---|
| `Docs/PROJECT-PROPOSAL-v2.md` | Product vision, personas, roadmap |
| `Docs/SYSTEM-DESIGN-v2.md` | Technical architecture, authoring model, rendering strategy |
| `Docs/DESIGN-ELEMENTS-v2.md` | Visual design system, color/type/motion details |
| `Docs/STYLE-GUIDE.md` | **Canonical source of truth** — rules for all implementation decisions |
