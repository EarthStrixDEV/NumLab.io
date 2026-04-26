# NumLab.io — Project Proposal (v2.0)

**Version:** 2.0
**Last Updated:** April 2026
**Status:** Planning
**License:** MIT (Code) · CC BY-SA (Content)
**Supersedes:** PROJECT-PROPOSAL.md v1.0

---

## 0. What Changed from v1.0

v1.0 proposed a lesson-based platform with three pillars — *See it. Code it. Prove it.* — arranged on a Duolingo-style learning path. v2.0 simplifies dramatically: we keep only **See it** as the core, and demote *Code it* and *Prove it* to optional companions.

The product is no longer a **course you take**. It is a **library of toys you poke at**.

This document rewrites the proposal around that pivot. For the technical specification of the new architecture, see `SYSTEM-DESIGN-v2.md`.

---

## 1. Executive Summary

NumLab.io is an open-source library of **interactive playgrounds** for computer science and mathematics. Every concept — from matrix multiplication to neural network training to graph traversal — is presented as a live, manipulable sandbox. A learner arrives with a question, opens the relevant playground, edits the inputs, and watches the result update in real time. That is the entire user flow.

The philosophy in one line:

> **See it happen. Touch it. Understand.**

No lessons. No learning path. No progression. No streaks. No quizzes you must pass. No accounts, no paywalls, no installation. Just toys that explain themselves.

---

## 2. Problem Statement

### 2.1 The Gap in CS and Math Education

Traditional online learning platforms — and even most "visual" ones — share three chronic problems:

**Problem 1 — Text-heavy, passive learning.** Most platforms present algorithms as walls of pseudocode with static diagrams. Learners read, but they don't see the computation happen. Mental simulation is cognitively expensive and error-prone.

**Problem 2 — Disconnected theory and practice.** Videos and articles explain concepts, but learners cannot modify anything. To experiment they must leave the page, open an IDE, and lose the lesson's context.

**Problem 3 — Progression systems create friction, not learning.** Platforms that require learners to complete unit 1 before unit 2 assume a linear pedagogy that rarely matches how curious adults actually learn. A developer who already understands gradient descent should not have to unlock it. A student confused by matrix multiplication should not need to finish a dot-product quiz first.

### 2.2 Why Now

Modern web tech makes fully interactive browser-native learning cheap and fast: WebAssembly (Pyodide) for Python in-browser, Canvas/SVG for 60fps visualizations, URL-serializable state for shareable configurations. The ingredients exist. What has not existed is a platform that commits to *manipulation-first* rather than *narrative-first* pedagogy.

### 2.3 Who Has Tried This

- **Visualgo.net** — Algorithm visualizations only, no manipulation of inputs, dated UX
- **3Blue1Brown** — Beautiful but strictly video, zero interactivity
- **Brilliant.org** — Paid, narrow topics, linear course structure
- **Khan Academy** — Broad but text and video heavy, progression-gated
- **Tensorflow Playground / Distill.pub** — Closest to NumLab in spirit but one-offs, not a library

None combine breadth (CS + math), depth (from matrix multiply to attention), openness (MIT + CC), and the no-progression, playground-as-unit model.

---

## 3. Vision & Mission

### 3.1 Vision

A world where any learner — student, self-taught developer, curious adult — understands computer science and mathematics concepts by touching them, breaking them, and watching them recompute, rather than reading about them.

### 3.2 Mission

Build the open-source, playground-first learning library that the web should have had ten years ago. Make it free forever. Let the community own the content. Respect learners' time and intelligence by asking nothing of them except curiosity.

### 3.3 Core Values

**Visual-first, manipulation-always.** If a concept can be shown and touched, it must be shown and touched before being described in text.

**No progression theater.** No streaks, no locks, no badges, no completion tracking, no "you're on a 5-day learning streak!" notifications. Curious adults do not need carrots.

**Text on-demand only.** Prose exists to support visuals when a learner asks for context. It is never the first thing a learner sees.

**Open forever.** Code is MIT. Content is CC BY-SA. Contributors are credited. No vendor lock-in, no paid tier plan.

