# NumLab.io — Style Guide

**Version:** 2.0
**Last Updated:** April 2026
**Status:** Canonical — this document is the source of truth
**Audience:** AI dev agents, frontend engineers, designers, playground authors
**Companion docs:** `PROJECT-PROPOSAL-v2.md` · `SYSTEM-DESIGN-v2.md` · `DESIGN-ELEMENTS-v2.md`

---

## 0. How to Read This Document

This guide is written **for AI dev agents first, humans second**. That means:

- **Rules are imperative** (`MUST`, `MUST NOT`, `SHOULD`, `NEVER`) — not aspirational
- **Every rule is checkable** — an agent can tell whether output follows it
- **Code templates are copy-paste ready** — not pseudo-code
- **Trap cases are called out explicitly** — "AI agents often do X; do not do X"

When building anything for NumLab.io, the workflow is:

1. Read §1 (the Non-Negotiables) — these are fatal if broken
2. Jump to the section for the artifact you're building (page? playground? component?)
3. Before finishing, run through §14 (The Checklist)

If something in another doc conflicts with this one, **this document wins** and the other doc should be updated.

---

## 1. Non-Negotiables (The Ten Commandments)

These rules are **fatal**. Breaking any of them means the artifact is wrong, regardless of how polished it otherwise looks.

1. **MUST use Inter for UI text and JetBrains Mono for technical/numeric content.** No other fonts, ever. No `system-ui`, no Arial, no Roboto, no Space Grotesk, no Geist.

2. **MUST use the exact design tokens from §2.** Copy-paste the `:root` block verbatim. Never invent new color values.

3. **MUST use warm off-white (`#fafaf7`) as the page background.** Never pure white (`#ffffff`). Pure white is reserved for elevated surfaces like cards and modals.

4. **MUST NOT use pure black.** `#1c1c1a` reads as black but has 1% warm tint. Anything darker is wrong.

5. **MUST NOT use emoji anywhere in UI text.** Not in buttons, not in empty states, not in error messages, not in labels. (Exception: emoji in documentation like this file is fine. Rendered UI: never.)

6. **MUST NOT use gamification language.** No "streak", "level up", "achievement", "congratulations", "awesome!", "you did it!", "XP", "badge", "unlock", "keep going", "you're on a roll". These words are banned in rendered copy.

7. **MUST NOT create progression UI.** No progress bars that track "lesson completion". No step markers with locks. No "next lesson" CTAs. No prerequisite warnings. v2.0 has no progression — if you find yourself designing it, stop.

8. **MUST NOT require login for any content.** No "sign up to continue", no "save your progress". Playgrounds are fully accessible anonymously.

9. **MUST keep text collapsed by default on playground pages.** The Explain drawer MAY be pre-opened as a discoverability hint, but the default is closed. Users read text on demand, not by default.

10. **MUST preserve the 16ms input-to-paint budget** on playgrounds. If a `compute` function can't run in <8ms, split it into `step` and use an animation loop instead.

---

## 2. Design Tokens (Copy-Paste Verbatim)

Every HTML file MUST include this `:root` block. Do not modify values. Do not invent new tokens.

```css
:root {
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

  /* Accents — semantic, not decorative */
  --sky:     #7eb6d9;   --sky-bg:   #eaf4fb;   /* Math, input */
  --peach:   #e8a888;   --peach-bg: #faefe7;   /* Algorithms, compare */
  --sage:    #9bb894;   --sage-bg:  #eef4ec;   /* Output, correct */
  --lilac:   #a99cc4;   --lilac-bg: #f0edf6;   /* ML/DL, hidden */
  --gold:    #e8c268;   --gold-bg:  #faefd8;   /* Featured */

  /* Radius */
  --radius-sm:   8px;
  --radius:     12px;
  --radius-lg:  16px;
  --radius-xl:  24px;
  --radius-pill: 999px;

  /* Shadow — warm-tinted, not cool gray */
  --shadow-sm: 0 1px 2px rgba(28, 28, 26, 0.04);
  --shadow:    0 1px 3px rgba(28, 28, 26, 0.06), 0 2px 8px rgba(28, 28, 26, 0.04);
  --shadow-md: 0 4px 12px rgba(28, 28, 26, 0.06);
  --shadow-lg: 0 12px 32px rgba(28, 28, 26, 0.1);

  /* Motion */
  --duration-fast:   120ms;
  --duration-base:   200ms;
  --duration-slow:   400ms;
  --duration-slower: 600ms;
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.4, 0.64, 1);
  --transition: var(--duration-base) var(--ease-in-out);
}
```

### 2.1 Color Usage Rules

| Role                           | Token              | When to Use                                      |
|--------------------------------|--------------------| -------------------------------------------------|
| Page background                | `--bg`             | The `<body>` background. Always.                 |
| Card / modal background        | `--surface`        | Elevated surfaces (cards, nav, modals)           |
| Inset / disabled background    | `--surface-2`      | Subtle wells, input backgrounds, pill groups     |
| Default border                 | `--border`         | Card borders, dividers, input outlines           |
| Hover border                   | `--border-strong`  | Hover state on borders, emphasized dividers     |
| Primary text                   | `--text`           | Headings, primary body text                      |
| Secondary text                 | `--text-secondary` | Descriptions, taglines                           |
| Tertiary text                  | `--text-tertiary`  | Labels, placeholders, meta info (11px+ only)    |
| Math domain                    | `sky` + `sky-bg`   | Math playgrounds, input vectors                  |
| Algorithm domain               | `peach`            | Algo playgrounds, compare operations, warnings   |
| Output / correct state         | `sage`             | Results, correct answers, completed computation  |
| ML/DL domain                   | `lilac`            | ML/DL playgrounds, hidden layers                 |
| Featured                       | `gold`             | Featured badge only                              |

### 2.2 Forbidden Colors

