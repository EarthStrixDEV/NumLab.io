import React from 'react';
import { definePlayground, z } from '@numlab/playground';
// PaintPoint type only — no runtime import of client component
import { PaintTrainView } from './paint-train-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PaintPoint = { x: number; y: number; cls: 0 | 1 };

export type PaintTrainState = {
  points: PaintPoint[];
  hiddenSize: number;        // neurons in hidden layers [hiddenSize, hiddenSize]
  activation: 'sigmoid' | 'tanh' | 'relu';
  learningRate: number;
  isTraining: boolean;
  epoch: number;
  /** Network weights — flat array, rebuilt when hiddenSize changes */
  weights: number[];
  /** Random seed for weight init */
  initSeed: number;
};

export type BoundaryCell = { score: number };  // class-1 probability

export type PaintTrainResult = {
  loss: number;
  accuracy: number;
  /** 30×30 grid of class-1 probabilities for boundary visualization */
  boundary: BoundaryCell[][];
  epoch: number;
};

// ─── MLP utilities ────────────────────────────────────────────────────────────

function seededRand(seed: number): () => number {
  let s = (seed ^ 0xdeadbeef) >>> 0;
  return () => {
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s ^= s >>> 16;
    return (s >>> 0) / 0x100000000;
  };
}

function initWeights(hiddenSize: number, seed: number): number[] {
  const rng = seededRand(seed);
  // Architecture: [2, h, h, 1]
  // Layer 0: 2×h weights + h biases
  // Layer 1: h×h weights + h biases
  // Layer 2: h×1 weights + 1 bias
  const n = 2 * hiddenSize + hiddenSize + hiddenSize * hiddenSize + hiddenSize + hiddenSize + 1;
  // Xavier init
  return Array.from({ length: n }, () => (rng() * 2 - 1) * Math.sqrt(2 / hiddenSize));
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, x))));
}

function relu(x: number): number {
  return Math.max(0, x);
}

function tanh_(x: number): number {
  return Math.tanh(x);
}

type ActivFn = { fn: (x: number) => number; deriv: (z: number, a: number) => number };

function getActivation(name: PaintTrainState['activation']): ActivFn {
  if (name === 'relu') return { fn: relu, deriv: (z) => z > 0 ? 1 : 0 };
  if (name === 'tanh') return { fn: tanh_, deriv: (_, a) => 1 - a * a };
  return { fn: sigmoid, deriv: (_, a) => a * (1 - a) };
}

/**
 * Forward pass: 2 → hiddenSize → hiddenSize → 1 (sigmoid output)
 * Returns activations at each layer.
 */
function forward(
  x1: number, x2: number,
  weights: number[],
  hiddenSize: number,
  activ: ActivFn
): { layers: number[][][] } {
  // Decode weights
  let idx = 0;
  // Layer 0: input (2) → hidden (hiddenSize)
  const W0 = Array.from({ length: hiddenSize }, () =>
    [weights[idx++], weights[idx++]]
  );
  const b0 = Array.from({ length: hiddenSize }, () => weights[idx++]);

  // Layer 1: hidden → hidden
  const W1 = Array.from({ length: hiddenSize }, () =>
    Array.from({ length: hiddenSize }, () => weights[idx++])
  );
  const b1 = Array.from({ length: hiddenSize }, () => weights[idx++]);

  // Layer 2: hidden (hiddenSize) → 1
  const W2 = Array.from({ length: hiddenSize }, () => weights[idx++]);
  const b2 = weights[idx++];

  // Forward
  const h0z = W0.map((row, i) => row[0] * x1 + row[1] * x2 + b0[i]);
  const h0a = h0z.map(activ.fn);

  const h1z = W1.map((row, i) => row.reduce((s, w, j) => s + w * h0a[j], 0) + b1[i]);
  const h1a = h1z.map(activ.fn);

  const outZ = W2.reduce((s, w, j) => s + w * h1a[j], 0) + b2;
  const outA = sigmoid(outZ);

  return { layers: [[h0z, h0a], [h1z, h1a], [[outZ], [outA]]] };
}

