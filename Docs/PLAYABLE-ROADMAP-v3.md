# NumLab.io — Playground Roadmap v3
## Full Domain Expansion · 60 Playgrounds Total

**Generated:** 2026-04-23
**Based on:** PLAYABLE.md (3 shipped) · PROJECT-PROPOSAL v2.0
**New in v3:** Engineering 🟤 · Financial 🟡 domains added · All domains expanded to 10 each

---

## 0. TL;DR — Domain Overview

| Domain | Color Token | Count | Shipped | Remaining |
|---|---|:---:|:---:|:---:|
| 🔵 Mathematics | `sky` | 10 | 2 | 8 |
| 🟠 Algorithms | `peach` | 10 | 1 | 9 |
| 🟣 Machine Learning | `lilac` | 10 | 0 | 10 |
| 🟣 Deep Learning | `lilac` | 10 | 0 | 10 |
| 🟤 Engineering *(new)* | `sage` | 10 | 0 | 10 |
| 🟡 Financial *(new)* | `gold` | 10 | 0 | 10 |
| **Total** | | **60** | **3** | **57** |

> **Color note:** Engineering ใช้ `--sage` (เขียว = physical / real-world output) · Financial ใช้ `--gold` (ทอง = value / market) — ทั้งคู่ยัง available ใน design token เดิม ไม่ต้องเพิ่ม token ใหม่

---

## 1. 🔵 Mathematics `sky`

> *Shipped: 2 · Planned: 8 more*

| # | Title | Slug | Tagline | Tags | Featured | Pattern |
|---|---|---|---|---|:---:|---|
| ✅ | Matrix Multiplication | `matrix/multiply` | Edit A and B. Watch A×B compute, cell by cell. | `linear-algebra` `matrix` | ⭐ | compute |
| ✅ | Linear Transformation | `geometry/linear-transform` | Drag the basis vectors. Watch every point in the plane follow. | `transformation` `vector` | — | compute |
| ⏳ | Dot Product | `vector/dot-product` | Two vectors, one number. See what projection really means. | `vector` `projection` | — | compute |
| ⏳ | Cross Product | `vector/cross-product` | Pull two 3D vectors apart. The perpendicular area appears. | `vector` `3d` | — | compute |
| ⏳ | Determinant Explorer | `matrix/determinant` | Squeeze, flip, and scale a 2×2 grid. Watch det track the area. | `linear-algebra` `geometry` | — | compute |
| ⏳ | Eigenvalue Visualizer | `matrix/eigenvalue` | Find the vectors a matrix refuses to rotate — only scales. | `linear-algebra` `eigenvalue` | ⭐ | compute |
| ⏳ | Fourier Slider | `signals/fourier-slider` | Add sine waves together. Build any waveform from harmonics. | `signals` `wave` | ⭐ | compute |
| ⏳ | Complex Multiplication | `complex/multiply` | Multiply two complex numbers on the plane. Rotate and scale. | `complex` `rotation` | — | compute |
| ⏳ | Basis Change | `matrix/basis-change` | Pick a new coordinate system. Watch every vector re-express itself. | `linear-algebra` `transformation` | — | compute |
| ⏳ | Vector Projection | `vector/projection` | Shadow one vector onto another. See scalar vs vector projection live. | `vector` `geometry` | — | compute |

### Playground Specs (New Mathematics)

---

#### 1.1 Dot Product `vector/dot-product`

**Tagline:** Two vectors, one number. See what projection really means.

**What you can do:**
- ลาก **vector A** (sky) และ **vector B** (peach) บน canvas 320×320
- แสดง **dot product = |A||B|cos θ** พร้อม numeric breakdown
- Projection animation: เส้น dashed แสดง shadow ของ A ลงบน B
- **Angle panel** แสดง θ เป็น degrees + radian พร้อม arc
- Sign indicator: sage = positive (angle < 90°) · peach = negative (angle > 90°) · text-tertiary = 0 (perpendicular)
- Keyboard: `Tab` focus handle, `Arrow` ±1 pixel, `Shift+Arrow` ±0.25

**Drawers:**
- ✅ Explain (geometric meaning of dot product, projection concept)
- ✅ Try in code (NumPy `np.dot`)
- ✅ Check yourself (2 คำถาม — perpendicular vectors + commutative property)

---

#### 1.2 Cross Product `vector/cross-product`

**Tagline:** Pull two 3D vectors apart. The perpendicular area appears.

**What you can do:**
- Input vector A (x,y,z) และ B (x,y,z) ผ่าน 6 numeric inputs
- **3D canvas** (isometric projection) แสดง A, B, และผลลัพธ์ C = A×B (sage)
- **Parallelogram** เติมสี sage แสดง area = |C|
- Right-hand rule indicator: animation thumb ขึ้น/ลง ตาม orientation
- Magnitude panel: `|A×B| = N` พร้อม unit vector `ĉ`
- Swap A↔B button → C กลับทิศ (peach) แสดง anticommutativity

**Drawers:**
- ✅ Explain (right-hand rule, area interpretation)
- ✅ Try in code (NumPy `np.cross`)
- ❌ Check yourself

---

#### 1.3 Determinant Explorer `matrix/determinant`

**Tagline:** Squeeze, flip, and scale a 2×2 grid. Watch det track the area.

**What you can do:**
- แก้ค่า matrix 2×2 ผ่าน cell editors (เหมือน Matrix Multiply)
- Grid background แสดง unit square → transformed parallelogram
- **det = ad - bc** แสดง formula substitution real-time
- Area fill: sage = det > 0 · peach = det < 0 (flipped) · outline only = det = 0
- Singular matrix warning เมื่อ det = 0 (pulse animation บน det display)
- Preset buttons: Identity / Rotation 45° / Shear / Zero

**Drawers:**
- ✅ Explain (area scaling, orientation, singular matrices)
- ✅ Try in code (NumPy `np.linalg.det`)
- ✅ Check yourself (2 คำถาม)

---

#### 1.4 Eigenvalue Visualizer `matrix/eigenvalue` `featured`

**Tagline:** Find the vectors a matrix refuses to rotate — only scales.