- **NEVER** `#000000`, `black`, or `rgb(0,0,0)`. Use `var(--text)`.
- **NEVER** `#ffffff` for page or text backgrounds. Use `var(--bg)` or `var(--surface)`.
- **NEVER** Tailwind colors (`text-gray-900`, `bg-blue-500`, etc.) if using plain CSS.
- **NEVER** gradients between two accent colors. A single accent fading to transparent is OK.
- **NEVER** purple/violet gradients. These are AI-slop signals.

---

## 3. Typography Rules

### 3.1 Font Loading (Required Boilerplate)

Every page MUST include this in `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

And this in `<style>`:

```css
body {
  font-family: 'Inter', sans-serif;
  font-feature-settings: "cv11", "ss01";
  -webkit-font-smoothing: antialiased;
}
```

The `font-feature-settings` enables the straight single-story "a" (`cv11`) and the six-o'clock "4" (`ss01`) which are brand-defining.

### 3.2 When Inter vs. JetBrains Mono

**Use Inter for:**
- All headings (h1–h6)
- Body text (explanations, taglines, sentences)
- Button labels (except CTAs written as function calls, see below)
- Tagline / description text

**Use JetBrains Mono for:**
- Numbers in UI chrome (stat pills, metrics, countdowns)
- Matrix cells, vector components, any editable numeric value
- Code blocks
- Metadata (tags, filenames, paths, domain labels)
- Eyebrow labels (`// section_name`)
- Buttons styled as function calls (`start()`, `fork()`, `explore()`)
- Keyboard shortcuts (⌘K badges)
- Terminal-style UI elements (`$ command`)

### 3.3 Type Scale (Use These Exact Values)

```css
/* Display — hero headlines */
font-size: clamp(48px, 7vw, 84px);
font-weight: 700;
line-height: 1.02;
letter-spacing: -0.04em;

/* H1 — page titles */
font-size: clamp(32px, 4vw, 44px);
font-weight: 700;
line-height: 1.05;
letter-spacing: -0.03em;

/* H2 — section titles */
font-size: clamp(28px, 3.5vw, 42px);
font-weight: 700;
line-height: 1.1;
letter-spacing: -0.03em;

/* H3 — card titles, subsections */
font-size: 17px-20px;
font-weight: 600;
letter-spacing: -0.02em;

/* Body */
font-size: 15px;
line-height: 1.6;
font-weight: 400;

/* Tagline / sub */
font-size: 16px;
color: var(--text-secondary);

/* Small / metadata */
font-size: 13px;
color: var(--text-secondary);

/* Eyebrow / micro */
font-size: 11px;
letter-spacing: 0.1em;
text-transform: uppercase;
color: var(--text-tertiary);
font-family: 'JetBrains Mono', monospace;

/* Mono numbers in UI */
font-size: 11px-14px;
font-family: 'JetBrains Mono', monospace;
font-variant-numeric: tabular-nums;
```

### 3.4 Tabular Numbers Rule

ANY number that changes over time (epoch counter, stats, matrix cells, computed values) MUST use `font-variant-numeric: tabular-nums`. This prevents width jitter when digits change.

```css
.stat-value { font-variant-numeric: tabular-nums; }
```

### 3.5 Italic Usage

Italic (`font-style: italic`) is used sparingly for **semantic emphasis** — not for decoration. Acceptable uses:

- Emphasizing a key term on first use (`the *shoelace formula*`)
- Matrix variable names in prose (`edit *A* and *B*`)
- The second line of a two-part headline (hero: "Touch it. *Understand.*")

Italic text in prose is ALWAYS `var(--text-secondary)` color unless specifically contrasting.

### 3.6 Hand-Drawn Underline Pattern

For key phrases in hero titles, use this underline effect (not `text-decoration`):

```css
.headline em {
  font-style: italic;
  font-weight: 400;
  color: var(--text);
  position: relative;
  display: inline-block;
}
.headline em::after {
  content: '';
  position: absolute;
  bottom: 6px; left: 0; right: 0;
  height: 12px;  /* Thinner for smaller text */
  background: var(--peach-bg);
  z-index: -1;
  transform: skew(-3deg);
}
```

This creates the signature "hand-drawn highlighter" effect. Use `--peach-bg` for primary emphasis, `--sky-bg` for math contexts.

---

## 4. Voice & Tone Rules

### 4.1 The Voice Triangle

Every piece of copy is evaluated on three axes:

- **Quiet** — whispers, doesn't shout. No marketing puffery.
- **Warm** — human, not clinical. "Let's see" not "You shall observe".
- **Developer-native** — technical idioms welcomed, especially in micro-copy.

### 4.2 Sentence Rules

- **Max 20 words per sentence.** Split longer ones.
- **Active voice.** "Quicksort picks a pivot" not "A pivot is selected".
- **Present tense.** "The algorithm runs" not "The algorithm will run".
- **No hedging.** Drop "really", "very", "quite", "somewhat", "actually".
- **Concrete over abstract.** "8 compares for a 4-item array" beats "logarithmic complexity".

### 4.3 Copy Examples (Right vs. Wrong)

| Situation           | CORRECT                           | WRONG                                  |
|---------------------|-----------------------------------|----------------------------------------|
| Empty canvas        | `click and drag to paint`         | `Oops! Looks like nothing here yet 🙈` |
| Loading             | `loading Python runtime…`         | `Please wait while we load your content` |
| Error               | `code didn't run — see output`    | `Oh no! Something went wrong!`          |
| Completion          | (silence; no message)             | `Awesome job! You crushed it!`          |
| Copy confirmation   | `link copied`                     | `✓ Copied to clipboard successfully!`   |
| 404                 | `this playground doesn't exist`   | `Uh oh! Page not found!`                |
| CTA (primary)       | `browse playgrounds`              | `Get started for FREE!`                 |
| CTA (function-call) | `start()` / `fork()` / `explore()` | `Click here to begin your journey!`    |

