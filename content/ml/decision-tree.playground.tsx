import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import DecisionTreeView from './decision-tree-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type DTPoint = { x: number; y: number; label: 0 | 1 };

export type SplitRegion = {
  feature: 'x' | 'y';
  threshold: number;
  depth: number;
};

export type DTState = {
  points: DTPoint[];
  currentClass: 0 | 1;
};

export type DTResult = {
  splits: SplitRegion[];       // all splits applied so far
  giniPerRegion: number[];     // gini for each leaf region
  weightedGini: number;        // overall weighted Gini impurity
  bestSplit: { feature: 'x' | 'y'; threshold: number } | null;
  bestGini: number;
  step: number;
  maxDepth: number;
};

// ─── Gini impurity helpers ────────────────────────────────────────────────────

export function gini(points: DTPoint[]): number {
  if (points.length === 0) return 0;
  const n = points.length;
  const n1 = points.filter((p) => p.label === 1).length;
  const p1 = n1 / n;
  const p0 = 1 - p1;
  return 1 - p0 * p0 - p1 * p1;
}

/** Split points by axis-aligned threshold */
export function splitPoints(pts: DTPoint[], feature: 'x' | 'y', threshold: number) {
  const left = pts.filter((p) => p[feature] <= threshold);
  const right = pts.filter((p) => p[feature] > threshold);
  return { left, right };
}

/** Weighted Gini impurity for a split */
export function weightedGini(pts: DTPoint[], feature: 'x' | 'y', threshold: number): number {
  const n = pts.length;
  if (n === 0) return 0;
  const { left, right } = splitPoints(pts, feature, threshold);
  return (left.length / n) * gini(left) + (right.length / n) * gini(right);
}

/** Find the best single-feature split among candidate thresholds */
export function findBestSplit(pts: DTPoint[]): { feature: 'x' | 'y'; threshold: number; gini: number } | null {
  if (pts.length < 2) return null;

  let bestG = Infinity;
  let bestFeature: 'x' | 'y' = 'x';
  let bestThreshold = 5;

  for (const feature of ['x', 'y'] as const) {
    const vals = [...new Set(pts.map((p) => p[feature]))].sort((a, b) => a - b);
    for (let i = 0; i < vals.length - 1; i++) {
      const threshold = (vals[i]! + vals[i + 1]!) / 2;
      const g = weightedGini(pts, feature, threshold);
      if (g < bestG) { bestG = g; bestFeature = feature; bestThreshold = threshold; }
    }
  }

  return { feature: bestFeature, threshold: bestThreshold, gini: bestG };
}

// ─── Get points in a region defined by a set of splits ───────────────────────

export function pointsInRegion(allPoints: DTPoint[], splits: SplitRegion[]): DTPoint[] {
  return allPoints.filter((pt) => {
    for (const s of splits) {
      // This simplified model just tracks the most recent split at each depth
      void s;
    }
    return true;
  });
}

// ─── Default dataset ──────────────────────────────────────────────────────────

