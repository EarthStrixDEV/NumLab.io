import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import SVMMarginView from './svm-margin-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type SVMPoint = { x: number; y: number; label: -1 | 1 };

export type SVMState = {
  points: SVMPoint[];
  currentClass: -1 | 1;
  C: number;   // soft-margin parameter
};

export type SVMResult = {
  w: [number, number];
  b: number;
  margin: number;         // 2/||w||
  supportVectors: number[]; // indices of support vectors
  accuracy: number;
  converged: boolean;
};

// ─── SVM via gradient descent (SGD on hinge loss + L2 reg) ───────────────────

export function fitSVM(points: SVMPoint[], C: number): SVMResult {
  const n = points.length;
  if (n < 2) return { w: [0, 1], b: 0, margin: 0, supportVectors: [], accuracy: 0, converged: false };

  let w1 = 0.1, w2 = 0.1, b = 0;
  const lr = 0.01;
  const ITER = 500;
  const lambda = 1 / (C * n); // L2 regularization strength

  for (let iter = 0; iter < ITER; iter++) {
    const lrDecay = lr / (1 + iter * 0.01);
    let dw1 = lambda * w1;
    let dw2 = lambda * w2;
    let db = 0;

    for (const pt of points) {
      const margin = pt.label * (w1 * pt.x + w2 * pt.y + b);
      if (margin < 1) {
        // In the hinge loss region
        dw1 -= C * pt.label * pt.x;
        dw2 -= C * pt.label * pt.y;
        db -= C * pt.label;
      }
    }

    w1 -= lrDecay * dw1;
    w2 -= lrDecay * dw2;
    b -= lrDecay * db;
  }

  const wNorm = Math.sqrt(w1 * w1 + w2 * w2) || 1;
  const margin = 2 / wNorm;

  // Find support vectors (functional margin ≈ 1 ± tolerance)
  const svIndices = points.reduce<number[]>((acc, pt, i) => {
    const fm = pt.label * (w1 * pt.x + w2 * pt.y + b);
    if (fm <= 1.2) acc.push(i);
    return acc;
  }, []);

  let correct = 0;
  for (const pt of points) {
    const pred = w1 * pt.x + w2 * pt.y + b >= 0 ? 1 : -1;
    if (pred === pt.label) correct++;
  }

  return {
    w: [w1, w2],
    b,
    margin,
    supportVectors: svIndices,
    accuracy: correct / n,
    converged: true,
  };
}

// ─── Default dataset ──────────────────────────────────────────────────────────

