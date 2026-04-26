# NumLab.io — Playable Playgrounds Report

**Generated:** 2026-04-23
**Source:** `content/**/*.playground.tsx` (build-validated)
**Target:** 30 playgrounds · **Currently playable:** 3

---

## 0. TL;DR

ตอนนี้โปรเจกต์มี playground ที่ **เล่นได้จริง 3 อัน** จากเป้าหมาย 30 อัน — ครอบคลุม 2 จาก 4 domains

| Domain | Count | Playgrounds |
|---|:---:|---|
| 🔵 Mathematics (sky) | 2 | Matrix Multiplication, Linear Transformation |
| 🟠 Algorithms (peach) | 1 | Bubble Sort |
| 🟣 Machine Learning (lilac) | 0 | — |
| 🟣 Deep Learning (lilac) | 0 | — |
| **Total** | **3** | |

ทั้ง 3 ตัว **pass validation** (slug, schema, compute <8ms) และ pre-rendered เป็น static HTML ที่ build time

---

## 1. 🔵 Mathematics

### 1.1 Matrix Multiplication `featured`

| Property | Value |
|---|---|
| **Slug** | `matrix/multiply` |
| **URL** | `/play/matrix/multiply` |
| **File** | `content/matrix/multiply.playground.tsx` |
| **Pattern** | compute (pure, synchronous) |
| **Tags** | `linear-algebra` · `matrix` |
| **Featured** | ✅ ใช่ (แสดงบน home + browse ลำดับต้น) |

**Tagline:** Edit A and B. Watch A×B compute, cell by cell.

**What you can do:**
- แก้ค่าใน matrix A (2×2) และ B (2×2) ได้อย่างอิสระ รองรับ decimal / negative / empty (interim)
- Keyboard navigation: `Tab` / `Enter` เลื่อน cell, `↑/↓` ปรับ ±1, `Shift+↑/↓` ปรับ ±0.1
- ปุ่ม **Clear** ล้างทุก cell เป็น 0
- ปุ่ม **Random** สุ่มค่า integer ช่วง -5 ถึง +5
- **Hover result cell** C[i][j] — highlight row i ของ A (peach) + column j ของ B (sky) พร้อมสมการ dot product เช่น `C[1][0] = 3×5 + 4×7 = 43` (ค่า A = peach-dark, B = sky-dark, result = sage)
- **Flash animation** เมื่อ value ใน C เปลี่ยน (scale pulse 200ms)

**Drawers:**
- ✅ Explain (2 ย่อหน้าอธิบาย rule of matrix multiplication)
- ✅ Try in code (Python / NumPy equivalent)
- ✅ Check yourself (2 คำถาม — shape rule + associativity)

---

### 1.2 Linear Transformation

| Property | Value |
|---|---|
| **Slug** | `geometry/linear-transform` |
| **URL** | `/play/geometry/linear-transform` |
| **File** | `content/geometry/linear-transform.playground.tsx` |
| **Pattern** | compute (pure, synchronous) |
| **Tags** | `transformation` · `vector` |
| **Featured** | ❌ |

**Tagline:** Drag the basis vectors. Watch every point in the plane follow.

**What you can do:**
- ลาก **î (i-hat, peach)** และ **ĵ (j-hat, sky)** บน coordinate plane 320×320
- Basis vector labels: `î` peach italic, `ĵ` sky italic (offset จากปลาย arrow)
- Keyboard: `Tab` focus each handle, `Arrow` keys ±1, `Shift+Arrow` ±0.25
- Touch support — drag บน tablet/mobile ได้
- **Live transformation matrix** แสดงค่า `[iHat.x jHat.x / iHat.y jHat.y]` update real-time
- **Determinant panel** แสดงค่า `det = N` + sign-colored:
  - sage = positive (orientation preserved)
  - peach = negative (orientation flipped)
  - text-tertiary = 0 (collapsed to line/point)
- **Parallelogram** แสดง area = |det| เป็น filled polygon (sage หรือ peach background ตาม sign)
- **Sample point v = (1,1)** แสดงทั้ง original (dashed grey arrow จาก origin) และ transformed v′ (solid sage arrow)
  - Formula substitution: `v' = iHat · vₓ + jHat · vᵧ` พร้อม numeric values