### 4.4 Function-Call Micro-Copy

CTAs styled as function calls are a brand signature. Use sparingly — **1–2 per page, never more**:

```
start()
fork()
explore()
learn()
play()
run()
```

These render in JetBrains Mono. Include the parentheses. Do not add an icon inside the parens.

### 4.5 Eyebrow Labels

Section labels above h1/h2 use the shell-comment pattern:

```html
<div class="eyebrow">the library</div>
```

```css
.eyebrow {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-tertiary);
}
.eyebrow::before { content: '// '; }
```

The `// ` prefix is mandatory. It signals developer context without words.

### 4.6 Banned Words & Phrases

**NEVER use in rendered UI:**

- "Awesome", "Amazing", "Fantastic", "Congratulations", "Great job"
- "Journey", "Adventure", "Explore the exciting world of"
- "Streak", "XP", "Level up", "Unlock", "Badge", "Achievement"
- "Let's get started!", "Ready to dive in?"
- "Click here", "Tap here to continue"
- "Don't miss out", "Limited time", "Act now"
- Any exclamation mark in a button label
- "Oops", "Uh oh", "Whoops"

**NEVER use emoji in rendered UI.** This is hard banned regardless of context.

---

## 5. Component Patterns

### 5.1 Nav (Two Variants)

**Floating pill nav** — use on marketing pages (Home, About):

```html
<nav class="nav-floating">
  <div class="brand">
    <div class="brand-mark">N</div>
    <span class="brand-name">NumLab</span>
    <span class="brand-io">.io</span>
  </div>
  <div class="nav-links">
    <a href="#">browse</a>
    <a href="#">about</a>
    <a href="#">github</a>
  </div>
  <a href="#" class="nav-cta">start()<svg>...</svg></a>
</nav>
```

```css
.nav-floating {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 6px 8px 6px 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow);
}
```

**Sticky bar nav** — use on playground pages, browse, and other utility pages:

```html
<nav class="nav-sticky">
  <div class="nav-inner">
    <div class="brand">...</div>
    <div class="crumb">
      <span class="sep">/</span>
      <a href="#">browse</a>
      <span class="sep">/</span>
      <span class="current">matrix_multiply</span>
    </div>
    <div class="nav-spacer"></div>
    <button class="action-btn">share</button>
    <button class="action-btn primary">fork()</button>
  </div>
</nav>
```

```css
.nav-sticky {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(250, 250, 247, 0.9);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border);
}
```

### 5.2 Brand Mark

ALWAYS this structure:

```html
<div class="brand">
  <div class="brand-mark">N</div>
  <span>NumLab</span>
  <span class="brand-io">.io</span>
</div>
```

```css
.brand-mark {
  width: 22px; height: 22px;
  background: var(--text);
  color: var(--bg);
  border-radius: 6px;
  display: grid; place-items: center;
  font-family: 'JetBrains Mono', monospace;
  font-weight: 700; font-size: 13px;
}
.brand-io {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: var(--sky);
  font-weight: 500;
}
```

The `.io` is ALWAYS `--sky` color and ALWAYS monospace. Never change this.

### 5.3 Buttons (Five Variants)

**Primary (black-filled CTA):**
```css
.btn-primary {
  padding: 12px 20px;
  background: var(--text);
  color: var(--bg);
  border-radius: var(--radius);
  font-family: 'JetBrains Mono', monospace;  /* if function-call style */
  font-weight: 500;
  font-size: 13px-14px;
  transition: var(--transition);
}
.btn-primary:hover { background: #333; transform: translateY(-1px); }
```

**Secondary (outlined):**
```css
.btn-secondary {
  padding: 11px 14px;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-weight: 500;
}
.btn-secondary:hover { border-color: var(--text); }
```

**Ghost (no border, no bg):**
```css
.btn-ghost {
  padding: 12px 16px;
  color: var(--text);
  font-weight: 500;
}
.btn-ghost:hover { color: var(--sky); }
```

**Action (small utility, top-of-page):**
```css
.action-btn {
  padding: 7px 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}
.action-btn:hover { border-color: var(--border-strong); color: var(--text); }
.action-btn.primary {
  background: var(--text);
  color: var(--bg);
  border-color: var(--text);
}
```

**Icon circle (for play/pause, etc):**
```css
.icon-btn-circle {
  width: 44px; height: 44px;
  border-radius: 50%;
  background: var(--text);
  color: var(--bg);
  display: grid; place-items: center;
}
```

### 5.4 Tag Chip

ALWAYS JetBrains Mono. NEVER Inter. This is the rule for all chips across the app.

```css
.tag-chip {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px-11px;
  letter-spacing: 0.02em;
  padding: 4px 8px;  /* 4px 10px for larger */
  background: var(--surface-2);
  color: var(--text-secondary);
  border-radius: 4px-6px;
  border: 1px solid var(--border);
  font-weight: 500;
}
.tag-chip.active {
  background: var(--text);
  color: var(--bg);
  border-color: var(--text);
}
```

### 5.5 Pill Group (Segmented Control)

Used for tabs, dimension pickers, speed controls:

```html
<div class="pill-group">
  <button class="pill">option 1</button>
  <button class="pill active">option 2</button>
  <button class="pill">option 3</button>
</div>
```

```css
.pill-group {
  display: flex;
  gap: 0;
  background: var(--surface-2);
  padding: 3px;
  border-radius: 999px;
}
.pill {
  padding: 5px 11px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--text-secondary);
  border-radius: 999px;
  transition: var(--transition);
  font-weight: 500;
}
.pill.active {
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-sm);
}
```

### 5.6 State Chip (Shareable-State Indicator)

On every playground page, top-right of page header:

```html
<div class="state-chip" id="stateChip">
  <span class="dot"></span>
  <span id="stateLabel">initial state</span>
  <button class="copy-btn">
    <svg>...</svg>
    copy link
  </button>
</div>
```

```css
.state-chip {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 6px 10px 6px 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--text-secondary);
  box-shadow: var(--shadow-sm);
}
.state-chip.modified { border-color: var(--peach); }
.state-chip.modified .dot {
  background: var(--peach);
  animation: statePulse 2s infinite;
}
@keyframes statePulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
```

### 5.7 Editable Cell (Matrix / Numeric Input)

The foundational pattern for every editable number in a visualization:

```css
.cell-editable {
  font-family: 'JetBrains Mono', monospace;
  font-size: 16px-20px;
  font-weight: 600;
  width: 48px-56px;
  padding: 8px 4px;
  text-align: center;
  border: none;
  background: transparent;
  color: var(--text);
  border-bottom: 1px solid var(--border);
  transition: var(--transition);
  font-variant-numeric: tabular-nums;
  outline: none;
}
.cell-editable:hover {
  background: var(--surface-2);
  border-bottom-color: var(--border-strong);
}
.cell-editable:focus {
  background: var(--sky-bg);
  border-bottom-color: var(--sky);
  border-bottom-width: 1.5px;
}
/* Context-specific tints */
.cell-editable.col-i { color: #b06e4f; }  /* peach darker for accessibility */
.cell-editable.col-j { color: #3a7ba6; }  /* sky darker for accessibility */
```

**Remove native spinner buttons:**
```css
.cell-editable::-webkit-inner-spin-button,
.cell-editable::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
```

### 5.8 Drawer (Collapsible Content)

The standard pattern for Explain / Try-in-code / Check-yourself:

```html
<div class="drawer">
  <button class="drawer-head">
    <div class="drawer-head-left">
      <svg class="drawer-chevron">...</svg>
      <span class="drawer-label">Explain</span>
    </div>
    <span class="drawer-meta">~160 words</span>
  </button>
  <div class="drawer-body">
    <div class="drawer-body-inner">
      <!-- content -->
    </div>
  </div>
</div>
```

```css
.drawer {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  transition: var(--transition);
}
.drawer:hover { box-shadow: var(--shadow-sm); }
.drawer-head {
  width: 100%;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.drawer-chevron {
  color: var(--text-tertiary);
  transition: transform var(--transition);
}
.drawer.open .drawer-chevron { transform: rotate(90deg); }
.drawer-body {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.drawer.open .drawer-body { max-height: 800px; }
.drawer-body-inner {
  padding: 16px 20px 20px;
  border-top: 1px solid var(--border);
}
```

Drawers are **collapsed by default** except the Explain drawer, which MAY be pre-opened for discoverability.

### 5.9 Stat Pill

Floating top-right of visualization stages:

```css
.stat-pill {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 5px 10px 5px 9px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(8px);
  border: 1px solid var(--border);
  border-radius: 999px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--text-secondary);
}
.stat-pill .dot {
  width: 5px; height: 5px;
  background: var(--sage);
  border-radius: 50%;
  animation: statePulse 2s infinite;
}
.stat-pill .val {
  color: var(--text);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
```

### 5.10 Icons

- **Library:** Lucide only. No other icon sets.
- **Stroke width:** 2 (default), 2.5 for small icons (<14px)
- **Size:** 12px (tiny), 14px (small), 16px (default), 18px (large), 22px (hero)
- **Inline as SVG** — do not load external icon fonts

**Every icon MUST have `aria-label`** on its parent button, OR `aria-hidden="true"` if purely decorative.

---

## 6. Layout Rules

### 6.1 Container Widths

```css
--container-narrow: 720px;   /* Reading content, drawer text */
--container:        1000px;  /* Content blocks, home sections */
--container-wide:   1200px;  /* Playgrounds, browse */
--container-xl:     1440px;  /* Nav, footer, edge-to-edge */
```

Choose based on content density:
- Marketing / reading → 1000px or 1200px
- Dashboard / analysis-heavy → 1400px
- Hero with wide visual → 1280px

### 6.2 Spacing Scale (4px base)

Use ONLY these values. Never `13px` or `27px`.

```
4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 120
```

### 6.3 Page Structure (Standard Skeleton)

```
┌─────────────────────────┐
│ nav (sticky or floating)│
├─────────────────────────┤
│ page-head               │  ← h1 + tagline + state-chip
├─────────────────────────┤
│ (optional) config bar   │  ← for playgrounds only
├─────────────────────────┤
│ (optional) metrics row  │  ← for animated playgrounds
├─────────────────────────┤
│ stage                   │  ← the main interactive area
├─────────────────────────┤
│ drawers (3-column grid) │
├─────────────────────────┤
│ related                 │  ← optional
├─────────────────────────┤
│ footer                  │
└─────────────────────────┘
```

Vertical gap between major sections: **16px** between related blocks, **40–80px** between unrelated sections.

### 6.4 Stage Internals

Every playground stage follows one of these internal layouts:

**Single-column stage** (for compact playgrounds like Matrix):
```
┌─────────────────┐
│ content centered│
│ dot product row │
│ control pills   │
└─────────────────┘
```

**Split-horizontal stage** (for playgrounds with distinct input/output, like Neural):
```
┌────────┬────────┐
│ input  │ output │
│ zone   │ zone   │
│ 1fr    │ 1fr    │
└────────┴────────┘
│ control bar     │ ← for animated playgrounds only
└─────────────────┘
```

**Asymmetric stage** (for playgrounds where visual > controls, like Geometry):
```
┌──────────┬──────┐
│ canvas   │ analysis
│ (1.4fr)  │ (1fr) │
└──────────┴──────┘
```

---

## 7. Motion Rules

### 7.1 Durations