**What you can do:**
- Input 2×2 matrix ผ่าน cell editors
- Canvas แสดง eigenvectors (sky, peach) ในรูป arrows จาก origin
- คลิก "Apply Transform" → arrows อื่นหมุน แต่ eigenvectors scale in-place
- **λ₁, λ₂ panel** แสดง eigenvalue พร้อม characteristic polynomial `det(A - λI) = 0`
- Complex eigenvalue mode: แสดง spiral pattern เมื่อ eigenvalues เป็น complex conjugates
- Preset: Rotation / Reflection / Shear / Diagonal

**Drawers:**
- ✅ Explain (definition, characteristic polynomial, intuition)
- ✅ Try in code (NumPy `np.linalg.eig`)
- ✅ Check yourself

---

#### 1.5 Fourier Slider `signals/fourier-slider` `featured`

**Tagline:** Add sine waves together. Build any waveform from harmonics.

**What you can do:**
- **5 harmonic sliders** — แต่ละตัวปรับ amplitude (0–1) และ phase (0–2π) ผ่าน dual-range input
- Output waveform แสดง sum แบบ real-time
- Toggle แต่ละ harmonic on/off ด้วย click บน legend
- Preset targets: Square wave / Sawtooth / Triangle → เห็น Gibbs phenomenon
- **Frequency spectrum bar chart** (mini) แสดง amplitude ของแต่ละ harmonic

**Drawers:**
- ✅ Explain (Fourier series, harmonics, convergence)
- ✅ Try in code (NumPy FFT)
- ✅ Check yourself

---

#### 1.6 Complex Multiplication `complex/multiply`

**Tagline:** Multiply two complex numbers on the plane. Rotate and scale.

**What you can do:**
- Input z₁ = a + bi และ z₂ = c + di ผ่าน numeric inputs (หรือ drag บน Argand plane)
- แสดง z₁ · z₂ = result พร้อม polar form `r∠θ`
- Animation: z₂ rotate z₁ ด้วย angle arg(z₂) และ scale ด้วย |z₂|
- **Unit circle mode** — lock |z₂| = 1 เห็น pure rotation
- Arc แสดงมุม arg(z₁) · arg(z₂) · arg(z₁·z₂)

**Drawers:**
- ✅ Explain (polar form, rotation interpretation)
- ✅ Try in code (Python complex literals)
- ❌ Check yourself

---

#### 1.7 Basis Change `matrix/basis-change`

**Tagline:** Pick a new coordinate system. Watch every vector re-express itself.

**What you can do:**
- **Standard basis** (x̂, ŷ) แสดงเป็น reference grid สีเทา
- Drag **new basis vectors** e₁ (sky) · e₂ (peach) เพื่อกำหนด coordinate system ใหม่
- Input vector v ใน standard coords → แสดง v ใน new basis แบบ live
- **Change-of-basis matrix** P แสดงค่า real-time พร้อม formula `v' = P⁻¹v`
- Toggle: "show both grids" / "show new grid only"

**Drawers:**
- ✅ Explain (what a basis is, change-of-basis formula)
- ✅ Try in code
- ❌ Check yourself

---

#### 1.8 Vector Projection `vector/projection`

**Tagline:** Shadow one vector onto another. See scalar vs vector projection live.

**What you can do:**
- Drag vectors **u** (sky) และ **v** (peach) บน canvas
- Dashed line แสดง perpendicular component (สี sage)
- **Scalar projection** `comp_v(u) = u·v/|v|` แสดงตัวเลขและ sign
- **Vector projection** `proj_v(u)` แสดงเป็น solid arrow (gold)
- Toggle "unit vector mode" — lock |v| = 1

**Drawers:**
- ✅ Explain (scalar vs vector projection, geometric meaning)
- ✅ Try in code
- ✅ Check yourself

---

## 2. 🟠 Algorithms `peach`

> *Shipped: 1 · Planned: 9 more*

| # | Title | Slug | Tagline | Tags | Featured | Pattern |
|---|---|---|---|:---:|:---:|---|
| ✅ | Bubble Sort | `sorting/bubble-step` | Step through bubble sort one comparison at a time. | `sorting` `comparison` | ⭐ | step |
| ⏳ | Sort Race | `sorting/race` | Bubble, Insertion, Quick, Merge. Same array, four bars live. | `sorting` `comparison` | ⭐ | step |
| ⏳ | Quicksort Step | `sorting/quicksort-step` | Choose a pivot. Watch partition split the array. | `sorting` `divide-conquer` | — | step |
| ⏳ | Merge Sort Step | `sorting/merge-step` | Split. Sort halves. Merge back. See recursion unwind. | `sorting` `recursion` | — | step |
| ⏳ | BFS vs DFS | `graph/bfs-dfs` | Same graph. Two strategies. Watch frontiers expand differently. | `graph` `traversal` | ⭐ | step |
| ⏳ | A* Pathfinder | `graph/astar` | Drop start and end. Watch the heuristic find the shortest path. | `graph` `pathfinding` | ⭐ | step |
| ⏳ | Binary Search | `search/binary` | Shrink the search window. Guess fewer times than you think. | `search` `divide-conquer` | — | step |
| ⏳ | Heapify | `tree/heapify` | Push and pop. Watch the heap re-balance after every move. | `tree` `heap` | — | step |
| ⏳ | Hash Collision | `search/hash-collision` | Type a key. See where it lands — and what happens when two collide. | `hash` `collision` | — | compute |
| ⏳ | Recursion Unwinder | `tree/recursion-unwind` | Call a recursive function. Watch the call stack grow and shrink. | `recursion` `stack` | — | step |

### Playground Specs (New Algorithms)

---

#### 2.1 Sort Race `sorting/race` `featured`

**Tagline:** Bubble, Insertion, Quick, Merge. Same array, four bars live.

**What you can do:**
- Input array (default 16 elements) แชร์กันทุก algorithm
- **4 panels side-by-side** — แต่ละ panel รัน algorithm ของตัวเองแบบ independent
- Speed control: slow / normal / fast (sync ทุก panel)
- **Live stats per panel:** `compares` · `swaps` · `time elapsed (ms)`
- Winner badge (gold) เมื่อ panel แรกเสร็จ — losers continue จนจบ
- Bar color: peach = comparing · sage = sorted · default = unsorted

