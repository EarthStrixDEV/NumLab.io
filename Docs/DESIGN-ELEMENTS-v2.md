# NumLab.io — Design Elements (v2.0)

**Version:** 2.0
**Last Updated:** April 2026
**Status:** Locked for v2.0
**Supersedes:** DESIGN-ELEMENTS.md v1.0
**Audience:** Designers, frontend developers, playground authors

---

## 0. What Changed from v1.0

The visual theme is **unchanged**. Same palette, same typography, same spacing scale, same motion curves, same voice, same everything.

What changed:

| Category                  | v1.0                                          | v2.0                                         |
|---------------------------|-----------------------------------------------|----------------------------------------------|
| Progress pills            | Row of rects for lesson progression           | ❌ Removed                                    |
| Step marker (lock/check)  | Circle badge on learning path                 | ❌ Removed                                    |
| Lesson page layout        | Animation stage + tabs (Explain/Code/Quiz)    | Renamed to playground layout; tabs → drawers |
| —                         | —                                             | ✅ New: Editable cell pattern                 |
| —                         | —                                             | ✅ New: Drawer affordance pattern             |
| —                         | —                                             | ✅ New: Shareable-state chip                  |
| —                         | —                                             | ✅ New: Tag chip row (replaces difficulty pills) |

Everything else — colors, fonts, shadows, radius, motion — is carried over verbatim.

---

## 1. Design Philosophy

NumLab.io's visual language is grounded in one principle: **the interface should get out of the way so the playground can shine**. Learners are here to touch algorithms and mathematics. Every design decision is evaluated against whether it supports or distracts from manipulation.

The aesthetic is still summed up in three words:

**Quiet.** Soft off-white backgrounds. No loud colors. No gradients that fight for attention. The interface whispers; the visualizations speak.

**Warm.** Pastel accents instead of saturated primaries. Inter for UI, JetBrains Mono for technical details. Rounded corners, not sharp edges. The page feels like a well-lit study, not a dashboard.

**Developer-native.** Monospace for numbers, metadata, and commands. Shell-style prompts. Function-call affordances (`explore()`, `run()`). We respect that our users read code for a living.

### 1.1 What This Is Not

Not a gamified learning app. **No confetti, no mascots, no streak notifications, no "keep going!" nudges.** We assume adults. v2.0 doubles down on this: even the visual language of progression (progress bars, step dots, lock icons) is removed from the system.

Not a flat corporate SaaS. We avoid the generic Stripe-Vercel-Linear sameness by leaning into pastel colors and hand-drawn-feeling accents.

Not a dark-mode-first tool. Dark mode is supported, but the canonical aesthetic is light mode. Visualizations look better on light backgrounds.

---

## 2. Color System

*Unchanged from v1.0. Included for completeness.*

### 2.1 Base Palette

```css
/* Neutrals — the canvas */
--bg:             #fafaf7;   /* Off-white page background */
--surface:        #ffffff;   /* Card, modal, elevated surface */
--surface-2:      #f4f4f0;   /* Subtle inset, disabled bg */
--border:         #eaeae4;   /* Default border */
--border-strong:  #dadad3;   /* Hovered or emphasized border */

/* Text hierarchy */
--text:           #1c1c1a;   /* Primary text, headings */
--text-secondary: #6b6b66;   /* Body text, descriptions */
--text-tertiary:  #a0a09a;   /* Labels, placeholders, meta */
```

The neutral palette is slightly warm (off-white with 1% yellow tint rather than pure gray). This makes the page feel like paper rather than a screen, which is easier on the eyes during long sessions.

### 2.2 Accent Palette

The four pastel accents each map to a conceptual role. **Color is semantic — do not use it decoratively.**

```css
/* Sky — Math, input, primary */
--sky:     #7eb6d9;
--sky-bg:  #eaf4fb;

/* Peach — Algorithms, DSA, compare/warn */
--peach:     #e8a888;
--peach-bg:  #faefe7;

/* Sage — Success, completed, sorted, output */
--sage:     #9bb894;
--sage-bg:  #eef4ec;

/* Lilac — ML/DL, hidden layers */
--lilac:     #a99cc4;
--lilac-bg:  #f0edf6;

/* Gold — Featured, highlighted */
--gold:     #e8c268;
--gold-bg:  #faefd8;
```

### 2.3 Semantic Mapping