**Respect the learner.** No dark patterns, no signup walls, no engagement tricks engineered to inflate retention metrics.

---

## 4. The Playground Philosophy

This is the section that most distinguishes v2.0 from v1.0. It is worth spelling out clearly.

### 4.1 What a Playground Is

A **playground** is a single self-contained page with:

- **An input zone** — editable controls (numeric cells, sliders, paint canvases, draggable points)
- **An output zone** — a live visualization that updates the moment an input changes
- **Optional drawers** — explain text, code companion, self-check questions — all collapsed by default

That is it. No introduction, no conclusion, no "next lesson" CTA, no completion screen.

### 4.2 What a Playground Is Not

A playground is not a lesson. It does not teach by narration. It does not have a beginning, middle, and end. It does not track who has "finished" it — there is no such thing as finishing a playground.

A playground is closer to a scientific toy in a museum than a chapter in a textbook. The learner operates it; the learner decides when they are done.

### 4.3 Example: Matrix Multiplication

A learner searches "matrix multiplication" and lands on `/play/matrix/multiply`. They see:

- Two editable 2×2 matrices labeled `A` and `B`
- A third matrix labeled `A × B` showing the computed result
- Every cell is typeable; every change instantly recomputes the result
- Hovering any result cell highlights the row of `A` and the column of `B` that combined to produce it, with a small expression panel showing `1×5 + 2×7 = 19`

No paragraphs. No "click here to start." No "continue to the next lesson." The learner plays for 45 seconds, gets it, and closes the tab. **That is a successful session.**

If the learner wants more, they tap the collapsed `▸ Explain` drawer and read three sentences. Or they tap `▸ Try in code` and see the same operation in NumPy. Or `▸ Check yourself` to test their intuition. All optional.

### 4.4 Why This Works Pedagogically

Three reasons, in order of importance:

1. **Embodied cognition.** Manipulating a thing builds understanding faster than reading about it. This is well-established in math-ed research (e.g., concrete manipulatives beating symbolic instruction for fractions in K-12).

2. **Curiosity-driven loops.** When the learner changes an input and something visual happens, their brain naturally asks "what if I change this other one?" This questioning loop is the engine of learning. We optimize for making it fast and cheap to ask.

3. **Respect for existing knowledge.** A progression-based platform assumes every learner starts from zero. A playground assumes nothing — a learner who already knows dot products dives straight into transformations; a learner who doesn't plays with smaller matrices first. Same playground, different entry points.

---

## 5. Target Users

### 5.1 Primary Persona — The Self-Taught Developer

Age 18–35. Knows how to code but has gaps in CS fundamentals. Impatient with textbook-style courses, allergic to gamification, values depth over completion. Wants to understand a specific thing right now — not enroll in a curriculum.

Typical use case: *"I'm reading a paper that mentions 'row space' and I forgot what that actually means visually. Show me."*

### 5.2 Secondary Persona — The CS Undergraduate

Age 18–24. Enrolled in a CS or math program. Uses NumLab between lectures to visualize what the professor drew poorly on a whiteboard. Not looking for a substitute curriculum — looking for a reference toybox.

Typical use case: *"My exam is tomorrow and I still can't picture heapify — let me just poke at one."*

### 5.3 Tertiary Persona — The Curious Adult

Age 25–60. Professional in an adjacent field (product, design, data analysis, journalism). Reads an article about attention mechanisms or k-means and wants to see one, not memorize one.

Typical use case: *"I keep hearing about gradient descent at work — what does it actually look like?"*

### 5.4 Quaternary Persona — The Teacher / Explainer

Age 22–50. A university TA, bootcamp instructor, technical blogger, or Twitter educator. Uses NumLab playgrounds as embed-friendly explainers. Shares URLs with pre-filled state to illustrate specific points.

Typical use case: *"Let me send my students a link to a rotation matrix pre-set to 45° so they can try other angles themselves."*

### 5.5 Non-Goals (Users We Are Not Serving)

- Children under 12 (no tailoring for younger pedagogy)
- Learners who want certifications or formal credentials
- Learners who explicitly want a structured course from zero-to-hero
- Enterprise training programs requiring compliance tracking or completion reports