**Drawers:**
- ✅ Explain (Big-O comparison table)
- ❌ Try in code
- ❌ Check yourself

---

#### 2.2 Quicksort Step `sorting/quicksort-step`

**Tagline:** Choose a pivot. Watch partition split the array.

**What you can do:**
- Input array ผ่าน edit row
- Step-by-step หรือ auto-play
- **Pivot** highlight ด้วย gold · left partition = sky-bg · right partition = peach-bg
- Recursion depth counter ด้านบน
- Toggle pivot strategy: First / Last / Median-of-3 / Random
- **Recursion tree** mini-viz ด้านล่าง แสดงการ split

**Drawers:**
- ✅ Explain (partition logic, pivot choice impact, worst-case O(n²))
- ✅ Try in code
- ✅ Check yourself

---

#### 2.3 Merge Sort Step `sorting/merge-step`

**Tagline:** Split. Sort halves. Merge back. See recursion unwind.

**What you can do:**
- Input array (default 8 elements)
- Tree visualization แสดง split → sorted sublists → merge
- Step controls: forward · back · play/pause
- **Merge animation** — elements slide into sorted position (Framer Motion layout)
- Color: sky = left half · peach = right half · sage = merged result

**Drawers:**
- ✅ Explain (divide and conquer, stability, O(n log n))
- ✅ Try in code
- ❌ Check yourself

---

#### 2.4 BFS vs DFS `graph/bfs-dfs` `featured`

**Tagline:** Same graph. Two strategies. Watch frontiers expand differently.

**What you can do:**
- Click to build graph (nodes + drag edges) หรือ load preset (grid / tree / random)
- Click source node → BFS fan (sky) · DFS fan (peach) expand พร้อมกัน side-by-side
- **Queue / Stack panel** แสดง data structure live ขณะ traverse
- Step-by-step หรือ auto-play
- Edge highlight: visited = filled · frontier = dashed · unvisited = default

**Drawers:**
- ✅ Explain (queue vs stack intuition, when each wins)
- ✅ Try in code (Python deque / recursion)
- ✅ Check yourself

---

#### 2.5 A* Pathfinder `graph/astar` `featured`

**Tagline:** Drop start and end. Watch the heuristic find the shortest path.

**What you can do:**
- Grid canvas 20×20 — click to toggle walls, drag start/end nodes
- A* animates step-by-step: open set (sky) · closed set (sage) · final path (gold)
- **f = g + h panel** แสดงค่าของ node ที่ถูก hover
- Toggle heuristic: Manhattan / Euclidean / Zero (= Dijkstra)
- Speed slider 4 ระดับ
- Clear walls button · Random maze button (recursive division)

**Drawers:**
- ✅ Explain (g, h, f explained visually; why heuristic matters)
- ✅ Try in code
- ✅ Check yourself

---

#### 2.6 Binary Search `search/binary`

**Tagline:** Shrink the search window. Guess fewer times than you think.

**What you can do:**
- Sorted array แสดงเป็น numbered blocks
- Input target → step through: ไฮไลต์ mid (gold) · ครึ่งที่ตัดออก (surface-2) · window ที่เหลือ (sky-bg)
- **Step counter + log₂(n) max steps** แสดงเสมอ
- "Try random target" button
- Compare with Linear Search side-by-side (optional toggle)

**Drawers:**
- ✅ Explain (O(log n) intuition, sorted precondition)
- ✅ Try in code
- ✅ Check yourself

---

#### 2.7 Heapify `tree/heapify`

**Tagline:** Push and pop. Watch the heap re-balance after every move.

**What you can do:**
- Interactive binary tree visual — push value ผ่าน input
- **Sift-up** animation เมื่อ push · **Sift-down** animation เมื่อ pop
- Toggle: Min-Heap / Max-Heap
- Array representation แสดงคู่กัน (index mapping เห็นชัด)
- Color: new node = gold · swapping = peach · settled = default

**Drawers:**
- ✅ Explain (heap property, O(log n) operations, heap sort preview)
- ✅ Try in code (Python `heapq`)
- ❌ Check yourself

---

#### 2.8 Hash Collision `search/hash-collision`

**Tagline:** Type a key. See where it lands — and what happens when two collide.

**What you can do:**
- Hash table ขนาด N (default 8) แสดงเป็น slot grid
- Type key → hash function animate → slot highlight
- Collision resolution toggle: Chaining / Open Addressing (Linear Probing)
- **Load factor meter** — warning เมื่อ > 0.75 (peach)
- Resize animation เมื่อ rehash (expand to 2×)
- Preset colliders: ชุดค่าที่ชน guaranteed เพื่อ demo worst case

**Drawers:**
- ✅ Explain (hash function, collision strategies, load factor)
- ✅ Try in code (Python dict internals)
- ❌ Check yourself

---

#### 2.9 Recursion Unwinder `tree/recursion-unwind`

**Tagline:** Call a recursive function. Watch the call stack grow and shrink.

**What you can do:**
- เลือก function: Factorial / Fibonacci / Tower of Hanoi / Binary Search
- Input n → call stack แสดงเป็น stack panels ที่ push/pop
- **Active frame** highlight (gold) · returned frame (sage) · pending frame (sky-bg)
- Step forward / backward through every call
- Side panel แสดง return value ไหลกลับขึ้น call stack

**Drawers:**
- ✅ Explain (base case, recursive case, stack frame)
- ✅ Try in code
- ✅ Check yourself

---

## 3. 🟣 Machine Learning `lilac`

> *Shipped: 0 · Planned: 10*