*Updated for v2.0: "completed" is dropped as a meaning for sage, since there is no completion concept. Sage now exclusively means "output / correct / stable state."*

| Role                        | Primary | Background   | Use When                                    |
|-----------------------------|---------|--------------|---------------------------------------------|
| Math domain                 | sky     | sky-bg       | Math playgrounds, input vectors, primary UI |
| Algorithms / DSA domain     | peach   | peach-bg     | Algo playgrounds, pivot markers, warnings   |
| ML / DL domain              | lilac   | lilac-bg     | ML/DL playgrounds, hidden layers            |
| Output / stable / correct   | sage    | sage-bg      | Computed results, correct quiz answers      |
| Featured / highlighted      | gold    | gold-bg      | Hero picks, featured card, CTAs             |

### 2.4 Color Rules

- **Never use pure black.** `#1c1c1a` reads as black but isn't clinical.
- **Never use pure white for text backgrounds.** `#fafaf7` is the canvas. `#ffffff` is reserved for elevated surfaces.
- **Accent colors are never used for large areas.** They are used for small shapes (dots, bars, badges, small icons). Large areas use their `-bg` variant.
- **No gradient mixing of accents.** A single accent can gradient to transparent or to surface, but two accents should not blend into each other.

### 2.5 Dark Mode (Phase 2)

Dark mode inverts the neutrals while keeping accents similar. Accent backgrounds are more saturated in dark mode to remain visible. Full dark palette to be defined before dark mode launch.

---

## 3. Typography

*Unchanged from v1.0.*

### 3.1 Typeface Choices

**Inter** is the UI typeface. Used for headings, body text, buttons, labels. Variable font, 4 weights loaded (400, 500, 600, 700). OpenType features enabled: `cv11` (straight single-story "a"), `ss01` (six-o clock 4).

**JetBrains Mono** is the technical typeface. Used for numbers, code, metadata, file paths, playground names, prompts. 3 weights loaded (400, 500, 600).

Both are open source, hosted via `fonts.bunny.net` or self-hosted to avoid Google Fonts tracking.

### 3.2 Type Scale

```css
/* Display — hero headlines */
--text-display: clamp(44px, 7vw, 76px);
--leading-display: 1.02;
--tracking-display: -0.04em;

/* H1 — page titles */
--text-h1: 40px;
--leading-h1: 1.05;
--tracking-h1: -0.03em;

/* H2 — section titles */
--text-h2: clamp(32px, 4vw, 46px);
--leading-h2: 1.1;
--tracking-h2: -0.03em;

/* H3 — subsection, card titles */
--text-h3: 18px;
--leading-h3: 1.2;
--tracking-h3: -0.015em;

/* Body — primary reading text */
--text-body: 15px;
--leading-body: 1.6;

/* Small — secondary labels */
--text-small: 13px;
--leading-small: 1.5;

/* Micro — badges, metadata */
--text-micro: 11px;
--leading-micro: 1.4;
--tracking-micro: 0.06em;

/* Mono — technical details, editable cells */
--text-mono: 12px;
--leading-mono: 1.75;

/* Mono Large — for matrix cells, prominent numeric editors (v2.0 new) */
--text-mono-lg: 16px;
--leading-mono-lg: 1.4;
```

### 3.3 Weight Usage

- **Display / H1:** 700
- **H2 / H3:** 600
- **Body:** 400
- **Button / emphasized text:** 500
- **Mono numbers / labels:** 500–600
- **Tabular numbers:** always use `font-variant-numeric: tabular-nums`

### 3.4 When to Use Which

| Content type               | Typeface          | Rationale                        |
|----------------------------|-------------------|----------------------------------|
| Playground explain drawer  | Inter             | Readability for prose            |
| Headings                   | Inter             | Consistency with body            |
| Code blocks                | JetBrains Mono    | Standard for code                |
| Playground titles          | Inter             | (they are names, not code)       |
| Matrix cells / numeric inputs | JetBrains Mono | Tabular alignment                |
| Big-O complexity           | JetBrains Mono    | Mathematical notation            |
| Numbers in UI chrome       | JetBrains Mono    | Tabular alignment                |
| Section eyebrows           | JetBrains Mono    | `// comment` aesthetic           |
| Labels in metadata         | JetBrains Mono    | Terminal-like                    |
| Tag chips                  | JetBrains Mono    | Code-adjacent aesthetic          |
| Button text                | Inter             | UI consistency                   |
| CTA with function call     | JetBrains Mono    | `.play()` method-call style      |