```
fast     → 120ms   hover, focus, quick state
base     → 200ms   default transitions
slow     → 400ms   layout shifts, drawer open
slower   → 600ms   viz step transitions
slowest  → 800ms   major reveals, bar swaps
```

Never use values outside this scale (no `150ms`, no `350ms`).

### 7.2 Easing

```css
--ease-out:    cubic-bezier(0.16, 1, 0.3, 1);       /* UI transitions */
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);        /* reversible motion */
--ease-bounce: cubic-bezier(0.34, 1.4, 0.64, 1);    /* playful, viz only */
```

Default to `--ease-in-out`. Use `--ease-bounce` sparingly (sorting bars, vertex drops).

### 7.3 Viz Animation Principles

- **Physical.** Bars squash and bounce — don't just change size.
- **Causal.** One action → one reaction. Telegraph what's happening.
- **Interruptible.** New input always cancels current animation, never queues.
- **60fps floor.** If an animation drops below 30fps on mid-range hardware, simplify it.

### 7.4 Reduced Motion

MUST respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

Animated playgrounds MUST skip between states rather than tween when reduced motion is set.

---

## 8. Building a New Page

### 8.1 The Boilerplate

Every new HTML page starts from this template. Copy-paste, then customize:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>[PAGE TITLE] — NumLab.io</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root {
    /* Paste the entire §2 design tokens block here */
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Inter', sans-serif;
    background: var(--bg);
    color: var(--text);
    font-size: 15px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    font-feature-settings: "cv11", "ss01";
  }
  button { cursor: pointer; border: none; background: none; font-family: inherit; }
  a { color: inherit; text-decoration: none; }

  /* Page-specific styles below */
</style>
</head>
<body>
  <!-- nav -->
  <!-- page content -->
  <!-- footer -->
</body>
</html>
```

### 8.2 Page Title Format

Always: `[Specific Name] — NumLab.io`

- `Matrix Multiplication — NumLab.io` ✓
- `404 — NumLab.io` ✓
- `Browse — NumLab.io` ✓
- `NumLab Matrix Multiplication` ✗ (wrong separator)
- `Matrix Multiply | NumLab` ✗ (wrong em-dash)

---

## 9. Building a New Playground

Playgrounds have the most structure. Follow this exactly.

### 9.1 The Three Zones

Every playground page has exactly three zones in this order:

1. **Page head** — h1 + tagline + meta tags + state chip
2. **Stage** — the actual interactive area (input zone + output zone + optional drawer row)
3. **Drawers** — 3-column grid of Explain / Try-in-code / Check-yourself

### 9.2 Playground Decision Tree

When building a new playground, first answer:

```
Q1: Does the output update in < 8ms after input change?
├─ YES → Use `compute` pattern (pure function on every state change)
│         Examples: Matrix Multiply, Geometry Analyzer, Transform Plane
│
└─ NO  → Use `step` pattern (animated loop with play/pause controls)
          Examples: Paint & Train, Sort Race, Gradient Descent
```

### 9.3 Compute Pattern Skeleton

```javascript
// State
let state = { /* initial values */ };
const INIT = JSON.stringify(state);

// Pure compute — must be synchronous, must be <8ms
function compute(state) {
  // ... derive result from state, return new object
  return { result, trace, metrics };
}

// Render — updates DOM from state + computed result
function render() {
  const r = compute(state);
  // ... update all display elements
  updateStateChip();
}

// State chip reflects whether state differs from initial
function updateStateChip() {
  const modified = JSON.stringify(state) !== INIT;
  stateChip.classList.toggle('modified', modified);
  stateLabel.textContent = modified ? 'modified' : 'initial state';
}

// Input handlers call setState-style updates, then render
function setState(updates) {
  Object.assign(state, updates);
  render();
}

// Init
render();
```

### 9.4 Step Pattern Skeleton

```javascript
let state = { /* initial values */ };
let playing = false;
let stepInterval = null;
let speed = 1;  // multiplier

// Pure step — returns next state from current
function step(state) {
  // ... advance one tick
  return nextState;
}

// Play / Pause
const playBtn = document.getElementById('playBtn');
function startPlaying() {
  playing = true;
  playBtn.innerHTML = '<svg>pause icon</svg>';
  stepInterval = setInterval(() => {
    state = step(state);
    render();
  }, Math.max(20, 80 / speed));
}
function stopPlaying() {
  playing = false;
  playBtn.innerHTML = '<svg>play icon</svg>';
  clearInterval(stepInterval);
}
playBtn.addEventListener('click', () => {
  if (playing) stopPlaying(); else startPlaying();
});

// Reset
document.getElementById('resetBtn').addEventListener('click', () => {
  stopPlaying();
  state = initialState();
  render();
});

// Speed
document.querySelectorAll('.speed-btn').forEach(b => {
  b.addEventListener('click', () => {
    speed = parseFloat(b.dataset.speed);
    if (playing) { stopPlaying(); startPlaying(); }
  });
});
```

### 9.5 Required Elements (Every Playground MUST Have)

- [ ] Breadcrumb in nav: `/ browse / [domain] / [slug]`
- [ ] Eyebrow with `domain · subcategory` format
- [ ] h1 with the playground's full name (not the slug)
- [ ] Tagline (one sentence, max 20 words, uses italic for variable names)
- [ ] Meta tags row (2–4 `meta-tag` chips)
- [ ] State chip (top-right of page head)
- [ ] Stage with clear input zone and output zone
- [ ] Zone labels using `// input · [description]` and `// output · [description]`
- [ ] At least one preset or initial state that's NOT all zeros
- [ ] Three drawers in order: Explain, Try in code, Check yourself
- [ ] Drawer meta counts: `~[N] words` for explain, `python · [lib]` for code, `[N] questions · not scored` for quiz
- [ ] Footer

### 9.6 Forbidden Elements (Every Playground MUST NOT Have)