| # | Title | Slug | Tagline | Tags | Featured | Pattern |
|---|---|---|---|:---:|:---:|---|
| ⏳ | Gradient Descent | `ml/gradient-descent` | Click on the loss surface. Adjust learning rate. Watch it roll downhill. | `optimization` `loss` | ⭐ | step |
| ⏳ | K-Means Cluster | `ml/kmeans` | Drop points. Set K. Watch centroids migrate to equilibrium. | `clustering` `unsupervised` | ⭐ | step |
| ⏳ | Linear Regression | `ml/linear-regression` | Drag data points. See the best-fit line chase them. | `regression` `supervised` | — | compute |
| ⏳ | Logistic Boundary | `ml/logistic-boundary` | Move two classes apart. Watch the sigmoid decision line shift. | `classification` `sigmoid` | — | compute |
| ⏳ | PCA Projection | `ml/pca` | Rotate the data cloud. Find the axis of most variance. | `dimensionality` `variance` | — | compute |
| ⏳ | Decision Tree Split | `ml/decision-tree` | Set a threshold. Watch the Gini impurity drop with each split. | `tree` `classification` | — | step |
| ⏳ | Bias–Variance Tradeoff | `ml/bias-variance` | Slide model complexity. See underfitting vs overfitting live. | `generalization` `regularization` | ⭐ | compute |
| ⏳ | Feature Scaling | `ml/feature-scaling` | See how normalization and standardization reshape your data distribution. | `preprocessing` `normalization` | — | compute |
| ⏳ | Regularization (L1/L2) | `ml/regularization` | Add a penalty term. Watch coefficients shrink — or snap to zero. | `regularization` `lasso` | — | compute |
| ⏳ | Support Vector | `ml/svm-margin` | Slide support vectors. Maximize the margin between two classes. | `classification` `margin` | — | compute |

### Playground Specs (Machine Learning)

---

#### 3.1 Gradient Descent `ml/gradient-descent` `featured`

**Tagline:** Click on the loss surface. Adjust learning rate. Watch it roll downhill.

**What you can do:**
- 2D loss landscape (parabola หรือ Beale / Rosenbrock preset)
- **Click** เพื่อวาง starting point
- Play → ball เลื่อนตาม gradient step
- **Learning rate slider** (0.001 → 1.0) — เห็น overshoot เมื่อ rate สูง
- Momentum toggle (0 / 0.9) — เห็น difference ทันที
- Step counter · loss value · distance to minimum

**Drawers:**
- ✅ Explain (gradient, learning rate, local vs global minima)
- ✅ Try in code (PyTorch manual SGD)
- ✅ Check yourself

---

#### 3.2 K-Means Cluster `ml/kmeans` `featured`

**Tagline:** Drop points. Set K. Watch centroids migrate to equilibrium.

**What you can do:**
- Click canvas เพื่อ drop data points (หรือ load preset: blobs / rings / uniform)
- Set K (2–6) ผ่าน segmented chip
- Init strategy: Random / K-Means++ / Manual place
- Play step-by-step: assign → update → assign → …
- **Voronoi regions** fill ตาม cluster assignment (sky/peach/sage/lilac/gold)
- Inertia meter แสดง within-cluster variance per step

**Drawers:**
- ✅ Explain (algorithm steps, K selection, limitations)
- ✅ Try in code (sklearn)
- ✅ Check yourself

---

#### 3.3 Bias–Variance Tradeoff `ml/bias-variance` `featured`

**Tagline:** Slide model complexity. See underfitting vs overfitting live.

**What you can do:**
- Fixed noisy dataset (sine + noise) แสดงเป็น scatter
- **Polynomial degree slider** (1–12) → fit curve updates real-time
- Train error (sage) · Validation error (peach) · "True function" (dashed)
- Zones: underfit (sky-bg) · sweet spot (sage-bg) · overfit (peach-bg) — ตาม threshold
- Noise slider ปรับ variance ของ data

**Drawers:**
- ✅ Explain (bias-variance decomposition, the U-curve intuition)
- ✅ Try in code
- ✅ Check yourself

---

#### 3.4 Decision Tree Split `ml/decision-tree`

**Tagline:** Set a threshold. Watch the Gini impurity drop with each split.

**What you can do:**
- 2D scatter dataset (2 classes, 2 features)
- Drag split threshold line (vertical หรือ horizontal)
- **Gini impurity** แสดง per region + weighted sum real-time
- "Best split" button → animate line ไปตำแหน่ง optimal
- Grow tree 1 level ต่อ click, max depth 4

**Drawers:**
- ✅ Explain (Gini vs entropy, stopping criteria)
- ✅ Try in code (sklearn DecisionTreeClassifier)
- ❌ Check yourself

---

#### 3.5 Feature Scaling `ml/feature-scaling`

**Tagline:** See how normalization and standardization reshape your data distribution.

**What you can do:**
- Input 2-feature dataset (หรือ load preset: income vs age, etc.)
- Toggle: Original / Min-Max Normalization / Z-Score Standardization / Robust Scaling
- **Before/After scatter** แสดงคู่กัน
- Distribution histogram ด้านล่างแต่ละ feature
- Effect preview: แสดงว่า KNN distance เปลี่ยนอย่างไรหลัง scale

**Drawers:**
- ✅ Explain (when to use each method, effect on distance-based models)
- ✅ Try in code (sklearn StandardScaler)
- ❌ Check yourself

---

## 4. 🟣 Deep Learning `lilac`

> *Shipped: 0 · Planned: 10*

| # | Title | Slug | Tagline | Tags | Featured | Pattern |
|---|---|---|---|:---:|:---:|---|
| ⏳ | Paint & Train | `dl/paint-train` | Draw a dataset. Tune the network. Watch loss drop. | `classification` `training` | ⭐ | step |
| ⏳ | Activation Shaper | `dl/activation` | Slide through ReLU, Sigmoid, Tanh. See how they reshape a signal. | `activation` `function` | — | compute |
| ⏳ | Convolution Kernel | `dl/convolution` | Pick a kernel. Drag it across an image. Watch features emerge. | `cnn` `filter` | ⭐ | step |
| ⏳ | Attention Heatmap | `dl/attention` | Input a sentence. See which tokens attend to which. | `attention` `transformer` | ⭐ | compute |
| ⏳ | Backprop Step | `dl/backprop` | Forward pass a tiny network. Reverse it. Watch gradients flow back. | `backpropagation` `gradient` | ⭐ | step |
| ⏳ | Neuron Activation | `dl/neuron` | Twist weights and bias on a single neuron. See the decision boundary shift. | `perceptron` `weights` | — | compute |
| ⏳ | Dropout Visualizer | `dl/dropout` | Randomly kill neurons. See how the network learns to be robust. | `regularization` `dropout` | — | step |
| ⏳ | Batch Normalization | `dl/batch-norm` | Toggle batch norm on/off. See how layer distributions stabilize. | `normalization` `training` | — | compute |
| ⏳ | Embedding Space | `dl/embedding` | Project word vectors into 2D. Drag to explore analogies. | `nlp` `embedding` | — | compute |
| ⏳ | Loss Landscape | `dl/loss-landscape` | Wander through a neural network's loss surface in 3D. | `optimization` `loss` | — | compute |