---

## 4. Spacing & Layout

*Unchanged from v1.0.*

### 4.1 Spacing Scale

Built on a 4px base unit.

```css
--space-0:  0;
--space-1:  4px;
--space-2:  8px;
--space-3:  12px;
--space-4:  16px;
--space-5:  20px;
--space-6:  24px;
--space-8:  32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### 4.2 Corner Radius Scale

```css
--radius-sm: 6px;     /* Small buttons, chips, editable cells */
--radius:    10px;    /* Default — cards, inputs, buttons */
--radius-lg: 14px;    /* Large cards, modals, drawers */
--radius-xl: 20px;    /* Feature cards, hero demo frame */
--radius-pill: 999px; /* Navbar, chips, badges */
```

### 4.3 Shadow Scale

```css
--shadow-sm: 0 1px 2px rgba(28, 28, 26, 0.04);
--shadow:    0 1px 3px rgba(28, 28, 26, 0.06),
             0 2px 8px rgba(28, 28, 26, 0.04);
--shadow-md: 0 4px 12px rgba(28, 28, 26, 0.06);
--shadow-lg: 0 12px 32px rgba(28, 28, 26, 0.1);
```

**Usage principle:** elevation suggests interaction affordance. Cards without shadow are not interactive. Cards with `shadow-sm` are hoverable. Cards with `shadow-md` are prominent. Shadows lift on hover (`shadow-sm → shadow-md`).

### 4.4 Container Widths

```css
--container-narrow: 720px;   /* Playground explain drawer content width */
--container:        1000px;  /* Playground stage, content blocks */
--container-wide:   1200px;  /* Landing sections, browse grid */
--container-xl:     1440px;  /* Full browse grid, edge-to-edge */
```

### 4.5 Layout Grid

- Mobile: single column, 16px gutters (playgrounds are view-only on mobile in v2.0)
- Tablet (640px+): 2 columns for browse cards
- Desktop (1024px+): 3–4 columns for browse cards
- Wide desktop (1280px+): 4–5 columns where appropriate

Use CSS Grid for content layouts. Use Flexbox for control strips and inline arrangements.

---

## 5. Motion & Animation

*Unchanged from v1.0.*

### 5.1 Easing Curves

```css
--ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-bounce: cubic-bezier(0.34, 1.4, 0.64, 1);
--ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);
```

### 5.2 Duration Scale

```css
--duration-fast:    120ms;
--duration-base:    200ms;
--duration-slow:    400ms;
--duration-slower:  600ms;
--duration-slowest: 800ms;
```

### 5.3 Motion Principles

**Physical.** Bars don't just change size — they squash and bounce. Neurons fire with a scale pulse. Swaps arc upward slightly. Motion feels like physics, not state interpolation.

**Causal.** One action triggers one reaction. When a user edits a matrix cell, the cell confirms first (subtle pulse), then the result recomputes and animates. Telegraphing helps learners perceive what is happening.

**Responsive.** v2.0 adds a new principle: **input response is never delayed for prettiness**. The 16ms budget from System Design is a design principle, not just engineering. If an animation would push latency past one frame, we shorten or skip it.

**Interruptible.** All animations can be interrupted by a new input. Never queue animations such that a user waits.

---

## 6. Component Library

### 6.1 Buttons

*Unchanged from v1.0.*

Primary — black fill, white text, 10px radius. Secondary — border only, no fill. Ghost — no border, no fill, underline on hover. Icon buttons — 32px circle (small), 44px circle (large for primary actions like Play).

### 6.2 Chips / Pills

*Unchanged from v1.0 with one addition.*

Chips are 24–28px tall, 6px radius, monospace label, tight padding. Accent variants use `-bg` with matching foreground accent color. Used for tags, filters, and small metadata.

**Tag chip (v2.0)** — the tag chip row on playground cards and the browse page uses these. Default state: surface-2 bg, mono text, text-secondary color. Active (in filter): sky-bg with sky text.

### 6.3 Cards

*Mostly unchanged from v1.0. Playground cards specified below in §7.*

Default card — surface bg, 10px radius, `--shadow-sm`, 20-24px padding. Hoverable card lifts to `--shadow-md` and translates up 2px on hover with 200ms ease-out.

### 6.4 Inputs

**Text and numeric input (v2.0 refinement)** — 36px tall, 10px radius, 1px border (`--border`), 12px horizontal padding. Focus: 2px sky ring replacing the border. Numeric inputs use `font-variant-numeric: tabular-nums` and JetBrains Mono.

**Slider (v2.0)** — matches the pattern established in `neural-visual.html`: thin horizontal track (2px, `--border`), 14px circle thumb (surface with 1.5px border-strong), accent color on the filled portion. Compact variant has inline label and live value.

**Editable cell (v2.0 new — see §7.1)** — specific pattern for matrix cells and inline numeric editing.

### 6.5 ~~Progress Pills~~ *(removed in v2.0)*

*v1.0 had progress pills for lesson progression. Removed entirely in v2.0 because progression does not exist.*

### 6.6 ~~Step Markers~~ *(removed in v2.0)*

*v1.0 had circular step badges for the learning path. Removed entirely in v2.0.*

### 6.7 Icons

*Unchanged from v1.0.*

All icons are from Lucide React. Stroke-width: 2. Size: 12px (tiny), 14px (small, default in chips), 16px (default), 18px (large), 22px (extra large for heros).

Never mix icon libraries within a single view. Icons always have `aria-label` or are wrapped in a button with a label.

---

## 7. Playground Patterns (v2.0 New)

This section replaces v1.0's "Lesson Page Layout" section entirely.

### 7.1 Editable Cell

The foundational v2.0 pattern. Used for every numeric input in a visualization — matrix cells, vector components, parameters.

**Spec:**
- 44×36 px default size (adjusts to content)
- JetBrains Mono, `--text-mono-lg` (16px), weight 600
- Default: transparent background, `--text` color, `--border` 1px bottom border only (not boxed)
- Hover: `--surface-2` background, `--border-strong` bottom border
- Focus/editing: `--sky-bg` background, `--sky` 1.5px bottom border, cursor visible
- Changed-but-not-committed: faint `--peach` dot appears in corner
- Domain color tint: matrix cells use `col-i` peach tint, `col-j` sky tint, `output` stays neutral (per the existing `home-visual.html` convention — preserved)

```css
.cell-editable {
  font: 600 16px/1.4 'JetBrains Mono', monospace;
  color: var(--text);
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--border);
  padding: 4px 8px;
  text-align: center;
  min-width: 44px;
  transition: background var(--duration-fast) var(--ease-out),
              border-color var(--duration-fast) var(--ease-out);
  font-variant-numeric: tabular-nums;
}
.cell-editable:hover {
  background: var(--surface-2);
  border-bottom-color: var(--border-strong);
}
.cell-editable:focus {
  outline: none;
  background: var(--sky-bg);
  border-bottom-color: var(--sky);
  border-bottom-width: 1.5px;
}
```

### 7.2 Playground Layout

Replaces v1.0's "Lesson Page Layout" entirely.

```
┌────────────────────────────────────────────────────────────┐
│ Top bar: breadcrumb · tag chips · share button · fork btn  │
├────────────────────────────────────────────────────────────┤
│ Title (Inter 700, 40px)                                    │
│ Tagline (Inter 400, 15px, --text-secondary)                │
├─────────────────────────────────┬──────────────────────────┤
│                                 │                          │
│     Input Zone                  │     Output Zone          │
│     (editable cells, sliders,   │     (live visualization, │
│      paint canvas, pickers)     │      updates on change)  │
│                                 │                          │
│     Stats float top-right       │                          │
│                                 │                          │
├─────────────────────────────────┴──────────────────────────┤
│ Drawer row (all collapsed by default):                     │
│   ▸ Explain         ▸ Try in code       ▸ Check yourself   │
└────────────────────────────────────────────────────────────┘
```

Rules:
- Input and Output must both be above the fold on 1280×720
- The word "stage" is used for the combined Input + Output area
- There is **no control bar, no play/pause/scrub** unless the playground is animated (e.g., training loops), in which case controls sit at the bottom of the Output zone only

### 7.3 Drawer Affordance

Drawers are the collapsed containers for Explain / Try-in-code / Check-yourself. The visual pattern:

**Collapsed state** — horizontal strip, 44px tall, full width of stage, `--surface` background, 10px radius, 1px `--border`, 16px horizontal padding. Contains the chevron `▸` icon (Lucide, 16px, `--text-tertiary`), drawer label (Inter 500, 14px, `--text-secondary`), and optional micro-metadata on the right (e.g., "3 questions", "~120 chars Python").

**Hover** — `--shadow-sm` appears. Chevron rotates to 15deg. Cursor is pointer.

**Expanded state** — chevron rotates to 90deg (`▾`). Drawer expands downward with `--duration-slow` ease-out. Content padding is 20-24px. Close by tapping the strip again.

Only one drawer can be open at a time on narrow viewports. On wide viewports (≥1200px), multiple drawers can be open simultaneously (laid out as a 3-column grid below the stage).

### 7.4 Tag Chip Row

Replaces v1.0's "difficulty pills". Since v2.0 has no difficulty concept, we use topical tags instead.

Chips are 22px tall, mono font, 6px radius. Tag chips on a playground page are read-only (not interactive). Tag chips on the browse page are interactive filters — click to toggle.

```css
.tag-chip {
  font: 500 11px/1 'JetBrains Mono', monospace;
  letter-spacing: 0.02em;
  padding: 5px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--text-secondary);
  border: 1px solid var(--border);
}
.tag-chip.active {
  background: var(--sky-bg);
  color: var(--sky);
  border-color: var(--sky);
}
```

### 7.5 Shareable-State Chip

New in v2.0. A small chip in the top-right of the playground that reflects the current state and offers actions.

When the playground is at initial state → no chip shown.

When the state has been modified → chip appears:

```
┌──────────────────────────┐
│ ● modified   copy link ↗ │
└──────────────────────────┘
```

Dot is `--peach` with 2s pulse animation. "Copy link" button copies the URL with serialized state. Chip is 28px tall, surface bg, subtle `--shadow-sm`.

On click of "copy link" — chip briefly flashes sage, dot stops pulsing, text changes to "link copied" for 1.5s, then reverts.

### 7.6 Stats Float

*Carried over from v1.0 with clearer spec.*

Top-right of the Output zone. A vertical stack of stat pills, each containing:
- Pulsing sage dot (6px, 2s pulse)
- Label in JetBrains Mono 11px, `--text-tertiary`
- Value in JetBrains Mono 14px, `--text`, tabular-nums

Examples: `compares 142`, `epoch 024`, `accuracy 87.3%`, `paths explored 8`.

### 7.7 Play / Pause / Reset Controls (Animated Playgrounds Only)

For playgrounds with a `step` function (training loops, algorithm playback), show a minimal control bar at the bottom of the Output zone.

Primary button is a 44px circle, `--text` fill, white icon (Play triangle or Pause bars). Reset and Speed live to the left and right as 32px secondary circles. Scrubber, if any, fills remaining width.

No timelines with completion percentages — scrubbers are just scrubbers, never progress bars masquerading as scrubbers.

---

## 8. Visualization Components

*Unchanged from v1.0. The primitives library `@numlab/viz` keeps its existing conventions.*

### 8.1 Common Visualization Conventions

**Color semantics in viz** — not decorative:
- Sky: neutral state / pivot / input vector
- Peach: active comparison / warning / i-column
- Sage: output / correct / sorted
- Lilac: hidden state / intermediate layer
- Text black: default state

**Labels lie on, not in** — descriptive labels ("pivot", "compare") float above bars or shapes, not inside them. Inside space is reserved for data values.

**Index annotations** below elements, tertiary text color, monospace.

**Live stats floating top-right** — see §7.6.

### 8.2 Sorting Bars

Bar width: 42–48px on desktop, proportional to available width. Gap: 8px. Height scales proportionally to value. Rounded top corners (`border-radius: 6px 6px 0 0`). Values displayed inside the bar at the bottom.

Transitions: 550ms ease-bounce for swaps. During swap, bars briefly scale and arc upward slightly.

### 8.3 Neural Network

Neurons are 34–40px circles. Input layer: sky border. Hidden: lilac border. Output: sage border. Fire animation: 700ms scale pulse + fill with layer color. Connections: 1px lines, `border` color default, accent color when active. Particle animation travels along connection when firing.

### 8.4 Matrix Plane

320×320px SVG coordinate plane. Grid: 40px per unit, î axis peach, ĵ axis sky. Origin centered. Basis vectors are 2.5px stroke with arrow markers. Transformation animates 700ms with ease-in-out easing.

### 8.5 Matrix Grid (v2.0 refined)

For playgrounds that display a matrix of numbers (as opposed to the coordinate plane), the spec is:

- Cells use the Editable Cell pattern from §7.1
- Bracket delimiters on either side: `[` `]` in Inter 200, 60px, line-height 0.7, `--text-secondary`
- Grid gap: 6px vertical, 12px horizontal
- Column i tinted `--peach`, column j tinted `--sky`, output columns neutral (preserves existing convention from `home-visual.html`)
- On hover of an output cell, corresponding source row/column highlights (see `<HoverTracer />` in System Design §8.1)

### 8.6 Graph

Nodes: 6–8px circles. Color by traversal state (unvisited: faded text, visiting: peach + pulse, visited: sage). Edges: 1.5px stroke, default sage for the graph structure, animated stroke-dasharray for the path being explored.

### 8.7 Code Editor

*Only appears in the optional "Try in code" drawer in v2.0.*

Monaco under the hood, styled to match: 12px font, 1.75 line-height, no minimap, no scrollbar (hidden until hover). Line numbers muted. Syntax colors use the accent palette (keywords = lilac, functions = sky, strings = sage, numbers = peach, comments = tertiary).

---

## 9. Voice & Tone

*Unchanged from v1.0.*

### 9.1 Writing Principles

**Short sentences.** If a sentence exceeds 20 words, split it. Readers are scanning.

**Active voice.** "Quicksort picks a pivot" not "A pivot is picked by quicksort".

**Present tense.** "The algorithm compares two elements" not "The algorithm will compare two elements".

**No needless qualifiers.** Cut "really", "very", "quite", "somewhat". Either the thing is or isn't.

**Concrete examples over abstract descriptions.** "With 8 items, Quicksort does ~24 comparisons" beats "Quicksort's complexity is logarithmic".

### 9.2 Tone Calibration

- **Friendly but not chummy.** "Edit the values to see it update" yes. "Hey there, ready to play with matrices?" no.
- **Confident but not arrogant.** "Quicksort is fast in practice" yes. "Obviously, only idiots use Bubble Sort" no.
- **Playful in margins, serious in core.** Fun copy is welcome in empty states and section eyebrows. Playground explain text stays precise.

### 9.3 UI Copy Examples

| Situation                | Good                          | Bad                                    |
|--------------------------|-------------------------------|----------------------------------------|
| Empty state              | "Edit any cell to begin"      | "Looks like there's nothing here yet!" |
| Error                    | "Code didn't run — see output"| "Oops! Something went wrong 🙈"       |
| Computation complete     | (silent)                      | "Awesome! You did it!"                 |
| Loading                  | "Loading Python runtime…"     | "Please wait while we load…"           |
| Call to action           | "Try it"                      | "Click here to learn more!"            |
| Link copied              | "link copied"                 | "Copied to clipboard! ✅"             |

### 9.4 Developer-Flavored Micro-Copy

*Unchanged. One or two touches per page, not every sentence.*

- Eyebrow labels as shell comments: `// thirty playgrounds`, `// built for touching`
- CTAs as method calls: `Ready to run .play()?`, `explore()`, `fork()`
- Loading states as commands: `numlab open matrix/multiply`
- Terminal aesthetic for system messages

