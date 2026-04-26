export type PlaygroundMeta = {
  title: string;
  tagline: string;
  intro?: string;
  /** HowToPlay steps — translated action + effect (icon stays from config) */
  steps?: { action: string; effect: string }[];
  /** HowToPlay "what to notice" bullets */
  notice?: string[];
  /** Preset labels + descriptions — index-matched with playground.presets */
  presets?: { label: string; description?: string }[];
};

export const enPlayground: Record<string, PlaygroundMeta> = {
  // ── Mathematics ─────────────────────────────────────────────────────────────
  'matrix/multiply': {
    title: 'Matrix Multiplication',
    tagline: 'Edit A and B. Watch A×B compute, cell by cell.',
    intro: 'Matrix multiplication combines rows of A with columns of B. Each output cell is a single dot product.',
  },
  'geometry/linear-transform': {
    title: 'Linear Transformation',
    tagline: 'Drag the basis vectors. Watch every point in the plane follow.',
    intro: 'Drag the basis vectors i-hat and j-hat. Every point in the plane follows the same linear rules.',
  },
  'vector/dot-product': {
    title: 'Dot Product',
    tagline: 'Two vectors, one number. See what projection really means.',
    intro: 'Two vectors, one number. The dot product measures how much two directions align.',
  },
  'matrix/determinant': {
    title: 'Determinant Explorer',
    tagline: 'Squeeze, flip, and scale a 2×2 grid. Watch det track the area.',
    intro: 'The determinant measures how a matrix scales area. Positive preserves orientation; negative flips it.',
  },
  'vector/cross-product': {
    title: 'Cross Product',
    tagline: 'Pull two 3D vectors apart. The perpendicular area appears.',
    intro: 'Two 3D vectors produce a third one perpendicular to both. The right-hand rule determines its direction.',
  },
  'matrix/eigenvalue': {
    title: 'Eigenvalue Visualizer',
    tagline: 'Find the vectors a matrix refuses to rotate — only scales.',
    intro: 'Eigenvectors are directions a matrix only scales — never rotates. This playground lets you find those special axes.',
  },
  'signals/fourier-slider': {
    title: 'Fourier Slider',
    tagline: 'Add sine waves together. Build any waveform from harmonics.',
    intro: 'Add sine waves together to build any waveform. Every periodic signal is a sum of harmonics.',
  },
  'complex/multiply': {
    title: 'Complex Multiplication',
    tagline: 'Multiply two complex numbers on the plane. Rotate and scale.',
    intro: 'Multiplying complex numbers rotates and scales in the plane. Polar form makes this geometric view exact.',
  },
  'matrix/basis-change': {
    title: 'Basis Change',
    tagline: 'Pick a new coordinate system. Watch every vector re-express itself.',
    intro: 'A vector exists independently of coordinates. Change the basis and watch the same vector get expressed differently.',
  },
  'vector/projection': {
    title: 'Vector Projection',
    tagline: 'Shadow one vector onto another. See scalar vs vector projection live.',
    intro: 'Project one vector onto another to find its shadow. Scalar and vector projection show two views of the same idea.',
  },

  // ── Algorithms ───────────────────────────────────────────────────────────────
  'sorting/bubble-step': {
    title: 'Bubble Sort',
    tagline: 'Step through bubble sort one comparison at a time.',
    intro: 'Bubble sort compares adjacent pairs and swaps when out of order. Simple but O(n²).',
  },
  'sorting/race': {
    title: 'Sort Race',
    tagline: 'Bubble, Insertion, Quick, Merge. Same array, four bars live.',
    intro: 'Four algorithms race the same array. Watch how different strategies finish at different times.',
  },
  'sorting/quicksort-step': {
    title: 'Quicksort Step',
    tagline: 'Choose a pivot. Watch partition split the array.',
    intro: 'Quicksort picks a pivot and partitions. Divide and conquer in action.',
  },
  'sorting/merge-step': {
    title: 'Merge Sort Step',
    tagline: 'Split. Sort halves. Merge back. See recursion unwind.',
    intro: 'Split until single elements, then merge back in sorted order. O(n log n) guaranteed.',
  },
  'graph/bfs-dfs': {
    title: 'BFS vs DFS',
    tagline: 'Same graph. Two strategies. Watch frontiers expand differently.',
    intro: 'Same graph, two strategies. BFS explores layer by layer; DFS dives deep first.',
  },
  'graph/astar': {
    title: 'A* Pathfinder',
    tagline: 'Drop start and end. Watch the heuristic find the shortest path.',
    intro: 'Drop start and end. A* uses a heuristic to find the shortest path fast.',
  },
  'search/binary': {
    title: 'Binary Search',
    tagline: 'Shrink the search window. Guess fewer times than you think.',
    intro: 'Sorted array, halve the search window each step. Log₂(n) guesses max.',
  },
  'tree/heapify': {
    title: 'Heapify',
    tagline: 'Push and pop. Watch the heap re-balance after every move.',
    intro: 'Heap maintains min or max at root. Push bubbles up; pop sifts down.',
  },
  'search/hash-collision': {
    title: 'Hash Collision',
    tagline: 'Type a key. See where it lands — and what happens when two collide.',
    intro: 'Hash maps route keys to slots. When two keys collide, the strategy determines what happens.',
  },
  'tree/recursion-unwind': {
    title: 'Recursion Unwinder',
    tagline: 'Call a recursive function. Watch the call stack grow and shrink.',
    intro: 'Recursion pushes frames onto a stack. Returning unwinds them back up.',
  },

  // ── Machine Learning ─────────────────────────────────────────────────────────
  'ml/gradient-descent': {
    title: 'Gradient Descent',
    tagline: 'Click on the loss surface. Adjust learning rate. Watch it roll downhill.',
    intro: 'Click a starting point on the loss surface. Watch the ball roll downhill following the gradient.',
  },
  'ml/kmeans': {
    title: 'K-Means Cluster',
    tagline: 'Drop points. Set K. Watch centroids migrate to equilibrium.',
    intro: 'Drop points on the canvas, set K clusters. Watch centroids migrate until they balance.',
  },
  'ml/linear-regression': {
    title: 'Linear Regression',
    tagline: 'Drag data points. See the best-fit line chase them.',
    intro: 'Drag data points on the scatter plot. The best-fit line updates instantly via OLS.',
  },
  'ml/logistic-boundary': {
    title: 'Logistic Boundary',
    tagline: 'Move two classes apart. Watch the sigmoid decision line shift.',
    intro: 'Two classes occupy the canvas. Logistic regression finds the dividing line via the sigmoid.',
  },
  'ml/pca': {
    title: 'PCA Projection',
    tagline: 'Rotate the data cloud. Find the axis of most variance.',
    intro: 'Drag points to reshape the data cloud. PCA finds the axis of maximum variance instantly.',
  },
  'ml/decision-tree': {
    title: 'Decision Tree Split',
    tagline: 'Set a threshold. Watch the Gini impurity drop with each split.',
    intro: 'Pick a split threshold. Gini impurity drops with each well-chosen axis-aligned cut.',
  },
  'ml/bias-variance': {
    title: 'Bias-Variance Tradeoff',
    tagline: 'Slide model complexity. See underfitting vs overfitting live.',
    intro: 'Slide polynomial degree to move between underfitting and overfitting. Watch train vs validation error diverge.',
  },
  'ml/feature-scaling': {
    title: 'Feature Scaling',
    tagline: 'See how normalization and standardization reshape your data distribution.',
    intro: 'Raw features have very different scales. Scaling makes distance-based models treat each feature fairly.',
  },
  'ml/regularization': {
    title: 'Regularization (L1/L2)',
    tagline: 'Add a penalty term. Watch coefficients shrink — or snap to zero.',
    intro: 'Add a penalty term to the loss function. Watch coefficients shrink — or Lasso snaps them to zero.',
  },
  'ml/svm-margin': {
    title: 'Support Vector',
    tagline: 'Slide support vectors. Maximize the margin between two classes.',
    intro: 'SVM maximizes the margin between two classes. The support vectors sit exactly on the margin edges.',
  },

  // ── Deep Learning ────────────────────────────────────────────────────────────
  'dl/activation': {
    title: 'Activation Shaper',
    tagline: 'Slide through ReLU, Sigmoid, Tanh. See how they reshape a signal.',
    intro: 'Pick an activation function. See its shape and derivative side-by-side.',
  },
  'dl/neuron': {
    title: 'Neuron Activation',
    tagline: 'Twist weights and bias on a single neuron. See the decision boundary shift.',
    intro: 'A single neuron draws a line through input space. Adjust weights to shift it.',
  },
  'dl/batch-norm': {
    title: 'Batch Normalization',
    tagline: 'Toggle batch norm on/off. See how layer distributions stabilize.',
    intro: 'Normalize layer outputs to stabilize training. See the distribution shift.',
  },
  'dl/embedding': {
    title: 'Embedding Space',
    tagline: 'Project word vectors into 2D. Drag to explore analogies.',
    intro: 'Words become vectors. Similar meanings cluster together in 2D space.',
  },
  'dl/loss-landscape': {
    title: 'Loss Landscape',
    tagline: "Wander through a neural network's loss surface in 2D.",
    intro: 'Wander a 2D loss surface. Click to set starting point, step to descend.',
  },
  'dl/attention': {
    title: 'Attention Heatmap',
    tagline: 'Input a sentence. See which tokens attend to which.',
    intro: 'Each token pays attention to others. Heatmap shows how much.',
  },
  'dl/convolution': {
    title: 'Convolution Kernel',
    tagline: 'Pick a kernel. Drag it across an image. Watch features emerge.',
    intro: 'Pick a kernel. Drag it across an image. Watch features emerge.',
  },
  'dl/backprop': {
    title: 'Backprop Step',
    tagline: 'Forward pass a tiny network. Reverse it. Watch gradients flow back.',
    intro: 'Forward pass computes output. Backward pass flows gradients back to update weights.',
  },
  'dl/dropout': {
    title: 'Dropout Visualizer',
    tagline: 'Randomly kill neurons. See how the network learns to be robust.',
    intro: 'Randomly silence neurons during training. Forces the network to be robust.',
  },
  'dl/paint-train': {
    title: 'Paint & Train',
    tagline: 'Draw a dataset. Tune the network. Watch loss drop.',
    intro: 'Draw your own dataset. Watch a small neural net learn to separate it.',
  },

  // ── Engineering ──────────────────────────────────────────────────────────────
  'circuits/ohms-law': {
    title: "Ohm's Law Explorer",
    tagline: 'Adjust V, I, or R. See the triangle close itself.',
    intro: 'Voltage equals current times resistance. Lock any two; the third is determined.',
  },
  'circuits/rc-charge': {
    title: 'RC Circuit Charge',
    tagline: 'Release the switch. Watch the capacitor fill up exponentially.',
    intro: 'Close the switch. The capacitor charges exponentially toward the source voltage.',
  },
  'mechanics/projectile': {
    title: 'Projectile Motion',
    tagline: 'Set angle and speed. Watch the parabola unfold.',
    intro: 'Launch at an angle. Watch the parabola unfold under gravity.',
  },
  'mechanics/newton-second': {
    title: 'Force & Acceleration',
    tagline: 'Push a block. See F = ma play out in real numbers.',
    intro: 'Push a block. F = ma plays out in real numbers.',
  },
  'mechanics/shm': {
    title: 'Simple Harmonic Motion',
    tagline: 'Pull a spring. Release. See position, velocity, and energy oscillate.',
    intro: 'Pull the spring. Release. Position, velocity, and energy oscillate.',
  },
  'structures/beam-bending': {
    title: 'Beam Bending',
    tagline: 'Apply a load. See where the beam deflects most.',
    intro: 'Apply a load. Beam deflects. Moment and shear diagrams update.',
  },
  'signals/sampling': {
    title: 'Signal Sampling',
    tagline: 'Pick a frequency. See aliasing appear when you undersample.',
    intro: 'Sample a signal too slowly, and aliasing disguises high frequencies as low ones.',
  },
  'control/pid': {
    title: 'PID Controller',
    tagline: 'Tune P, I, D gains. Watch the system settle — or oscillate.',
    intro: 'Tune three gains. The system responds — too little: lag. Too much: oscillate.',
  },
  'thermal/heat-diffusion': {
    title: 'Heat Diffusion',
    tagline: 'Heat one end of a rod. Watch temperature spread over time.',
    intro: 'Heat one end. Watch temperature diffuse through the rod over time.',
  },
  'digital/logic-gates': {
    title: 'Logic Gate Builder',
    tagline: 'Wire AND, OR, NOT, XOR. Build any boolean expression.',
    intro: 'Wire gates together. Toggle inputs. Truth table auto-updates.',
  },

  // ── Financial ────────────────────────────────────────────────────────────────
  'finance/compound-interest': {
    title: 'Compound Interest',
    tagline: 'Add time. See money grow faster than you expect.',
    intro: 'Money earning interest on interest. The growth accelerates with time.',
  },
  'finance/amortization': {
    title: 'Loan Amortization',
    tagline: 'Input a loan. See exactly how much goes to interest each month.',
    intro: 'Fixed-rate loan. Each payment splits between interest and principal — the ratio shifts month by month.',
  },
  'finance/npv-irr': {
    title: 'NPV & IRR',
    tagline: 'Edit cash flows. See present value shrink with discounting.',
    intro: 'Future cash flows are worth less today. Discounting to present value reveals whether a project creates or destroys value.',
  },
  'finance/efficient-frontier': {
    title: 'Portfolio Frontier',
    tagline: 'Mix two risky assets. Trace the efficient frontier.',
    intro: 'Mix two risky assets. Correlation shapes the risk-return frontier — lower correlation means more diversification benefit.',
  },
  'finance/option-payoff': {
    title: 'Option Payoff',
    tagline: 'Set strike and premium. See your P&L at expiry.',
    intro: 'Options give rights, not obligations. The payoff diagram shows your profit and loss at every possible stock price at expiry.',
  },
  'finance/black-scholes': {
    title: 'Black-Scholes Viz',
    tagline: 'Slide volatility and time. Watch the option price surface shift.',
    intro: 'The formula that priced the options market. Five inputs produce the theoretical call and put price, plus the Greeks.',
  },
  'finance/dca': {
    title: 'Dollar-Cost Average',
    tagline: 'Invest fixed amount monthly into a volatile asset. See DCA smooth the ride.',
    intro: 'Dollar-cost averaging invests the same fixed amount every period, regardless of price. Compare its outcome against putting all money in at once.',
  },
  'finance/risk-return': {
    title: 'Risk & Return',
    tagline: 'Plot assets by volatility and expected return. See the Sharpe ratio move.',
    intro: 'All investments trade off risk and return. The Sharpe ratio measures how much excess return you receive per unit of risk.',
  },
  'finance/bond-duration': {
    title: 'Bond Duration',
    tagline: 'Change yield. See how bond price and duration respond.',
    intro: 'Bond prices move opposite to yields. Duration measures how sensitive a bond is to interest rate changes.',
  },
  'finance/monte-carlo': {
    title: 'Monte Carlo Returns',
    tagline: 'Simulate 1000 portfolio paths. See the cone of uncertainty widen.',
    intro: 'Simulate 30 portfolio paths driven by Geometric Brownian Motion. The cone of outcomes widens as the time horizon extends.',
  },
};