### Playground Specs (Deep Learning)

---

#### 4.1 Backprop Step `dl/backprop` `featured`

**Tagline:** Forward pass a tiny network. Reverse it. Watch gradients flow back.

**What you can do:**
- Tiny network: 2 inputs → 2 hidden → 1 output (fully configurable weights)
- **Forward pass** step: activation values flow left → right (sky fill)
- **Backward pass** step: gradient values flow right → left (peach fill)
- Each edge label แสดง weight · gradient · Δweight
- Loss function selector: MSE / Cross-Entropy
- Learning rate input → preview ว่า weights จะ update เป็นอะไร

**Drawers:**
- ✅ Explain (chain rule intuition, why gradients flow backward)
- ✅ Try in code (PyTorch autograd)
- ✅ Check yourself

---

#### 4.2 Convolution Kernel `dl/convolution` `featured`

**Tagline:** Pick a kernel. Drag it across an image. Watch features emerge.

**What you can do:**
- Load image (preset: edge pattern / face / text) หรือ draw pixel art 16×16
- เลือก kernel (3×3): Edge / Blur / Sharpen / Emboss / Custom
- **Drag kernel** across input image → output pixel คำนวณ real-time พร้อม formula
- Side-by-side: input | output แสดง value heatmap
- Custom kernel: แก้ค่าทุก cell ได้ real-time

**Drawers:**
- ✅ Explain (convolution definition, why CNNs use it)
- ✅ Try in code (scipy.signal.convolve2d)
- ✅ Check yourself

---

#### 4.3 Attention Heatmap `dl/attention` `featured`

**Tagline:** Input a sentence. See which tokens attend to which.

**What you can do:**
- Input sentence (default: "The cat sat on the mat")
- **Attention matrix** แสดงเป็น heatmap (sky = high attention · surface-2 = low)
- Click token → ไฮไลต์ row ของ token นั้นทั้งหมด
- Head selector (1–4 heads) — เห็นว่า different heads attend ต่างกัน
- Preset sentences ที่แสดง interesting patterns (coreference, syntax)

**Drawers:**
- ✅ Explain (Q, K, V intuition, softmax over dot products)
- ❌ Try in code
- ❌ Check yourself

---

#### 4.4 Neuron Activation `dl/neuron`

**Tagline:** Twist weights and bias on a single neuron. See the decision boundary shift.

**What you can do:**
- Single neuron รับ 2 inputs (x₁, x₂)
- 3 sliders: w₁ · w₂ · bias
- 2D heatmap แสดง output ของ neuron ทุก point ใน input space
- Toggle activation: ReLU / Sigmoid / Tanh / Linear
- Formula live: `output = σ(w₁x₁ + w₂x₂ + b)` พร้อม substituted values

**Drawers:**
- ✅ Explain (weighted sum, bias, activation function role)
- ✅ Try in code
- ✅ Check yourself

---

## 5. 🟤 Engineering `sage` *(New Domain)*

> *Shipped: 0 · Planned: 10*
> **Domain color:** `--sage` / `--sage-bg` — สื่อถึง physical output, real-world systems, precision

| # | Title | Slug | Tagline | Tags | Featured | Pattern |
|---|---|---|---|:---:|:---:|---|
| ⏳ | Ohm's Law Explorer | `circuits/ohms-law` | Adjust V, I, or R. See the triangle close itself. | `circuits` `electricity` | — | compute |
| ⏳ | RC Circuit Charge | `circuits/rc-charge` | Release the switch. Watch the capacitor fill up exponentially. | `circuits` `calculus` | ⭐ | step |
| ⏳ | Force & Acceleration | `mechanics/newton-second` | Push a block. See F = ma play out in real numbers. | `mechanics` `newton` | — | compute |
| ⏳ | Projectile Motion | `mechanics/projectile` | Set angle and speed. Watch the parabola unfold. | `mechanics` `kinematics` | ⭐ | step |
| ⏳ | Simple Harmonic Motion | `mechanics/shm` | Pull a spring. Release. See position, velocity, and energy oscillate. | `oscillation` `energy` | ⭐ | step |
| ⏳ | Beam Bending | `structures/beam-bending` | Apply a load. See where the beam deflects most. | `structures` `stress` | — | compute |
| ⏳ | Signal Sampling | `signals/sampling` | Pick a frequency. See aliasing appear when you undersample. | `signals` `nyquist` | ⭐ | compute |
| ⏳ | PID Controller | `control/pid` | Tune P, I, D gains. Watch the system settle — or oscillate. | `control` `feedback` | ⭐ | step |
| ⏳ | Heat Diffusion | `thermal/heat-diffusion` | Heat one end of a rod. Watch temperature spread over time. | `thermal` `pde` | — | step |
| ⏳ | Logic Gate Builder | `digital/logic-gates` | Wire AND, OR, NOT, XOR. Build any boolean expression. | `digital` `boolean` | — | compute |

### Playground Specs (Engineering)

---

#### 5.1 RC Circuit Charge `circuits/rc-charge` `featured`

**Tagline:** Release the switch. Watch the capacitor fill up exponentially.