---

## 10. Accessibility Requirements

*Unchanged from v1.0 in most respects; v2.0-specific additions noted.*

### 10.1 Color Contrast

All text meets WCAG AA contrast:
- Body text (15px+): 4.5:1 minimum
- Large text (18px+): 3:1 minimum
- UI components: 3:1 minimum

Our palette meets these for:
- `--text` on `--bg`: ~16:1 ✓
- `--text-secondary` on `--bg`: ~5.8:1 ✓
- `--text-tertiary` on `--bg`: ~3.1:1 — use only for large or decorative text

### 10.2 Focus Indicators

All interactive elements show a 2px focus ring in `--sky` when focused via keyboard. Focus rings are never removed without replacement.

Editable cells (v2.0) show focus as a thickened `--sky` bottom border plus `--sky-bg` fill, which also serves as the focus indicator.

### 10.3 Motion Preferences

When `prefers-reduced-motion: reduce` is set:
- All transition durations become 0ms
- Looping animations (pulse, shimmer, bob) stop
- Playground animations snap between states instead of animating
- Hero demos still update on user interaction but without between-frame motion

### 10.4 Screen Reader Support

- Every interactive element has an accessible name
- Every playground exposes a "Read state" button (see System Design §10.2) that announces current inputs and outputs as plain text
- Live regions announce computation results when input changes (debounced; only the final state after a rapid series of edits is announced)
- Icons are either `aria-hidden` or paired with visible text or have `aria-label`