function predict(x1: number, x2: number, weights: number[], hiddenSize: number, activ: ActivFn): number {
  const { layers } = forward(x1, x2, weights, hiddenSize, activ);
  return layers[2][1][0];
}

/**
 * One step of SGD on all points.
 * Returns updated weights and loss.
 */
function trainStep(
  points: PaintPoint[],
  weights: number[],
  hiddenSize: number,
  lr: number,
  activ: ActivFn
): { weights: number[]; loss: number } {
  if (points.length === 0) return { weights, loss: 0 };

  const grads = new Float64Array(weights.length);
  let totalLoss = 0;

  for (const pt of points) {
    const { layers } = forward(pt.x, pt.y, weights, hiddenSize, activ);
    const outA = layers[2][1][0];
    const outZ = layers[2][0][0];
    const h1a = layers[1][1];
    const h0a = layers[0][1];
    const h1z = layers[1][0];
    const h0z = layers[0][0];
    const target = pt.cls;

    // Cross-entropy loss
    const eps = 1e-7;
    totalLoss += -(target * Math.log(outA + eps) + (1 - target) * Math.log(1 - outA + eps));

    // Backward: output layer
    const dOut = outA - target;  // dL/dz_out for cross-entropy + sigmoid

    let idx = 0;
    const h = hiddenSize;

    // Layer 0 weights (2×h + h biases) — skip for now, do in order
    const W0_start = 0;
    idx = W0_start + h * 2 + h;  // skip past layer0
    const W1_start = idx;
    idx += h * h + h;
    const W2_start = idx;

    // Gradient for W2 (h weights + 1 bias)
    const dH1a = new Float64Array(h);
    for (let j = 0; j < h; j++) {
      grads[W2_start + j] += dOut * h1a[j];
      dH1a[j] = dOut * weights[W2_start + j];
    }
    grads[W2_start + h] += dOut;  // bias

    // Gradient for W1 (h×h + h biases)
    const dH0a = new Float64Array(h);
    for (let i = 0; i < h; i++) {
      const dH1z_i = dH1a[i] * activ.deriv(h1z[i], h1a[i]);
      for (let j = 0; j < h; j++) {
        grads[W1_start + i * h + j] += dH1z_i * h0a[j];
        dH0a[j] += dH1z_i * weights[W1_start + i * h + j];
      }
      grads[W1_start + h * h + i] += dH1z_i;  // bias
    }

    // Gradient for W0 (2×h + h biases)
    for (let i = 0; i < h; i++) {
      const dH0z_i = dH0a[i] * activ.deriv(h0z[i], h0a[i]);
      grads[W0_start + i * 2 + 0] += dH0z_i * pt.x;
      grads[W0_start + i * 2 + 1] += dH0z_i * pt.y;
      grads[W0_start + h * 2 + i] += dH0z_i;  // bias
    }
  }

  const n = points.length;
  const newWeights = weights.map((w, i) => w - lr * grads[i] / n);
  return { weights: newWeights, loss: totalLoss / n };
}

// ─── Compute (for snapshot display, no training step here) ───────────────────

const GRID_N = 14;