**What you can do:**
- Sliders: R (Ω) · C (μF) · V_source (V)
- **Switch toggle** → capacitor เริ่ม charge
- Real-time graph: V_c(t) = V(1 − e^(−t/RC)) · I(t) ลดลง
- **τ (time constant)** marker บน graph — เห็น 63.2% rule
- Current arrow animation บน circuit diagram
- Toggle: Charge mode / Discharge mode

**Drawers:**
- ✅ Explain (time constant τ = RC, exponential growth/decay)
- ✅ Try in code (Python numerical ODE)
- ✅ Check yourself

---

#### 5.2 Projectile Motion `mechanics/projectile` `featured`

**Tagline:** Set angle and speed. Watch the parabola unfold.

**What you can do:**
- Sliders: initial speed (m/s) · angle (°) · gravity (m/s² — เปลี่ยนเป็น Moon/Mars ได้)
- **Animate launch** — path traces in real-time พร้อม velocity vector arrow
- Key stats: max height · range · time of flight
- **Decompose panel**: v_x (constant, sky) · v_y (changing, peach) แสดง separately
- Toggle air resistance (drag coefficient slider)

**Drawers:**
- ✅ Explain (kinematic equations, independence of components)
- ✅ Try in code
- ✅ Check yourself

---

#### 5.3 Simple Harmonic Motion `mechanics/shm` `featured`

**Tagline:** Pull a spring. Release. See position, velocity, and energy oscillate.

**What you can do:**
- Drag mass บน vertical spring
- Release → animate: position x(t) · velocity v(t) · acceleration a(t) live graphs (3 overlaid)
- Energy bar: KE (peach) · PE (sky) · Total (sage) — constant sum แสดง energy conservation
- Sliders: mass (kg) · spring constant k · damping coefficient b
- Toggle: underdamped / critically damped / overdamped mode

**Drawers:**
- ✅ Explain (ω = √(k/m), energy exchange, damping)
- ✅ Try in code
- ✅ Check yourself

---

#### 5.4 PID Controller `control/pid` `featured`

**Tagline:** Tune P, I, D gains. Watch the system settle — or oscillate.

**What you can do:**
- **Setpoint** = horizontal target line (drag to move)
- System response curve animates real-time ขณะ tune
- 3 sliders: Kp · Ki · Kd (log scale)
- Metrics: overshoot % · rise time · settling time · steady-state error
- Presets: Underdamped / Overdamped / Critically damped / Unstable (เพื่อเห็น oscillation)
- Plant model selector: First-order / Second-order

**Drawers:**
- ✅ Explain (P = present error, I = accumulated, D = rate of change)
- ✅ Try in code (Python control library)
- ✅ Check yourself

---

#### 5.5 Signal Sampling `signals/sampling` `featured`

**Tagline:** Pick a frequency. See aliasing appear when you undersample.

**What you can do:**
- Input signal: sine wave, frequency slider (1–20 Hz)
- **Sample rate slider** — ลดจนต่ำกว่า Nyquist (2× frequency) → aliasing เกิด
- Original signal (dashed sage) · Sampled points (dots) · Reconstructed signal (sky)
- **Nyquist line** แสดง minimum safe sample rate
- Aliased frequency display: "perceived as X Hz"

**Drawers:**
- ✅ Explain (Nyquist theorem, aliasing, anti-aliasing)
- ✅ Try in code
- ✅ Check yourself

---

#### 5.6 Heat Diffusion `thermal/heat-diffusion`

**Tagline:** Heat one end of a rod. Watch temperature spread over time.

**What you can do:**
- 1D rod แสดงเป็น color heatmap (cool = sky-bg · hot = peach → red)
- Click ends เพื่อ set boundary temperature
- Play → temperature diffuses ตาม heat equation ∂T/∂t = α∂²T/∂x²
- **α (thermal diffusivity)** slider — material presets: Copper / Steel / Wood
- Temperature vs position graph อัปเดต real-time

**Drawers:**
- ✅ Explain (heat equation, boundary conditions, steady state)
- ✅ Try in code (NumPy finite difference)
- ❌ Check yourself

---

#### 5.7 Logic Gate Builder `digital/logic-gates`

**Tagline:** Wire AND, OR, NOT, XOR. Build any boolean expression.

**What you can do:**
- Drag gates จาก palette: AND / OR / NOT / NAND / NOR / XOR
- Connect ด้วย wires (drag output → input)
- Toggle input switches A, B, C (true/false)
- Output shows TRUE (sage) / FALSE (peach) — propagate real-time
- **Truth table** auto-generate สำหรับ circuit ที่ build
- Preset challenges: Half Adder / Full Adder / SR Latch

**Drawers:**
- ✅ Explain (boolean algebra, gate universality)
- ✅ Try in code (Python bitwise)
- ✅ Check yourself

---

#### 5.8 Ohm's Law Explorer `circuits/ohms-law`

**Tagline:** Adjust V, I, or R. See the triangle close itself.

**What you can do:**
- 3 numeric inputs: V (Volts) · I (Amperes) · R (Ohms)
- แก้ 2 ค่า → ค่าที่ 3 คำนวณ auto (highlighted sage)
- **Visual triangle** V = IR — ส่วนที่คำนวณเปลี่ยน color
- Power P = VI แสดง real-time พร้อม unit (W / mW / kW auto-scale)
- Preset scenarios: LED circuit / phone charger / house appliance