### 10.5 Keyboard Navigation

All playground functionality is operable via keyboard:
- Tab to traverse inputs in reading order
- Arrow up/down in numeric cells to increment/decrement by 1 (or 0.1 with Shift)
- Space/Enter to activate buttons and toggle drawers
- Escape to close modals and open drawers
- `?` opens the keyboard shortcut overlay (if present)

---

## 11. Design Token Reference

### 11.1 Full CSS Custom Properties

```css
:root {
  /* Neutrals */
  --bg: #fafaf7;
  --surface: #ffffff;
  --surface-2: #f4f4f0;
  --border: #eaeae4;
  --border-strong: #dadad3;
  --text: #1c1c1a;
  --text-secondary: #6b6b66;
  --text-tertiary: #a0a09a;

  /* Accents */
  --sky: #7eb6d9;        --sky-bg: #eaf4fb;
  --peach: #e8a888;      --peach-bg: #faefe7;
  --sage: #9bb894;       --sage-bg: #eef4ec;
  --lilac: #a99cc4;      --lilac-bg: #f0edf6;
  --gold: #e8c268;       --gold-bg: #faefd8;

  /* Radius */
  --radius-sm: 6px;
  --radius: 10px;
  --radius-lg: 14px;
  --radius-xl: 20px;
  --radius-pill: 999px;

  /* Shadow */
  --shadow-sm: 0 1px 2px rgba(28, 28, 26, 0.04);
  --shadow: 0 1px 3px rgba(28, 28, 26, 0.06), 0 2px 8px rgba(28, 28, 26, 0.04);
  --shadow-md: 0 4px 12px rgba(28, 28, 26, 0.06);
  --shadow-lg: 0 12px 32px rgba(28, 28, 26, 0.1);

  /* Motion */
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --duration-slow: 400ms;
  --duration-slower: 600ms;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.4, 0.64, 1);
  --transition: var(--duration-base) var(--ease-in-out);

  /* Fonts */
  --font-sans: 'Inter', -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', Consolas, monospace;
}

[data-theme="dark"] {
  /* Defined in Phase 2 */
}
```