---

## 6. Product Scope

### 6.1 In Scope for v2.0 (MoSCoW)

**Must have**
- A library of ~30 interactive playgrounds across 4 domains (Algorithms, Mathematics, Machine Learning, Deep Learning)
- The Input → Compute → Viz architecture codified in `@numlab/playground`
- URL-serializable state on every playground (shareable links)
- Browse page with tag filtering and fuzzy search
- Home page with hero demos and recently-visited row
- Collapsible Explain / Try-in-code / Check-yourself drawers per playground
- Responsive design for tablet and desktop (view-only on mobile acceptable)
- GitHub-backed contribution workflow with playground validation
- MIT license (code), CC BY-SA license (content)

**Should have**
- Embed mode — playgrounds iframe-embeddable on any site with state preserved
- "Fork this state" button to copy URL and customize
- Dark mode support
- Auto-generated playground thumbnails for browse cards
- Keyboard shortcuts for power users

**Could have**
- Semantic search across playground titles and explainers
- Anonymous analytics-driven "popular playgrounds" sorting
- Related-playgrounds strip at bottom of each playground (soft suggestions only)
- Discord community integration
- Tutorial overlay for first-time visitors (dismissible forever)

**Won't have (v2.0)**
- Learning paths, progressions, or prerequisite graphs
- Streaks, completion tracking, or user progress
- Accounts or logins
- Quiz scoring or tracking
- Video or audio narration
- Certifications or badges
- Paid tier
- Native mobile apps
- Real-time collaboration

### 6.2 Content Coverage Plan

Tighter and more focused than v1.0. Fewer, better, each one a clear concept-in-a-box.

| Domain           | v2.0 playgrounds | Example titles                                        |
|------------------|------------------|-------------------------------------------------------|
| Mathematics      | 10               | Matrix multiply · Transform plane · Determinant · Dot product · Vector projection · Eigenvector · Basis change · Cross product · Complex multiply · Fourier slider |
| Algorithms       | 10               | Sort race · Quicksort step · Merge step · BFS vs DFS · A* pathfind · Heapify · Binary search · Hash collision · Tree balancer · Recursion unwinder |
| Machine Learning | 6                | Gradient descent · k-means · Linear regression · Logistic boundary · PCA projection · Decision tree split |
| Deep Learning    | 4                | Paint-and-train · Activation shaper · Convolution kernel · Attention heatmap |
| **Total**        | **30**           |                                                        |

(v1.0 planned 53 lessons; the reduced count reflects the tighter scope per unit — each playground is smaller in content surface but deeper in interactivity.)

### 6.3 Content Difficulty

v1.0 used Beginner / Intermediate / Advanced tags tied to a progression. v2.0 drops difficulty labeling entirely. Each playground is built to be approachable from first touch — if it needs prerequisite concepts, the Explain drawer links (not gates) the learner to the relevant other playground.

---

## 7. Success Metrics

### 7.1 Product Metrics (first 6 months post-launch)

- 15,000+ unique visitors per month
- Average session: **3+ playground visits** (replaces "session duration")
- **60%+ playground interaction rate** — percentage of visitors who change at least one input, not just view passively (new metric; replaces "lesson completion rate")
- 2,000+ GitHub stars
- 15+ external contributors with merged playground PRs

### 7.2 Quality Metrics

- Lighthouse performance score greater than 92 on playground pages
- **Input-change-to-paint latency under 16ms** on mid-range hardware (new, replaces generic "time to interactive" as the canonical responsiveness measure)
- Zero tracking or analytics services that violate user privacy
- Every playground reviewed by at least one other contributor before merge

### 7.3 Community Metrics

- PR review cycle under 7 days median
- Active Discord or equivalent with 500+ members
- 5+ recurring contributors (multiple merged PRs)

### 7.4 Anti-Metrics (What We Will Not Optimize For)