function computePaintTrain(state: PaintTrainState): PaintTrainResult {
  const { points, weights, hiddenSize, activation } = state;
  const h = hiddenSize;
  const activFn =
    activation === 'relu' ? relu : activation === 'tanh' ? tanh_ : sigmoid;

  // Decode weight offsets ONCE (was being rebuilt for every cell × every point)
  // Layout: W0 (h×2) | b0 (h) | W1 (h×h) | b1 (h) | W2 (h) | b2 (1)
  const W0_off = 0;
  const b0_off = W0_off + h * 2;
  const W1_off = b0_off + h;
  const b1_off = W1_off + h * h;
  const W2_off = b1_off + h;
  const b2_off = W2_off + h;

  // Reusable scratch buffers for hidden activations
  const h0a = new Float64Array(h);
  const h1a = new Float64Array(h);

  // Inline predict — no allocations, no intermediate matrix construction
  const predictFast = (x1: number, x2: number): number => {
    // Layer 0: input → h0
    for (let i = 0; i < h; i++) {
      const z =
        weights[W0_off + i * 2] * x1 +
        weights[W0_off + i * 2 + 1] * x2 +
        weights[b0_off + i];
      h0a[i] = activFn(z);
    }
    // Layer 1: h0 → h1
    for (let i = 0; i < h; i++) {
      let z = weights[b1_off + i];
      const rowOff = W1_off + i * h;
      for (let j = 0; j < h; j++) z += weights[rowOff + j] * h0a[j];
      h1a[i] = activFn(z);
    }
    // Output layer: h1 → scalar (always sigmoid)
    let z = weights[b2_off];
    for (let j = 0; j < h; j++) z += weights[W2_off + j] * h1a[j];
    return sigmoid(z);
  };

  // Build GRID_N × GRID_N boundary grid
  const denom = GRID_N - 1;
  const boundary: BoundaryCell[][] = new Array(GRID_N);
  for (let r = 0; r < GRID_N; r++) {
    const row = new Array<BoundaryCell>(GRID_N);
    const x2 = 1 - r / denom;
    for (let c = 0; c < GRID_N; c++) {
      const x1 = c / denom;
      row[c] = { score: predictFast(x1, x2) };
    }
    boundary[r] = row;
  }

  // Compute loss + accuracy on current points
  if (points.length === 0) {
    return { loss: 0, accuracy: 0, boundary, epoch: state.epoch };
  }

  let totalLoss = 0;
  let correct = 0;
  const eps = 1e-7;
  for (const pt of points) {
    const p = predictFast(pt.x, pt.y);
    totalLoss += -(pt.cls * Math.log(p + eps) + (1 - pt.cls) * Math.log(1 - p + eps));
    const pred = p > 0.5 ? 1 : 0;
    if (pred === pt.cls) correct++;
  }

  return {
    loss: totalLoss / points.length,
    accuracy: correct / points.length,
    boundary,
    epoch: state.epoch,
  };
}