---

## 12. Logo & Brand Mark

*Unchanged from v1.0.*

### 12.1 Brand Mark

The brand mark is a 24×24px rounded-corner square (`border-radius: 6px`) containing a bold monospace "N" letterform. Colors:

- Mark fill: `--text` (warm black)
- Mark letter: `--bg` (off-white)

Alternative inverted version for use on colored backgrounds:
- Mark fill: `--bg`
- Mark letter: `--text`

### 12.2 Wordmark

`NumLab` in Inter 700, followed by `.io` in JetBrains Mono 500 with `--sky` color. No space between words. Tight letter-spacing (-0.02em).

---

## 13. Summary of v2.0 Design Changes

For designers returning from v1.0, here is the entire list of what is different:

**Removed:**
- Progress pills (row of rectangles)
- Step markers (circle badges with lock/check/play icons)
- Learning path layout patterns
- Difficulty pills
- Completion state styling
- "Keep your streak" / gamification copy

**Added:**
- Editable Cell pattern (§7.1)
- Playground Layout (§7.2, replaces Lesson Page Layout)
- Drawer Affordance pattern (§7.3)
- Tag Chip Row (§7.4, replaces difficulty pills)
- Shareable-State Chip (§7.5)
- Matrix Grid spec as distinct from Matrix Plane (§8.5)
- Mono Large type token (for matrix cells)

**Unchanged:**
- Everything else — all colors, all fonts, all spacing, all motion, all voice, all existing viz primitives

The design theme is **exactly the same paper-warm, pastel, developer-native aesthetic** as v1.0. v2.0 just removes the visual vocabulary of progression and adds the visual vocabulary of manipulation.
