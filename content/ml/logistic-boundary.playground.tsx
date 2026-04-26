import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import LogisticBoundaryView from './logistic-boundary-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type LBPoint = { x: number; y: number; label: 0 | 1 };

export type LBState = {
  points: LBPoint[];
  currentClass: 0 | 1;
};

export type LBResult = {
  w: [number, number];  // weights [w1, w2]
  b: number;            // bias
  accuracy: number;     // fraction correct
  converged: boolean;
};

// ─── Logistic regression via gradient descent (pure, <8ms for ≤200 points) ──

export function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

/**
 * Fit logistic regression with gradient descent (fixed 200 iterations).
 * Returns weights such that decision boundary is w·x + b = 0.
 */
export function fitLogistic(points: LBPoint[]): LBResult {
  if (points.length < 2) return { w: [0, 1], b: 0, accuracy: 0, converged: false };

  const n = points.length;
  let w1 = 0, w2 = 0, b = 0;
  const lr = 0.1;
  const ITER = 200;

  for (let iter = 0; iter < ITER; iter++) {
    let dw1 = 0, dw2 = 0, db = 0;
    for (const pt of points) {
      const z = w1 * pt.x + w2 * pt.y + b;
      const p = sigmoid(z);
      const err = p - pt.label;
      dw1 += err * pt.x;
      dw2 += err * pt.y;
      db += err;
    }
    w1 -= (lr / n) * dw1;
    w2 -= (lr / n) * dw2;
    b -= (lr / n) * db;
  }

  // Accuracy
  let correct = 0;
  for (const pt of points) {
    const p = sigmoid(w1 * pt.x + w2 * pt.y + b);
    if ((p >= 0.5 ? 1 : 0) === pt.label) correct++;
  }

  return {
    w: [w1, w2],
    b,
    accuracy: correct / n,
    converged: true,
  };
}

// ─── Default dataset — two separable blobs ────────────────────────────────────