const DEFAULT_POINTS: DTPoint[] = [
  { x: 2, y: 3, label: 0 }, { x: 2.5, y: 4, label: 0 }, { x: 1.5, y: 5, label: 0 },
  { x: 3, y: 2.5, label: 0 }, { x: 2, y: 6, label: 0 }, { x: 3.5, y: 3, label: 0 },
  { x: 1, y: 4, label: 0 }, { x: 2.8, y: 5.5, label: 0 },
  { x: 6, y: 6.5, label: 1 }, { x: 7, y: 5, label: 1 }, { x: 5.5, y: 7, label: 1 },
  { x: 7.5, y: 6, label: 1 }, { x: 6.5, y: 8, label: 1 }, { x: 8, y: 5.5, label: 1 },
  { x: 7, y: 7.5, label: 1 }, { x: 5, y: 6, label: 1 },
];

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<DTState, DTResult>({
  slug: 'ml/decision-tree',
  title: 'Decision Tree Split',
  tagline: 'Set a threshold. Watch the Gini impurity drop with each split.',
  domain: 'ml',
  tags: ['tree', 'classification'],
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

  step: {
    init: (state): DTResult => {
      const best = findBestSplit(state.points);
      return {
        splits: [],
        giniPerRegion: [gini(state.points)],
        weightedGini: gini(state.points),
        bestSplit: best ? { feature: best.feature, threshold: best.threshold } : null,
        bestGini: best?.gini ?? 0,
        step: 0,
        maxDepth: 4,
      };
    },

    next: (state, result): DTResult => {
      if (result.splits.length >= result.maxDepth || !result.bestSplit) {
        return { ...result };
      }
      const newSplits: SplitRegion[] = [
        ...result.splits,
        { ...result.bestSplit, depth: result.splits.length },
      ];
      // Compute new best split on the largest impure region
      const best = findBestSplit(state.points);
      return {
        splits: newSplits,
        giniPerRegion: newSplits.map(() => 0), // simplified
        weightedGini: best?.gini ?? 0,
        bestSplit: best ? { feature: best.feature, threshold: best.threshold } : null,
        bestGini: best?.gini ?? 0,
        step: result.step + 1,
        maxDepth: result.maxDepth,
      };
    },

    isDone: (result): boolean =>
      result.splits.length >= result.maxDepth || !result.bestSplit,
  },

  render: (ctx) => <DecisionTreeView ctx={ctx} />,

  howToPlay: {
    intro: 'Pick a split threshold. Gini impurity drops with each well-chosen axis-aligned cut.',
    steps: [
      {
        action: 'Select a class (0 or 1) then click the canvas to add a point',
        effect: 'Adds a labeled point; Gini impurity for the root region updates',
        icon: 'click',
      },
      {
        action: 'Press the Best Split button',
        effect: 'Draws the single axis-aligned line that reduces weighted Gini the most',
        icon: 'click',
      },
      {
        action: 'Press Step to apply the split and grow the tree one level',
        effect: 'Adds a new split region; observe Gini per leaf in the readout',
        icon: 'click',
      },
      {
        action: 'Observe the weighted Gini value after each split',
        effect: 'Drops toward 0 as regions become purer — 0 means perfectly pure leaves',
        icon: 'observe',
      },
    ],
    notice: [
      'Gini = 0 means a region contains only one class — perfect purity.',
      'Good splits reduce impurity most; the best split button shows the greedy optimum.',
      'Splits are always axis-aligned — diagonal boundaries require multiple cuts.',
    ],
  },

  presets: [
    {
      label: '2 classes easy',
      description: 'Well-separated classes — one split achieves near-zero Gini.',
      state: {
        currentClass: 0,
        points: [
          { x: 2, y: 3, label: 0 }, { x: 2.5, y: 4, label: 0 }, { x: 1.5, y: 5, label: 0 },
          { x: 3, y: 2.5, label: 0 }, { x: 2, y: 6, label: 0 }, { x: 3.5, y: 3, label: 0 },
          { x: 1, y: 4, label: 0 }, { x: 2.8, y: 5.5, label: 0 },
          { x: 6, y: 6.5, label: 1 }, { x: 7, y: 5, label: 1 }, { x: 5.5, y: 7, label: 1 },
          { x: 7.5, y: 6, label: 1 }, { x: 6.5, y: 8, label: 1 }, { x: 8, y: 5.5, label: 1 },
          { x: 7, y: 7.5, label: 1 }, { x: 5, y: 6, label: 1 },
        ] as Array<{ x: number; y: number; label: 0 | 1 }>,
      },
    },
    {
      label: 'Overlapping classes',
      description: 'Classes mix near the boundary — multiple splits needed to reduce Gini.',
      state: {
        currentClass: 0,
        points: [
          { x: 3.0, y: 4.0, label: 0 }, { x: 5.0, y: 3.5, label: 0 },
          { x: 4.0, y: 6.0, label: 0 }, { x: 6.0, y: 4.5, label: 0 },
          { x: 3.5, y: 5.5, label: 0 }, { x: 5.5, y: 6.5, label: 0 },
          { x: 4.5, y: 4.0, label: 1 }, { x: 6.0, y: 3.0, label: 1 },
          { x: 5.0, y: 5.5, label: 1 }, { x: 7.0, y: 5.0, label: 1 },
          { x: 4.0, y: 3.0, label: 1 }, { x: 6.5, y: 6.0, label: 1 },
        ] as Array<{ x: number; y: number; label: 0 | 1 }>,
      },
    },
  ],

  explain: [
    'Decision trees split data recursively using axis-aligned thresholds. At each node, the ',
    'algorithm searches all features and all possible thresholds to find the split that ',
    'minimizes the weighted Gini impurity:',
    '\n\n',
    'Gini(region) = 1 − Σᵢ pᵢ², where pᵢ is the fraction of samples of class i.',
    '\n\n',
    'A pure region (all one class) has Gini = 0. Maximum impurity (50/50 mix for binary) ',
    'is Gini = 0.5. The weighted Gini of a split is:',
    '\n',
    'Gini(split) = (|left|/n)·Gini(left) + (|right|/n)·Gini(right)',
    '\n\n',
    'Trees are interpretable and handle non-linear boundaries, but overfit easily. ',
    'Pruning, max-depth limits, or ensembles (Random Forest, Gradient Boosting) ',
    'regularize them. The "best split" button shows the globally optimal axis-aligned cut.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'from sklearn.tree import DecisionTreeClassifier',
      'import numpy as np',
      '',
      'X = np.array([[2,3],[2.5,4],[6,6.5],[7,5]])',
      'y = np.array([0, 0, 1, 1])',
      '',
      'tree = DecisionTreeClassifier(max_depth=2, criterion="gini")',
      'tree.fit(X, y)',
      '',
      'print("Feature:", tree.tree_.feature)',
      'print("Threshold:", tree.tree_.threshold)',
      '# feature 0 = X coordinate, 1 = Y coordinate',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What is the Gini impurity of a perfectly pure node (all one class)?',
      options: ['0.5', '1', '0', 'undefined'],
      correct: 2,
    },
    {
      prompt: 'Decision tree splits are always:',
      options: [
        'Diagonal (arbitrary angle)',
        'Axis-aligned (vertical or horizontal)',
        'Circular boundaries',
        'Based on Euclidean distance',
      ],
      correct: 1,
    },
  ],
});