const DEFAULT_POINTS: SVMPoint[] = [
  { x: 2, y: 3, label: -1 }, { x: 2.5, y: 4, label: -1 },
  { x: 1.8, y: 5, label: -1 }, { x: 3.0, y: 3.2, label: -1 },
  { x: 2.2, y: 5.5, label: -1 }, { x: 1.5, y: 4, label: -1 },
  { x: 7, y: 6, label: 1 }, { x: 6.5, y: 7, label: 1 },
  { x: 7.5, y: 5.5, label: 1 }, { x: 8, y: 6.5, label: 1 },
  { x: 6.8, y: 5.2, label: 1 }, { x: 7.2, y: 7.5, label: 1 },
];

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<SVMState, SVMResult>({
  slug: 'ml/svm-margin',
  title: 'Support Vector',
  tagline: 'Slide support vectors. Maximize the margin between two classes.',
  domain: 'ml',
  tags: ['classification', 'margin'],
  featured: false,

  initialState: {
    points: DEFAULT_POINTS,
    currentClass: -1,
    C: 1.0,
  },

  stateSchema: z.object({
    points: z.array(z.object({
      x: z.number(),
      y: z.number(),
      label: z.union([z.literal(-1), z.literal(1)]),
    })),
    currentClass: z.union([z.literal(-1), z.literal(1)]),
    C: z.number().min(0.01).max(100),
  }),

  compute: (state): SVMResult => fitSVM(state.points, state.C),

  render: (ctx) => <SVMMarginView ctx={ctx} />,

  howToPlay: {
    intro: 'SVM maximizes the margin between two classes. The support vectors sit exactly on the margin edges.',
    steps: [
      {
        action: 'Select a class (-1 or +1) then click to add a point',
        effect: 'Re-fits the SVM; the decision boundary and margin bands update',
        icon: 'click',
      },
      {
        action: 'Drag a point from one class toward the other',
        effect: 'Narrows the margin — observe which points become support vectors',
        icon: 'drag',
      },
      {
        action: 'Drag the C slider from high to low',
        effect: 'Lower C allows more misclassifications in exchange for a wider margin',
        icon: 'slide',
      },
      {
        action: 'Hover over highlighted points',
        effect: 'Support vectors are marked — only these points define the boundary',
        icon: 'hover',
      },
    ],
    notice: [
      'Wider margin means better generalization — SVM maximizes it explicitly.',
      'Only support vectors determine the decision boundary; other points are irrelevant.',
      'Low C allows violations but widens the margin — useful when classes overlap.',
    ],
  },

  presets: [
    {
      label: 'Well separated',
      description: 'Large gap between classes — wide margin, clear support vectors.',
      state: {
        currentClass: -1,
        C: 1.0,
        points: [
          { x: 2, y: 3, label: -1 }, { x: 2.5, y: 4, label: -1 },
          { x: 1.8, y: 5, label: -1 }, { x: 3.0, y: 3.2, label: -1 },
          { x: 2.2, y: 5.5, label: -1 }, { x: 1.5, y: 4, label: -1 },
          { x: 7, y: 6, label: 1 }, { x: 6.5, y: 7, label: 1 },
          { x: 7.5, y: 5.5, label: 1 }, { x: 8, y: 6.5, label: 1 },
          { x: 6.8, y: 5.2, label: 1 }, { x: 7.2, y: 7.5, label: 1 },
        ] as Array<{ x: number; y: number; label: -1 | 1 }>,
      },
    },
    {
      label: 'Close margin',
      description: 'Classes near each other — narrow margin, many support vectors.',
      state: {
        currentClass: -1,
        C: 1.0,
        points: [
          { x: 3.5, y: 4.5, label: -1 }, { x: 4.0, y: 5.0, label: -1 },
          { x: 3.8, y: 3.8, label: -1 }, { x: 4.2, y: 4.2, label: -1 },
          { x: 3.2, y: 5.2, label: -1 }, { x: 4.5, y: 3.5, label: -1 },
          { x: 5.5, y: 5.5, label: 1 }, { x: 6.0, y: 5.0, label: 1 },
          { x: 5.8, y: 6.2, label: 1 }, { x: 6.2, y: 4.8, label: 1 },
          { x: 5.2, y: 6.5, label: 1 }, { x: 6.5, y: 5.5, label: 1 },
        ] as Array<{ x: number; y: number; label: -1 | 1 }>,
      },
    },
    {
      label: 'Non-separable (low C)',
      description: 'Classes overlap — low C allows violations for a wider soft margin.',
      state: {
        currentClass: -1,
        C: 0.1,
        points: [
          { x: 4.0, y: 4.5, label: -1 }, { x: 5.0, y: 4.0, label: -1 },
          { x: 4.5, y: 5.5, label: -1 }, { x: 6.0, y: 5.0, label: -1 },
          { x: 3.5, y: 5.0, label: -1 }, { x: 5.5, y: 4.5, label: -1 },
          { x: 5.0, y: 5.5, label: 1 }, { x: 6.0, y: 4.5, label: 1 },
          { x: 4.5, y: 6.0, label: 1 }, { x: 5.5, y: 3.5, label: 1 },
          { x: 4.0, y: 3.5, label: 1 }, { x: 6.5, y: 5.5, label: 1 },
        ] as Array<{ x: number; y: number; label: -1 | 1 }>,
      },
    },
  ],

  explain: [
    'A Support Vector Machine finds the hyperplane that maximizes the margin between two classes. ',
    'The margin is the distance between the two parallel margin planes: 2/||w||, where w is the ',
    'normal vector to the decision boundary wx + b = 0.',
    '\n\n',
    'Hard-margin SVM: find w, b to minimize ||w||² subject to yᵢ(wᵀxᵢ + b) ≥ 1 for all i. ',
    'The points with yᵢ(wᵀxᵢ + b) = 1 lie exactly on the margin planes — these are the ',
    'support vectors. The decision boundary is fully determined by them.',
    '\n\n',
    'Soft-margin SVM adds slack variables ξᵢ ≥ 0 and minimizes ||w||² + CΣξᵢ. ',
    'C controls the bias-variance tradeoff: large C → small margin, few violations; ',
    'small C → large margin, more misclassifications allowed.',
    '\n\n',
    'Hinge loss: max(0, 1 − yᵢ(wᵀxᵢ + b)). Zero for correctly classified points ',
    'outside the margin, linear penalty inside.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'from sklearn.svm import SVC',
      'import numpy as np',
      '',
      'X = np.array([[2,3],[2.5,4],[7,6],[6.5,7]])',
      'y = np.array([-1,-1,1,1])',
      '',
      'svm = SVC(kernel="linear", C=1.0)',
      'svm.fit(X, y)',
      '',
      'print("w (coef):     ", svm.coef_[0])',
      'print("b (intercept):", svm.intercept_[0])',
      'print("margin:       ", 2 / np.linalg.norm(svm.coef_))',
      'print("support vecs: ", svm.support_vectors_)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'The SVM margin is maximized by minimizing:',
      options: [
        'The hinge loss',
        '||w||² (the squared norm of the weight vector)',
        'The number of support vectors',
        'The bias term b',
      ],
      correct: 1,
    },
    {
      prompt: 'What effect does increasing the SVM parameter C have?',
      options: [
        'Larger C → wider margin, more misclassifications allowed',
        'Larger C → narrower margin, fewer misclassifications allowed',
        'C only affects the bias term, not the margin',
        'C has no effect when data is linearly separable',
      ],
      correct: 1,
    },
  ],
});