**Drawers:**
- ✅ Explain (about basis vectors, linear transformations)
- ❌ Try in code
- ❌ Check yourself

---

## 2. 🟠 Algorithms

### 2.1 Bubble Sort `featured`

| Property | Value |
|---|---|
| **Slug** | `sorting/bubble-step` |
| **URL** | `/play/sorting/bubble-step` |
| **File** | `content/sorting/bubble-step.playground.tsx` |
| **Pattern** | step (animated loop) |
| **Tags** | `sorting` · `comparison` |
| **Featured** | ✅ ใช่ |

**Tagline:** Step through bubble sort one comparison at a time.

**What you can do:**
- **Edit array values** (default: 9 ตัว `[5, 2, 8, 1, 9, 3, 7, 4, 6]`) ใน input row
- **Play / Pause / Reset** buttons
- **Speed control** — segmented chip group:
  - `slow` = 400ms/step (default — เห็น compare/swap ชัด)
  - `normal` = 150ms/step
  - `fast` = 40ms/step
- **Live stat pills** top-right ของ output zone:
  - `compares N` (tabular-nums)
  - `swaps N` (tabular-nums)
- **Color-coded bars:**
  - **Peach** = กำลัง compare อยู่ตอนนี้
  - **Sage** = sorted แล้ว (last i elements — final position)
  - Default text = ยัง unsorted
- **Swap animation** — bar ที่สลับ arc upward 550ms ease-bounce (Framer Motion `layout`)
- **Legend** อธิบายสี เต็มใต้ stage

**Drawers:**
- ✅ Explain (how bubble sort works, O(n²) complexity note)
- ❌ Try in code
- ❌ Check yourself

---

## 3. Coverage vs Roadmap

ดูใน `Docs/PLAYGROUNDS.md` สำหรับ roadmap เต็ม (30 playgrounds) · ตัวเลขสรุป:

| Domain | Playable Now | Planned | Coverage |
|---|:---:|:---:|:---:|
| Mathematics | **2** | 10 | 20% |
| Algorithms | **1** | 10 | 10% |
| Machine Learning | 0 | 6 | 0% |
| Deep Learning | 0 | 4 | 0% |
| **Total** | **3** | **30** | **10%** |

### Phase 1 Reference Set (จาก PROJECT-PROPOSAL §9)

Phase 1 target คือ 5 reference playgrounds ครอบคลุมทุก domain:

| # | Reference playground | Status |
|---|---|---|
| 1 | Matrix Multiply | ✅ shipped |
| 2 | Sort Race | ⏳ Bubble Sort ชิพแล้ว แต่ยังไม่ full race |
| 3 | Paint & Train | ❌ not started |
| 4 | A\* Pathfind | ❌ not started |
| 5 | Gradient Descent | ❌ not started |

**Progress:** 1.5 / 5 Phase 1 targets = 30%

---

## 4. Technical Quality Gate

ทั้ง 3 playgrounds ผ่าน contract ครบ:

| Check | matrix/multiply | sorting/bubble-step | geometry/linear-transform |
|---|:---:|:---:|:---:|
| Slug matches file path | ✅ | ✅ | ✅ |
| `stateSchema.parse(initialState)` | ✅ | ✅ | ✅ |
| `compute(initialState)` / `step.init(initialState)` < 8ms | ✅ | ✅ | ✅ |
| JSON-serializable state | ✅ | ✅ | ✅ |
| Pure compute (no side effects) | ✅ | ✅ | ✅ |
| Keyboard accessible | ✅ | ✅ | ✅ |
| `prefers-reduced-motion` respected | ✅ | ✅ | ✅ |
| Pre-rendered static HTML at build | ✅ | ✅ | ✅ |

`npm run validate` → **3/3 playgrounds valid**

---

## 5. Try It Now

```bash
cd D:\Dev\NumLab
npm install         # if not yet
npm run dev         # → http://localhost:3000

# Or production preview
npm run build
npm start           # → http://localhost:3000
```

Direct links to each:
- http://localhost:3000/play/matrix/multiply
- http://localhost:3000/play/sorting/bubble-step
- http://localhost:3000/play/geometry/linear-transform

หรือเข้า `/browse` เพื่อดูทั้งหมดในมุม grid

---

*Auto-generated against current `content/` tree · 3/30 playable · aligned with PROJECT-PROPOSAL v2.0 Phase 1 target*