- **Time-on-site.** If a learner understands a concept in 45 seconds and leaves, that is a win.
- **Page views per session.** We do not want to juice pageviews.
- **Account signup rate.** Accounts don't exist.
- **Streak retention.** Streaks don't exist.
- **Completion rate.** "Completion" is not a concept in NumLab v2.0.

The absence of these metrics is deliberate. The moment we measure time-on-site we start designing to pad it. We refuse.

---

## 8. Competitive Landscape

### 8.1 Direct Competitors

**Visualgo.net** — Algorithm-only, no input manipulation, dated UX. NumLab differentiates by breadth + manipulation + modern design.

**Brilliant.org** — Paid, course-structured, narrow topics. NumLab differentiates by free + playground-only + open.

**3Blue1Brown** — Beautiful videos, zero interactivity. NumLab is a complement, not a competitor: *"after the video, come play with it."*

**Tensorflow Playground / Distill.pub / Observable notebooks** — Closest in spirit. But they are one-offs or author-driven, not a curated library. NumLab is *the library those things would live in.*

### 8.2 Indirect Competitors

Khan Academy, freeCodeCamp, Coursera, YouTube tutorials, university lectures. These mostly use text + video formats and do not prioritize interactive manipulation.

### 8.3 Positioning Statement

> NumLab.io is to CS/math intuition what Desmos is to graphing — a free, web-native, interactive toolbox where understanding happens by touching, not by reading.

---

## 9. Roadmap

### Phase 1 — Foundation (Months 1–2)

Repository setup. Design system frozen at v1.0 aesthetic (intentionally — see §10). Build `@numlab/playground` package (the `definePlayground` factory + build-time validation). Build 5 reference playgrounds across domains: matrix multiply, sort race, paint-and-train, A* pathfind, gradient descent. Deploy preview infrastructure. Write `CONTRIBUTING.md` and `PLAYGROUND-AUTHORING.md`.

### Phase 2 — Library Buildout (Months 3–4)

Expand to 20 playgrounds. Onboard first 3–5 external contributors. Build browse page with tag filters and search. Build home page with hero demos + recent row. Implement URL state serialization and "fork this state" button.

### Phase 3 — Public Beta (Month 5)

Soft launch to developer communities (HN, r/programming, Twitter, math-Twitter, ML-Twitter). Gather feedback. Fix critical issues. Reach 25 playgrounds.

### Phase 4 — v2.0 Launch (Month 6)

Full public launch. Hit 30-playground target. Press outreach. Embed-mode shipped. Dark mode shipped. Polish pass.

### Phase 5 — Sustain & Grow (Months 7–12)