**Drawers:**
- ✅ Explain (Ohm's law, voltage/current/resistance relationship)
- ✅ Try in code
- ✅ Check yourself

---

#### 5.9 Force & Acceleration `mechanics/newton-second`

**Tagline:** Push a block. See F = ma play out in real numbers.

**What you can do:**
- Block บน frictionless surface (toggle friction μ)
- **Force arrows** — drag เพื่อ add multiple forces (net force แสดง resultant)
- Sliders: mass (kg) · each force magnitude
- Real-time: net F · acceleration a · velocity graph (step-play)
- Free body diagram auto-update

**Drawers:**
- ✅ Explain (Newton's 2nd Law, superposition of forces)
- ✅ Try in code
- ✅ Check yourself

---

#### 5.10 Beam Bending `structures/beam-bending`

**Tagline:** Apply a load. See where the beam deflects most.

**What you can do:**
- Beam แสดง horizontal — click เพื่อ place point loads
- Support type: Simply supported / Cantilever / Fixed-fixed
- **Bending moment diagram** (peach) · **Shear force diagram** (sky) อัปเดต real-time
- Deflection curve แสดง (exaggerated scale, adjustable)
- Max stress · Max deflection panel พร้อม location marker

**Drawers:**
- ✅ Explain (bending moment, shear force, Euler-Bernoulli beam theory)
- ❌ Try in code
- ❌ Check yourself

---

## 6. 🟡 Financial `gold` *(New Domain)*

> *Shipped: 0 · Planned: 10*
> **Domain color:** `--gold` / `--gold-bg` — สื่อถึง value, market, time-value of money

| # | Title | Slug | Tagline | Tags | Featured | Pattern |
|---|---|---|---|:---:|:---:|---|
| ⏳ | Compound Interest | `finance/compound-interest` | Add time. See money grow faster than you expect. | `interest` `time-value` | ⭐ | compute |
| ⏳ | Loan Amortization | `finance/amortization` | Input a loan. See exactly how much goes to interest each month. | `loan` `interest` | ⭐ | compute |
| ⏳ | NPV & IRR | `finance/npv-irr` | Edit cash flows. See present value shrink with discounting. | `valuation` `dcf` | ⭐ | compute |
| ⏳ | Portfolio Frontier | `finance/efficient-frontier` | Mix two risky assets. Trace the efficient frontier. | `portfolio` `risk-return` | ⭐ | compute |
| ⏳ | Option Payoff | `finance/option-payoff` | Set strike and premium. See your P&L at expiry. | `options` `derivatives` | — | compute |
| ⏳ | Black-Scholes Viz | `finance/black-scholes` | Slide volatility and time. Watch the option price surface shift. | `options` `pricing` | — | compute |
| ⏳ | Dollar-Cost Average | `finance/dca` | Invest fixed amount monthly into a volatile asset. See DCA smooth the ride. | `investing` `strategy` | — | step |
| ⏳ | Risk & Return | `finance/risk-return` | Plot assets by volatility and expected return. See the Sharpe ratio move. | `portfolio` `sharpe` | — | compute |
| ⏳ | Bond Duration | `finance/bond-duration` | Change yield. See how bond price and duration respond. | `bonds` `fixed-income` | — | compute |
| ⏳ | Monte Carlo Returns | `finance/monte-carlo` | Simulate 1000 portfolio paths. See the cone of uncertainty widen. | `simulation` `risk` | ⭐ | step |

### Playground Specs (Financial)

---

#### 6.1 Compound Interest `finance/compound-interest` `featured`

**Tagline:** Add time. See money grow faster than you expect.

**What you can do:**
- Sliders: Principal (฿/$/€) · Annual rate (%) · Years · Compounding frequency (annual/monthly/daily/continuous)
- **Growth chart** — Simple interest (dashed sage) vs Compound interest (solid gold)
- Final value display + total interest earned
- "Rule of 72" callout panel: แสดงปีที่ double โดยอัตโนมัติ
- Compare button: เปรียบ 2 rate side-by-side

**Drawers:**
- ✅ Explain (compounding effect, frequency impact, Rule of 72)
- ✅ Try in code (Python)
- ✅ Check yourself

---

#### 6.2 Loan Amortization `finance/amortization` `featured`

**Tagline:** Input a loan. See exactly how much goes to interest each month.

**What you can do:**
- Inputs: Loan amount · Annual interest rate · Term (months)
- **Stacked bar chart per month** — interest portion (peach) vs principal portion (sage)
- Cumulative chart: total paid vs loan balance over time
- Click any month → breakdown panel แสดง exact values
- Extra payment slider → เห็น payoff date เลื่อน + interest saved

**Drawers:**
- ✅ Explain (amortization formula, front-loaded interest, prepayment effect)
- ✅ Try in code
- ✅ Check yourself

---

#### 6.3 NPV & IRR `finance/npv-irr` `featured`

**Tagline:** Edit cash flows. See present value shrink with discounting.

**What you can do:**
- Input up to 8 cash flow periods ผ่าน editable timeline (negative = outflow, peach / positive = inflow, sage)
- **Discount rate slider** (0–30%) → each future cash flow shrinks ตาม PV factor
- NPV display: สี sage ถ้า positive · peach ถ้า negative
- **IRR** คำนวณ auto (Newton-Raphson) แสดงเป็น % พร้อม explanation
- NPV vs Discount Rate curve แสดง break-even rate

**Drawers:**
- ✅ Explain (time value of money, discounting, NPV decision rule)
- ✅ Try in code (NumPy npv/irr)
- ✅ Check yourself

---

#### 6.4 Portfolio Frontier `finance/efficient-frontier` `featured`

**Tagline:** Mix two risky assets. Trace the efficient frontier.

**What you can do:**
- Input Asset A: expected return % · std dev %
- Input Asset B: expected return % · std dev %
- **Correlation slider** (−1 to +1)
- Portfolio allocation slider (0% A → 100% A)
- **Risk-return scatter** traces the frontier curve (gold) as allocation changes
- Min-variance portfolio marker (sage dot) · Current portfolio (gold dot)
- Diversification benefit display: "You save X% risk vs all-in A"

**Drawers:**
- ✅ Explain (diversification, correlation effect, efficient frontier concept)
- ✅ Try in code
- ✅ Check yourself

---

#### 6.5 Option Payoff `finance/option-payoff`

**Tagline:** Set strike and premium. See your P&L at expiry.

**What you can do:**
- เลือก strategy: Long Call / Long Put / Short Call / Short Put / Covered Call / Protective Put
- Inputs: Strike price · Premium · Current price
- **Payoff diagram** — P&L vs spot price at expiry
- Break-even price marker + annotation
- Add second leg → see spread payoff (Bull Call / Bear Put)
- Toggle: Payoff at expiry / Current value (before expiry)

**Drawers:**
- ✅ Explain (call vs put, intrinsic value, break-even)
- ✅ Try in code
- ❌ Check yourself

---

#### 6.6 Monte Carlo Returns `finance/monte-carlo` `featured`

**Tagline:** Simulate 1000 portfolio paths. See the cone of uncertainty widen.

**What you can do:**
- Inputs: Initial investment · Annual return μ (%) · Volatility σ (%) · Years
- **Run 1000 simulations** → paths แสดงเป็น spaghetti chart (gold opacity 0.05)
- **Percentile bands**: 10th (peach) · 50th (gold) · 90th (sage)
- Final value distribution histogram ด้านขวา
- Probability display: "X% chance your money doubles" · "Y% chance of loss"
- Seed button: rerandomize

**Drawers:**
- ✅ Explain (Monte Carlo method, log-normal returns, uncertainty cone)
- ✅ Try in code (NumPy random)
- ✅ Check yourself

---

#### 6.7 Dollar-Cost Average `finance/dca`

**Tagline:** Invest fixed amount monthly into a volatile asset. See DCA smooth the ride.

**What you can do:**
- Price series: load preset (volatile / trending / crash-recovery) หรือ draw manually
- DCA: fixed monthly investment amount
- Lump sum: same total invested on day 1
- Chart: portfolio value (DCA gold · Lump sum sage) · average cost basis (dashed)
- Stats: total invested · final value · return % for each strategy

**Drawers:**
- ✅ Explain (DCA mechanics, average cost basis, when DCA wins/loses)
- ✅ Try in code
- ❌ Check yourself

---

#### 6.8 Black-Scholes Viz `finance/black-scholes`

**Tagline:** Slide volatility and time. Watch the option price surface shift.

**What you can do:**
- Inputs: S (spot) · K (strike) · r (risk-free rate) · T (time) · σ (volatility)
- **Call & Put price** display real-time
- **Greeks panel**: Δ Delta · Γ Gamma · θ Theta · ν Vega · ρ Rho
- 2D plot: option price vs spot price at current params
- Slider animation: watch price surface shift as σ or T changes

**Drawers:**
- ✅ Explain (Black-Scholes assumptions, what each Greek measures)
- ❌ Try in code
- ❌ Check yourself

---

#### 6.9 Risk & Return `finance/risk-return`

**Tagline:** Plot assets by volatility and expected return. See the Sharpe ratio move.

**What you can do:**
- 6 preset assets plotted (stocks/bonds/gold/cash/RE/crypto) — drag to reposition
- **Risk-free rate** slider → Capital Market Line (CML) rotates
- **Sharpe ratio** = (return − Rf) / σ แสดงต่อ asset เมื่อ hover
- Add custom asset ผ่าน input form
- Highlight "best Sharpe" asset (gold dot + label)

**Drawers:**
- ✅ Explain (risk-return tradeoff, Sharpe ratio, CML)
- ✅ Try in code
- ❌ Check yourself

---

#### 6.10 Bond Duration `finance/bond-duration`

**Tagline:** Change yield. See how bond price and duration respond.

**What you can do:**
- Inputs: Face value · Coupon rate · Maturity (years) · Market yield
- **Bond price** คำนวณจาก discounted cash flows
- Cash flow timeline แสดงเป็น bar chart (coupon = sage · face = gold)
- **Duration** (Macaulay + Modified) แสดง + weighted average formula
- Yield slider → price moves inverse (เห็น convexity curve)
- Duration as "center of mass" visualization บน timeline

**Drawers:**
- ✅ Explain (duration as interest rate sensitivity, convexity)
- ✅ Try in code
- ✅ Check yourself

---

## 7. Full Coverage Summary

| Domain | Color | Playable | Planned | Total | Coverage |
|---|---|:---:|:---:|:---:|:---:|
| 🔵 Mathematics | `sky` | 2 | 8 | 10 | 20% |
| 🟠 Algorithms | `peach` | 1 | 9 | 10 | 10% |
| 🟣 Machine Learning | `lilac` | 0 | 10 | 10 | 0% |
| 🟣 Deep Learning | `lilac` | 0 | 10 | 10 | 0% |
| 🟤 Engineering *(new)* | `sage` | 0 | 10 | 10 | 0% |
| 🟡 Financial *(new)* | `gold` | 0 | 10 | 10 | 0% |
| **Total** | | **3** | **57** | **60** | **5%** |

---

## 8. Phase Plan (Updated)

| Phase | Target | Playgrounds |
|---|---|---|
| Phase 1 *(current)* | 5 reference | Matrix Multiply ✅ · Sort Race ⏳ · Paint & Train ⏳ · A* Pathfind ⏳ · Gradient Descent ⏳ |
| Phase 2 | 20 playgrounds | +5 Math · +4 Algo · +3 ML · +2 DL · +3 Engineering · +3 Financial |
| Phase 3 | 40 playgrounds | +4 each domain |
| Phase 4 | 60 playgrounds | Complete all domains |

---

## 9. New Domain Design Notes

### 🟤 Engineering — Implementation Notes
- ใช้ **sage** (`--sage` / `--sage-bg`) เป็น domain color — ยังไม่มี domain อื่นใช้ sage เป็น primary
- Physical simulations ส่วนใหญ่ใช้ pattern `step` (time-based animation)
- ต้องการ **unit system toggle** (SI / Imperial) สำหรับ mechanics playgrounds
- Beam bending และ Heat diffusion ต้องการ numerical solver (Runge-Kutta / finite difference) ใน compute layer

### 🟡 Financial — Implementation Notes
- ใช้ **gold** (`--gold` / `--gold-bg`) เป็น domain color — ปัจจุบัน gold ใช้แค่ "featured badge"
  → ต้องเพิ่ม filter chip `<span class="dot gold">` ใน browse page
- Currency locale: default USD · toggle THB / EUR ใน settings (หรือ per-playground input)
- Monte Carlo และ simulation playgrounds ต้องใช้ Web Workers เพื่อไม่บล็อก main thread
- Disclaimer micro-copy: *"For educational purposes only. Not financial advice."* ใส่ด้านล่าง stage ของทุก Financial playground

---

*Auto-generated · 60 playgrounds planned · 3/60 playable · NumLab.io v3 Roadmap*