- [ ] Any "completion" UI (no checkmark, no done state, no "complete lesson" button)
- [ ] Next/Previous playground arrows
- [ ] Progress bars that track user's "progress" (scrubbers within an animation are fine)
- [ ] "Save your work" CTA or login prompts
- [ ] Quiz scores that are retained or displayed as grades
- [ ] Timer of any kind (except for animated step speed control)
- [ ] Difficulty labels (no "Beginner", "Intermediate", "Advanced")
- [ ] Reading-time estimates ("takes 12 minutes")

### 9.7 Zone Label Pattern

Every zone inside a stage MUST have this label:

```html
<div class="zone-label">
  <span class="zdot"></span>
  input · drag vertices to reshape
</div>
```

```css
.zone-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--text-tertiary);
  letter-spacing: 0.08em;
  display: flex;
  align-items: center;
  gap: 8px;
}
.zone-label::before { content: '// '; }
.zone-label .zdot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--sky);  /* or --lilac, --peach etc. matching domain */
}
```

---

## 10. Interaction Rules

### 10.1 Input → Compute → Paint Latency

The 16ms rule. Every input change MUST produce visible paint within one animation frame.

**If a change takes longer than 16ms**:
1. Check if `compute` is doing too much — split into cacheable parts
2. Check if unrelated DOM is being rebuilt — use targeted updates
3. Move heavy work to a Web Worker or `requestAnimationFrame` loop
4. If still too slow, this should be a `step` playground, not `compute`

### 10.2 Hover Affordances

- Cards: `shadow-sm → shadow-md`, `translateY(-2px)`, `border → border-strong`
- Chips: text color brightens, no size change
- Editable cells: background `transparent → surface-2`, border intensifies
- Buttons: subtle `translateY(-1px)` for primary, just color/border change for secondary
- All transitions: `var(--transition)` which is `200ms ease-in-out`

### 10.3 Focus States

Every interactive element MUST have a visible focus state.

- Buttons: `box-shadow: 0 0 0 3px var(--sky-bg);` or 2px solid sky ring
- Inputs (text/numeric): `box-shadow: 0 0 0 3px var(--sky-bg);` + border becomes sky
- Editable cells: background becomes `--sky-bg`, border-bottom thickens to 1.5px sky

NEVER remove focus outline without replacement. `outline: none` without `:focus` styles is a bug.

### 10.4 Drag Interactions

For draggable elements (polygon vertices, sliders with custom thumbs):

```javascript
// Start
element.addEventListener('mousedown', startDrag);
element.addEventListener('touchstart', e => { e.preventDefault(); startDrag(e); }, { passive: false });

// Move — attach to window, not element
window.addEventListener('mousemove', moveDrag);
window.addEventListener('touchmove', e => { e.preventDefault(); moveDrag(e); }, { passive: false });

// End
window.addEventListener('mouseup', endDrag);
window.addEventListener('touchend', endDrag);
```

**Why window and not element**: if user drags fast, cursor leaves the element. Window-level listeners continue tracking.

**Always support touch.** iPad is a primary device for many learners.

### 10.5 Hover vs. Click Pairing

For playgrounds with interactive elements (like hovering a matrix output cell to see its dot product):

- **Hover** = ephemeral preview, no state change
- **Click** = commit, state change (if applicable)

These MUST NOT overlap. A click should never duplicate what hover already shows.

---

## 11. Accessibility Rules

### 11.1 Contrast Requirements

All text pairs are pre-verified:

| Pair                                        | Ratio  | Status |
|---------------------------------------------|--------|--------|
| `--text` (#1c1c1a) on `--bg` (#fafaf7)      | ~16:1  | ✓ AA+  |
| `--text-secondary` on `--bg`                | ~5.8:1 | ✓ AA   |
| `--text-tertiary` on `--bg`                 | ~3.1:1 | Large text only |

If you introduce new text/bg combinations, verify against WCAG AA (4.5:1 for body, 3:1 for large).

### 11.2 Keyboard Navigation

Every interactive element MUST be keyboard-reachable:

- `Tab` — traverse interactive elements in visual reading order
- `Shift+Tab` — reverse
- `Space` / `Enter` — activate buttons, toggle drawers
- `Arrow keys` — step through segmented controls, increment/decrement numeric cells
- `Escape` — close modals, close open drawers

For numeric cells, arrow up/down = ±1; `Shift` + arrow = ±0.1.

### 11.3 ARIA

- Every `<button>` with only an icon MUST have `aria-label`
- Every `<svg>` inside a button MUST have `aria-hidden="true"` (label is on button)
- Drawer heads MUST use `aria-expanded="true|false"` for open/closed state
- Form inputs without visible labels MUST have `aria-label`

### 11.4 Screen Reader Support for Viz

Every playground MUST expose a "Read state" button that announces the current state and result as plain text. For Matrix Multiply:

> "Matrix A is 2 by 2 with values 1, 2, 3, 4. Matrix B is 2 by 2 with values 5, 6, 7, 8. The product A times B equals 19, 22, 43, 50."

Implementation: button with `aria-live="polite"` target that updates on state change.

---

## 12. State Management Rules

### 12.1 State Lives in the Page

All playground state MUST be held in a single JavaScript object (or `useState` if React). No global store, no Redux, no external state machine.

```javascript
let state = {
  A: [[1, 2], [3, 4]],
  B: [[5, 6], [7, 8]]
};
```

### 12.2 URL Serialization

Every playground MUST support URL-encoded state:

```javascript
function serializeState() {
  const json = JSON.stringify(state);
  return btoa(encodeURIComponent(json));
}

function deserializeState(s) {
  try {
    return JSON.parse(decodeURIComponent(atob(s)));
  } catch(e) {
    return null;
  }
}

// On load
const params = new URLSearchParams(window.location.search);
const s = params.get('s');
if (s) {
  const loaded = deserializeState(s);
  if (loaded) state = loaded;
}

// On change (debounced 300ms)
function pushStateToUrl() {
  const url = new URL(window.location);
  url.searchParams.set('s', serializeState());
  window.history.replaceState({}, '', url);
}
```

### 12.3 No Server Persistence

Playgrounds MUST NOT make network requests to save state. No POST to an API. No localStorage for user accounts.

**Permitted localStorage uses (whitelist):**
- `recentlyVisited` — array of last 10 playground slugs
- `preferReducedMotion` — override of system preference
- Nothing else

### 12.4 Copy Link Behavior

The state chip's "copy link" button:

1. Calls `navigator.clipboard.writeText(fullUrl)` wrapped in try/catch
2. Flashes chip to sage-bg with "link copied" label for 1.5s
3. Reverts to prior state (either "initial state" or "modified")

---

## 13. Rules for AI Dev Agents (The "Do Not Hallucinate" Section)

This section exists because AI agents make specific, predictable mistakes when building NumLab artifacts. Here are the mistakes, and how to avoid them.

### 13.1 Mistakes About Fonts

**AI mistake:** Using `system-ui`, `sans-serif`, `Arial`, `Helvetica`, or `Roboto` because they are "safe defaults."
**Rule:** NEVER. Always Inter + JetBrains Mono. If the Google Fonts link is missing, add it. Do not substitute.

**AI mistake:** Forgetting `font-feature-settings` on body.
**Rule:** Always include `font-feature-settings: "cv11", "ss01";` on `body`. The straight-a and flat-4 are brand-defining.

**AI mistake:** Using one font throughout "for consistency."
**Rule:** The Inter/Mono split is intentional. Numbers in UI chrome go Mono. Labels go Mono. Prose goes Inter. §3.2 has the full list.

### 13.2 Mistakes About Color

**AI mistake:** Using Tailwind-style classes (`bg-gray-50`, `text-blue-600`) in a plain-CSS file.
**Rule:** If the file has no Tailwind config, use CSS custom properties. `var(--text-secondary)` not `text-gray-500`.

**AI mistake:** Using `white` or `#fff` as page background.
**Rule:** `var(--bg)` which is `#fafaf7`. White is reserved for cards.

**AI mistake:** Inventing new colors for new situations ("I need a warning color, I'll use `#ffaa00`").
**Rule:** Peach (`--peach`) is the warning color. Red is not in the palette. If you genuinely need a red (destructive action), use `#c46464` — and only for destructive action hints on hover, never as a standalone color.

**AI mistake:** Using gradients for decoration.
**Rule:** Only subtle radial gradients for atmospheric backgrounds (see home-v2.html hero), and even those use `--sky-bg` / `--peach-bg` fading to transparent. Never multi-color gradients.

### 13.3 Mistakes About Copy

**AI mistake:** Writing friendly enthusiastic copy: "Let's get started on your exciting journey!"
**Rule:** See §4.3 for the tone calibration table. Rewrite as "browse playgrounds" or equivalent.

**AI mistake:** Adding emoji "for warmth."
**Rule:** No emoji in rendered UI. Period. §1 commandment #5.

**AI mistake:** Adding exclamation marks to button labels.
**Rule:** Never. Button labels are lowercase monospace verbs or verb-phrases with no punctuation.

**AI mistake:** Writing progression copy: "Complete this lesson to unlock the next one."
**Rule:** Progression doesn't exist in v2.0. §1 commandment #7. Remove any such copy.

### 13.4 Mistakes About Layout

**AI mistake:** Using arbitrary spacing like `padding: 13px 27px`.
**Rule:** Use only the 4px-base scale in §6.2.

**AI mistake:** Using arbitrary border-radius like `border-radius: 11px`.
**Rule:** Only the radius scale: 6, 8, 10, 12, 14, 16, 20, 24, 999. Any other value is wrong.

**AI mistake:** Wrapping every section in its own container with different max-widths.
**Rule:** Pick one max-width for the page (typically 1200px or 1400px) and use it consistently.

**AI mistake:** Centering everything.
**Rule:** Left-align text by default. Center only hero titles, section headers in marketing pages, and specific aligned-center patterns like the 404 page's "while you're here" intro.

### 13.5 Mistakes About Components

**AI mistake:** Building custom buttons instead of using the 5 variants in §5.3.
**Rule:** Start from one of the 5 variants. If none fit, stop and ask — don't invent a 6th.

**AI mistake:** Using shadcn/ui, Radix, or MUI component patterns.
**Rule:** NumLab uses vanilla HTML/CSS for static pages. If a page claims to use shadcn but there's no Tailwind config and no JSX, you've hallucinated the stack. Use plain CSS.

**AI mistake:** Adding a "Cancel" button next to every "Save" button because "that's what forms do."
**Rule:** NumLab doesn't have traditional forms. State updates on input; there's no save. No cancel either.

**AI mistake:** Creating modals for every action.
**Rule:** NumLab avoids modals. Drawers, inline state, and small toast-like state chips replace most modal use cases. Reserve modals for destructive confirmations only.

### 13.6 Mistakes About Structure

**AI mistake:** Inverting the drawer hierarchy — putting explain text inline and hiding the visualization in a collapsed panel.
**Rule:** Visualization is ALWAYS primary and visible. Text is ALWAYS secondary and collapsed. §1 commandment #9.

**AI mistake:** Showing the first N questions of a quiz inline, then hiding the rest behind "show more".
**Rule:** Quiz is fully inside the "Check yourself" drawer. Nothing is shown inline.

**AI mistake:** Adding "about this playground" intro text above the stage.
**Rule:** The tagline under h1 IS the intro. Anything longer goes in the Explain drawer.

**AI mistake:** Building a sidebar nav for playground categories.
**Rule:** No sidebar nav. Browse page is a flat grid with filter chips. §7 of SYSTEM-DESIGN-v2 specifies the only three navigation entry points.

### 13.7 Mistakes About Interaction

**AI mistake:** Debouncing input so the visualization only updates on blur.
**Rule:** Update on every `input` event. No debounce for display updates. (Debounce is OK for URL state push only.)

**AI mistake:** Showing a loading spinner on state change.
**Rule:** If `compute` is synchronous and <8ms, there's nothing to load. No spinners on state changes.

**AI mistake:** Adding confirmation dialogs to non-destructive actions.
**Rule:** Only destructive actions (delete, reset-to-initial when state is modified) get confirmations — and even then, prefer an inline undo over a modal.

### 13.8 Meta-Rule

When in doubt, **look at the existing reference implementations** and match them:
- `home-v2.html` for marketing pages
- `browse-v2.html` for list/grid pages
- `playground-matrix-v2.html` for compute-pattern playgrounds
- `playground-neural-v2.html` for step-pattern playgrounds
- `playground-geometry-v2.html` for drag-interaction playgrounds
- `not-found-v2.html` for utility pages

If your output diverges from these references in any meaningful way (different fonts, different colors, different component shapes), you've introduced inconsistency. Match the references.

---

## 14. The Final Checklist

Before declaring any artifact "done", run through every item. If any answer is "no," the artifact is not ready.

### 14.1 Visual / Typographic Check

- [ ] Page background is `var(--bg)` (`#fafaf7`), never pure white
- [ ] All text uses Inter OR JetBrains Mono, no other fonts anywhere
- [ ] Font-feature-settings `"cv11", "ss01"` is on `body`
- [ ] No `#000` / `black` anywhere; all "black" is `var(--text)`
- [ ] All colors come from the design token palette (no custom hex codes)
- [ ] Spacing uses only 4px-base values (no 13px, 27px, etc.)
- [ ] Border-radius uses only the defined scale (no 11px, 15px, etc.)
- [ ] All changing numbers use `font-variant-numeric: tabular-nums`

### 14.2 Brand / Voice Check

- [ ] No emoji in any rendered UI
- [ ] No gamification words (streak, level, XP, achievement, unlock)
- [ ] No exclamation marks in button labels
- [ ] No "click here", "get started", "awesome", "congratulations"
- [ ] Brand mark uses the exact structure: `N` box + `NumLab` + `.io` in sky
- [ ] Eyebrow labels use `// prefix` with JetBrains Mono, uppercase, 0.1em tracking
- [ ] Function-call style CTAs (if any) use JetBrains Mono with parens

### 14.3 Structure Check (for playground pages)

- [ ] Breadcrumb in nav uses `/ browse / domain / slug` format
- [ ] State chip appears in page head
- [ ] Tagline is under 20 words
- [ ] Meta tags: 2–4 `meta-tag` chips
- [ ] Zone labels use `// input · [description]` format with colored dot
- [ ] Three drawers present: Explain, Try in code, Check yourself
- [ ] Drawer metas are populated (`~N words`, `python · lib`, `N questions · not scored`)
- [ ] No "next playground" CTA at the bottom
- [ ] No difficulty labels anywhere
- [ ] No reading-time or completion-time estimates

### 14.4 Interaction Check

- [ ] Input changes produce visible updates within 16ms (for compute-pattern)
- [ ] Play/pause controls exist if and only if the playground has a `step` function
- [ ] State chip switches to `.modified` when state != initial
- [ ] Copy link button exists and attempts `navigator.clipboard`
- [ ] Touch events are handled for any draggable element (not just mouse)
- [ ] All interactive elements have keyboard access (Tab, Space/Enter)
- [ ] All icon-only buttons have `aria-label`
- [ ] Drawer heads toggle `.open` class on their parent drawer

### 14.5 Anti-Progression Check (The Most Important One)

- [ ] No login gate anywhere
- [ ] No "progress" tracking displayed to user
- [ ] No streak counter
- [ ] No completion checkmarks ("you've completed 3/30 playgrounds!")
- [ ] No unlocks or locked content
- [ ] Quiz questions don't persist "right/wrong" across page loads
- [ ] No prerequisite warnings ("you should learn X first")
- [ ] Anyone arriving at a URL can use the playground immediately, with no onboarding

### 14.6 Reference Match Check

- [ ] Page compared against the closest reference implementation (§13.8)
- [ ] Key components (nav, brand, buttons, chips) match references byte-for-byte (minus page-specific content)
- [ ] Deviation from references is intentional and documented, not accidental

If all boxes are checked: the artifact is ready. If any is unchecked: fix and re-check.

---

## 15. What This Guide Is Not

- **Not a visual mood board.** If you want inspiration images, look at `home-v2.html` and `playground-matrix-v2.html` directly. This guide specifies rules, not vibes.
- **Not a stylistic suggestion.** Every rule is a hard constraint. "SHOULD" means "strongly recommended, exceptions must be justified." "MUST" means "non-negotiable."
- **Not complete.** Edge cases not covered here should default to the closest reference implementation, then propose an addition to this guide in a PR.

If a situation requires a decision this guide doesn't cover, err on the side of **less** — less text, less color, less motion, less friction. NumLab is quiet by design.

---

## 16. Updating This Guide

When adding a new rule:

1. Pick the numbered section it belongs in (don't create a new section unless genuinely new category)
2. Write the rule as `MUST` / `MUST NOT` / `SHOULD` / `NEVER`
3. Include a code example if the rule has a visual/structural component
4. Add an entry in §13 if AI agents are likely to get it wrong
5. Add a checkbox in §14 if the rule can be independently verified
6. Bump the version in the header

When removing a rule: explain why in the PR. Rules are not removed lightly.

---

*End of Style Guide. If you read this far before building, thank you. Now go make a toy.*