Scale to 60+ playgrounds via community contributions. Auto-thumbnail pipeline. Explore playground chaining carefully (see Open Question #3 in SYSTEM-DESIGN-v2 §13). Mobile edit-mode exploration. Keep the product discipline — resist feature creep toward progression or gamification.

---

## 10. Design Continuity (Important)

The visual design theme established in `DESIGN-ELEMENTS.md` v1.0 — **Quiet · Warm · Developer-native**, the pastel accent palette (sky, peach, sage, lilac, gold), Inter + JetBrains Mono typography, the off-white paper background, the hand-drawn-adjacent pastel feel — is **preserved in full** for v2.0.

The pivot is about **what the product does**, not **how it looks**. The existing prototype HTML files (`home-visual.html`, `neural-visual.html`, `algo-race.html`, `menu-browse.html`) are already the v2.0 aesthetic. No visual redesign is planned.

`DESIGN-ELEMENTS.md` has been updated to v2.0 to remove references to the (now non-existent) learning path elements — step markers, progress pills, lock icons — and to add new patterns specific to playgrounds (drawer affordances, editable cell styling, shareable-state chip). All color tokens, type scale, spacing, motion curves, and voice/tone principles are carried over unchanged.

---

## 11. Risks & Mitigations

### 11.1 Pedagogical Risks

**Risk:** Removing progression means some learners will flail without guidance.
**Mitigation:** Every playground has an Explain drawer (one tap away) and optionally links to related playgrounds at the bottom. We are removing forced paths, not guidance. Teachers and self-learners who want structure can build it on top (via blog posts, curated lists, embedded playgrounds).

**Risk:** Without quizzes-as-gates, we can't verify understanding.
**Mitigation:** Understanding-verification was never NumLab's job — it is the learner's. We provide the optional self-check drawer for those who want it, without the dark pattern of gating.

### 11.2 Technical Risks

**Risk:** 16ms input-to-paint budget is hard to hit for complex playgrounds (neural networks, large graphs).
**Mitigation:** The `compute` / `step` split in the architecture handles this — heavy computations run on `requestAnimationFrame` or in a Web Worker, not synchronously on input change. Every new playground's perf is measured on merge.

**Risk:** Pyodide bundle size hurts load performance.
**Mitigation:** Pyodide is lazy-loaded only when the code drawer is opened. Since the code drawer is optional and collapsed by default, most sessions never pay the cost.

**Risk:** URL-serializable state hits URL length limits for large playgrounds.
**Mitigation:** State is compressed (LZ-string) before base64 encoding. For edge cases exceeding ~2KB URL, fall back to short-code hash + local storage snapshot. Document this boundary in author guidelines.

### 11.3 Content Risks

**Risk:** Contributor-authored playgrounds vary wildly in quality.
**Mitigation:** Strict PR review checklist. Playground template repo with lint rules. Visual QA on preview deploys before merge. We would rather ship 30 excellent playgrounds than 300 mediocre ones.

**Risk:** A concept doesn't lend itself to the playground format.
**Mitigation:** That is fine. If a topic cannot be a manipulable toy, it does not belong on NumLab. Acknowledging this boundary is part of product discipline.

### 11.4 Brand Risk

**Risk:** The name "NumLab" is shared with other entities (NumLabs AI consulting, The Number Lab math PD, etc.). ".io" provides distinction but not protection.
**Mitigation:** Same as v1.0 — consult IP attorney before formal trademark filing, register `numlab.dev` and `numlab.app` defensively, document differentiated positioning, be prepared to rebrand before large scale if needed.

### 11.5 Sustainability Risks

**Risk:** Project stalls due to maintainer burnout.
**Mitigation:** Multiple maintainers from day one. Async-first contribution culture. No single point of failure in review or deploy pipeline.

**Risk:** Hosting costs grow with traffic.
**Mitigation:** Static-first architecture minimizes server cost. Vercel free tier covers initial scale. OpenCollective for cost-sharing if needed.

---

## 12. Licensing & Governance

### 12.1 Licensing

- **Code:** MIT License — maximum freedom, compatible with virtually any downstream use.
- **Content (playground configs, explainers, images):** Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA) — derivative works remain open.

### 12.2 Governance

Core team of 2–3 maintainers with merge rights. Every PR requires at least one maintainer review. Major structural changes (architecture, design system) require RFC process with public comment period.

External contributors are credited in the playground file itself (author field) and on the NumLab contributor page. No CLA beyond standard GitHub Terms.

### 12.3 Community Code of Conduct

Standard Contributor Covenant 2.1. Zero tolerance for harassment. Maintainers reserve the right to block contributors who violate the Code of Conduct.

---

## 13. Why This Will Work

Three reasons we are confident v2.0 is the right direction:

1. **The prototypes already work.** The existing HTML files in this repo (`home-visual.html`, `neural-visual.html`, `algo-race.html`) are essentially v2.0 playgrounds. They already delight. The shift to v2.0 is mostly about *removing* the structure around them, not building new things.

2. **The format is self-reinforcing.** A teacher who sends a URL with pre-filled state to students becomes a distribution engine. A blog post embedding a playground drives the same. Every shareable configuration is a marketing asset.

3. **The discipline is the differentiator.** Every competitor is adding more course structure, more progression theater, more engagement mechanics. NumLab is the only platform with the discipline to say: **we are just toys, and we are proud of it.**

---

## 14. Summary

NumLab.io v2.0 is a curated, open-source library of interactive playgrounds for computer science and mathematics. No lessons. No paths. No progression. No accounts. Just toys that teach by being touched.

The product reduces to one sentence:

> *Matrix multiplication is not a chapter. It is a toy. Here it is.*