// Export the trainStep helper for use by the view
export { trainStep, initWeights, getActivation };

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<PaintTrainState, PaintTrainResult>({
  slug: 'dl/paint-train',
  title: 'Paint & Train',
  tagline: 'Draw a dataset. Tune the network. Watch loss drop.',
  domain: 'dl',
  tags: ['classification', 'training', 'mlp'],
  featured: true,

  initialState: {
    points: [],
    hiddenSize: 4,
    activation: 'sigmoid',
    learningRate: 0.1,
    isTraining: false,
    epoch: 0,
    weights: initWeights(4, 42),
    initSeed: 42,
  },

  stateSchema: z.object({
    points: z.array(z.object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      cls: z.union([z.literal(0), z.literal(1)]),
    })).max(500),
    hiddenSize: z.number().int().min(2).max(8),
    activation: z.enum(['sigmoid', 'tanh', 'relu']),
    learningRate: z.number().min(0.001).max(1.0),
    isTraining: z.boolean(),
    epoch: z.number().int().min(0),
    weights: z.array(z.number()),
    initSeed: z.number().int(),
  }),

  compute: computePaintTrain,

  render: (ctx) => React.createElement(PaintTrainView, ctx as Parameters<typeof PaintTrainView>[0]),

  howToPlay: {
    intro: 'Draw your own dataset. Watch a small neural net learn to separate it.',
    steps: [
      {
        action: 'Click the canvas to paint class 0 or class 1 points',
        effect: 'Points appear and the decision boundary reacts immediately',
        icon: 'click',
      },
      {
        action: 'Adjust hidden units with the slider',
        effect: 'Network capacity changes — more units bend the boundary further',
        icon: 'slide',
      },
      {
        action: 'Click Train to start gradient descent',
        effect: 'Loss drops and the boundary reshapes to fit your data',
        icon: 'click',
      },
      {
        action: 'Observe loss and accuracy in the readout',
        effect: 'Track convergence — watch how fast the network learns',
        icon: 'observe',
      },
    ],
    notice: [
      'More hidden units allow more flexible decision boundaries.',
      'Learning rate too high causes unstable, oscillating loss.',
      'Try painting an XOR pattern — linear models cannot separate it, but this network can.',
    ],
  },

  presets: [
    {
      label: 'XOR pattern',
      description: 'Classic non-linearly separable problem',
      state: {
        points: [
          { x: 0.2, y: 0.2, cls: 0 }, { x: 0.8, y: 0.8, cls: 0 },
          { x: 0.2, y: 0.8, cls: 1 }, { x: 0.8, y: 0.2, cls: 1 },
          { x: 0.25, y: 0.25, cls: 0 }, { x: 0.75, y: 0.75, cls: 0 },
          { x: 0.25, y: 0.75, cls: 1 }, { x: 0.75, y: 0.25, cls: 1 },
        ],
        hiddenSize: 4,
        activation: 'sigmoid',
        learningRate: 0.1,
        isTraining: false,
        epoch: 0,
        weights: initWeights(4, 42),
        initSeed: 42,
      },
    },
    {
      label: 'Linearly separable',
      description: 'Two clusters a linear boundary can split',
      state: {
        points: [
          { x: 0.2, y: 0.7, cls: 0 }, { x: 0.25, y: 0.8, cls: 0 },
          { x: 0.15, y: 0.6, cls: 0 }, { x: 0.3, y: 0.75, cls: 0 },
          { x: 0.7, y: 0.3, cls: 1 }, { x: 0.8, y: 0.25, cls: 1 },
          { x: 0.75, y: 0.4, cls: 1 }, { x: 0.65, y: 0.2, cls: 1 },
        ],
        hiddenSize: 2,
        activation: 'sigmoid',
        learningRate: 0.1,
        isTraining: false,
        epoch: 0,
        weights: initWeights(2, 42),
        initSeed: 42,
      },
    },
    {
      label: 'Dense mix',
      description: 'Many overlapping points — tests network limits',
      state: {
        points: [
          { x: 0.3, y: 0.5, cls: 0 }, { x: 0.4, y: 0.6, cls: 0 },
          { x: 0.35, y: 0.45, cls: 0 }, { x: 0.45, y: 0.55, cls: 0 },
          { x: 0.5, y: 0.4, cls: 1 }, { x: 0.6, y: 0.5, cls: 1 },
          { x: 0.55, y: 0.35, cls: 1 }, { x: 0.65, y: 0.45, cls: 1 },
        ],
        hiddenSize: 6,
        activation: 'tanh',
        learningRate: 0.05,
        isTraining: false,
        epoch: 0,
        weights: initWeights(6, 99),
        initSeed: 99,
      },
    },
  ],

  explain: [
    'This playground lets you paint your own 2-class dataset and watch a small neural network ',
    'learn to separate them. The network is a 2-input MLP: 2 → hiddenSize → hiddenSize → 1.',
    '\n\n',
    'The colored background shows the network\'s decision boundary at each training step. ',
    'Sky-tinted regions predict class 0 (sky dots); peach-tinted regions predict class 1 (peach dots). ',
    'As training progresses, the boundary bends to fit the data.',
    '\n\n',
    'Training uses stochastic gradient descent (SGD) with cross-entropy loss. ',
    'The learning rate controls step size — too high: unstable training; too low: slow convergence. ',
    'Hidden units let the network represent non-linear boundaries; try increasing hiddenSize for ',
    'complex datasets like spirals.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      'import torch.nn as nn',
      '',
      '# 2-input MLP for binary classification',
      'class MLP(nn.Module):',
      '    def __init__(self, hidden=4):',
      '        super().__init__()',
      '        self.net = nn.Sequential(',
      '            nn.Linear(2, hidden),',
      '            nn.Sigmoid(),',
      '            nn.Linear(hidden, hidden),',
      '            nn.Sigmoid(),',
      '            nn.Linear(hidden, 1),',
      '            nn.Sigmoid(),',
      '        )',
      '    def forward(self, x): return self.net(x)',
      '',
      '# Training loop',
      'model = MLP(hidden=4)',
      'opt = torch.optim.SGD(model.parameters(), lr=0.1)',
      'loss_fn = nn.BCELoss()',
      '',
      '# X: (N, 2), y: (N, 1)',
      'for epoch in range(1000):',
      '    pred = model(X)',
      '    loss = loss_fn(pred, y)',
      '    opt.zero_grad()',
      '    loss.backward()',
      '    opt.step()',
    ].join('\n'),
  },
});