const DEFAULT_POINTS: LBPoint[] = [
  { x: 2.0, y: 3.0, label: 0 }, { x: 2.5, y: 3.8, label: 0 },
  { x: 1.8, y: 4.5, label: 0 }, { x: 3.0, y: 3.2, label: 0 },
  { x: 2.2, y: 5.0, label: 0 }, { x: 1.5, y: 3.5, label: 0 },
  { x: 3.5, y: 4.2, label: 0 }, { x: 2.8, y: 4.8, label: 0 },
  { x: 6.0, y: 6.5, label: 1 }, { x: 7.0, y: 5.8, label: 1 },
  { x: 6.5, y: 7.2, label: 1 }, { x: 7.5, y: 6.0, label: 1 },
  { x: 6.2, y: 5.5, label: 1 }, { x: 7.8, y: 7.0, label: 1 },
  { x: 5.8, y: 6.8, label: 1 }, { x: 7.2, y: 5.5, label: 1 },
];

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<LBState, LBResult>({
  slug: 'ml/logistic-boundary',
  title: 'Logistic Boundary',
  tagline: 'Move two classes apart. Watch the sigmoid decision line shift.',
  domain: 'ml',
  tags: ['classification', 'sigmoid'],
  featured: false,

  initialState: {
    points: DEFAULT_POINTS,
    currentClass: 0,
  },

  stateSchema: z.object({
    points: z.array(z.object({
      x: z.number(),
      y: z.number(),
      label: z.union([z.literal(0), z.literal(1)]),
    })),
    currentClass: z.union([z.literal(0), z.literal(1)]),
  }),

  compute: (state): LBResult => fitLogistic(state.points),

  render: (ctx) => <LogisticBoundaryView ctx={ctx} />,

  howToPlay: {
    intro: 'Two classes occupy the canvas. Logistic regression finds the dividing line via the sigmoid.',
    steps: [
      {
        action: 'Select a class (0 or 1) then click the canvas to add a point',
        effect: 'Inserts a labeled point; the decision boundary shifts to accommodate it',
        icon: 'click',
      },
      {
        action: 'Drag an existing point toward the other class',
        effect: 'Creates overlap — watch the boundary navigate the region of maximum confusion',
        icon: 'drag',
      },
      {
        action: 'Try placing points in a curved arrangement',
        effect: 'Reveals the limit of logistic regression — it draws only a straight line',
        icon: 'click',
      },
      {
        action: 'Observe the accuracy readout',
        effect: 'Shows fraction of points correctly classified by the current boundary',
        icon: 'observe',
      },
    ],
    notice: [
      'Logistic regression draws a linear boundary — it cannot fit curved or ring-shaped separations.',
      'When classes overlap, the boundary sits in the densest confusion zone.',
    ],
  },

  presets: [
    {
      label: 'Separable',
      description: 'Two well-separated blobs — high accuracy, clear margin.',
      state: {
        currentClass: 0,
        points: [
          { x: 2.0, y: 3.0, label: 0 }, { x: 2.5, y: 3.8, label: 0 },
          { x: 1.8, y: 4.5, label: 0 }, { x: 3.0, y: 3.2, label: 0 },
          { x: 2.2, y: 5.0, label: 0 }, { x: 1.5, y: 3.5, label: 0 },
          { x: 3.5, y: 4.2, label: 0 }, { x: 2.8, y: 4.8, label: 0 },
          { x: 6.0, y: 6.5, label: 1 }, { x: 7.0, y: 5.8, label: 1 },
          { x: 6.5, y: 7.2, label: 1 }, { x: 7.5, y: 6.0, label: 1 },
          { x: 6.2, y: 5.5, label: 1 }, { x: 7.8, y: 7.0, label: 1 },
          { x: 5.8, y: 6.8, label: 1 }, { x: 7.2, y: 5.5, label: 1 },
        ] as Array<{ x: number; y: number; label: 0 | 1 }>,
      },
    },
    {
      label: 'Overlapping',
      description: 'Classes interleave near the center — accuracy drops, boundary shifts.',
      state: {
        currentClass: 0,
        points: [
          { x: 3.0, y: 4.0, label: 0 }, { x: 4.0, y: 3.5, label: 0 },
          { x: 3.5, y: 5.5, label: 0 }, { x: 5.0, y: 4.0, label: 0 },
          { x: 4.5, y: 6.0, label: 0 }, { x: 2.5, y: 5.0, label: 0 },
          { x: 5.5, y: 5.0, label: 1 }, { x: 4.0, y: 6.0, label: 1 },
          { x: 6.0, y: 4.5, label: 1 }, { x: 5.0, y: 3.5, label: 1 },
          { x: 6.5, y: 5.5, label: 1 }, { x: 4.5, y: 4.5, label: 1 },
        ] as Array<{ x: number; y: number; label: 0 | 1 }>,
      },
    },
    {
      label: 'Curved boundary needed',
      description: 'Concentric arrangement — logistic regression cannot separate this.',
      state: {
        currentClass: 0,
        points: [
          { x: 5.0, y: 5.5, label: 0 }, { x: 4.5, y: 5.0, label: 0 },
          { x: 5.5, y: 5.0, label: 0 }, { x: 5.0, y: 4.5, label: 0 },
          { x: 4.8, y: 5.8, label: 0 }, { x: 5.2, y: 4.2, label: 0 },
          { x: 2.0, y: 5.0, label: 1 }, { x: 8.0, y: 5.0, label: 1 },
          { x: 5.0, y: 2.0, label: 1 }, { x: 5.0, y: 8.0, label: 1 },
          { x: 3.0, y: 3.0, label: 1 }, { x: 7.0, y: 7.0, label: 1 },
          { x: 7.0, y: 3.0, label: 1 }, { x: 3.0, y: 7.0, label: 1 },
        ] as Array<{ x: number; y: number; label: 0 | 1 }>,
      },
    },
  ],

  explain: [
    'Logistic regression models the probability that a point belongs to class 1 via the sigmoid function: ',
    'P(y=1|x) = σ(w₁x₁ + w₂x₂ + b), where σ(z) = 1/(1+e⁻ᶻ).',
    '\n\n',
    'The decision boundary is where the model is maximally uncertain: σ(z) = 0.5, ',
    'which means z = 0, i.e., w₁x₁ + w₂x₂ + b = 0. This is a straight line in 2D.',
    '\n\n',
    'Training minimizes the binary cross-entropy loss L = −(1/n)Σ[yᵢ log(p̂ᵢ) + (1−yᵢ)log(1−p̂ᵢ)] ',
    'using gradient descent. When the two classes overlap, the boundary sits in the region of ',
    'maximum confusion. Logistic regression is a linear classifier — if classes are not ',
    'linearly separable, it finds the best linear approximation to the true boundary.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'from sklearn.linear_model import LogisticRegression',
      'import numpy as np',
      '',
      'X = np.array([[2.0, 3.0], [2.5, 3.8], [6.0, 6.5], [7.0, 5.8]])',
      'y = np.array([0, 0, 1, 1])',
      '',
      'model = LogisticRegression()',
      'model.fit(X, y)',
      '',
      'w = model.coef_[0]',
      'b = model.intercept_[0]',
      'print(f"weights: {w}")',
      'print(f"bias:    {b:.4f}")',
      '# Decision boundary: w[0]*x + w[1]*y + b = 0',
      '# Solve for y: y = -(w[0]*x + b) / w[1]',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'The logistic decision boundary is the line where σ(z) equals:',
      options: ['0', '0.5', '1', 'it depends on the threshold'],
      correct: 1,
    },
    {
      prompt: 'What happens to the decision boundary when the two classes are moved further apart?',
      options: [
        'The boundary stays in the same place',
        'The boundary curves to become nonlinear',
        'The boundary shifts toward the more distant class',
        'The model becomes more confident — the boundary sharpens in position, but shape stays linear',
      ],
      correct: 3,
    },
  ],
});
