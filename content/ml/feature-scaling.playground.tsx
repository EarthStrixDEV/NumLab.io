import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import FeatureScalingView from './feature-scaling-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ScalingMethod = 'none' | 'minmax' | 'zscore' | 'robust';

export type FSState = {
  method: ScalingMethod;
  preset: 'income-age' | 'random';
};

export type FSResult = {
  original: { x: number; y: number }[];
  scaled: { x: number; y: number }[];
  // Per-feature stats
  xStats: { min: number; max: number; mean: number; std: number; median: number; iqr: number };
  yStats: { min: number; max: number; mean: number; std: number; median: number; iqr: number };
  xScaled: number[];
  yScaled: number[];
  method: ScalingMethod;
};

// ─── Statistical helpers ──────────────────────────────────────────────────────

function featureStats(vals: number[]) {
  const n = vals.length;
  if (n === 0) return { min: 0, max: 1, mean: 0, std: 1, median: 0, iqr: 1 };
  const sorted = [...vals].sort((a, b) => a - b);
  const min = sorted[0]!;
  const max = sorted[n - 1]!;
  const mean = vals.reduce((a, b) => a + b, 0) / n;
  const std = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / n) || 1;
  const median = n % 2 === 0
    ? (sorted[n / 2 - 1]! + sorted[n / 2]!) / 2
    : sorted[Math.floor(n / 2)]!;
  const q1 = sorted[Math.floor(n / 4)]!;
  const q3 = sorted[Math.floor(3 * n / 4)]!;
  const iqr = (q3 - q1) || 1;
  return { min, max, mean, std, median, iqr };
}

export function scaleValues(vals: number[], stats: ReturnType<typeof featureStats>, method: ScalingMethod): number[] {
  return vals.map((v) => {
    switch (method) {
      case 'minmax':
        return (v - stats.min) / (stats.max - stats.min || 1);
      case 'zscore':
        return (v - stats.mean) / stats.std;
      case 'robust':
        return (v - stats.median) / stats.iqr;
      default:
        return v;
    }
  });
}

// ─── Preset data ──────────────────────────────────────────────────────────────

export function getPreset(preset: FSState['preset']): { x: number; y: number }[] {
  if (preset === 'income-age') {
    // Income (thousands) vs Age
    return [
      { x: 25, y: 28 }, { x: 45, y: 35 }, { x: 80, y: 42 }, { x: 120, y: 50 },
      { x: 200, y: 55 }, { x: 350, y: 60 }, { x: 500, y: 38 }, { x: 30, y: 22 },
      { x: 65, y: 30 }, { x: 150, y: 45 }, { x: 250, y: 52 }, { x: 70, y: 28 },
      { x: 400, y: 65 }, { x: 90, y: 40 }, { x: 180, y: 48 }, { x: 320, y: 58 },
      { x: 55, y: 26 }, { x: 130, y: 44 }, { x: 280, y: 56 }, { x: 420, y: 62 },
    ];
  }
  // Random
  let seed = 42;
  function rand(): number {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  }
  return Array.from({ length: 20 }, () => ({
    x: rand() * 990 + 10,
    y: rand() * 50 + 1,
  }));
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<FSState, FSResult>({
  slug: 'ml/feature-scaling',
  title: 'Feature Scaling',
  tagline: 'See how normalization and standardization reshape your data distribution.',
  domain: 'ml',
  tags: ['preprocessing', 'normalization'],
  featured: false,

  initialState: {
    method: 'none',
    preset: 'income-age',
  },

  stateSchema: z.object({
    method: z.enum(['none', 'minmax', 'zscore', 'robust']),
    preset: z.enum(['income-age', 'random']),
  }),

  compute: (state): FSResult => {
    const pts = getPreset(state.preset);
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const xStats = featureStats(xs);
    const yStats = featureStats(ys);
    const xScaled = scaleValues(xs, xStats, state.method);
    const yScaled = scaleValues(ys, yStats, state.method);
    const scaled = xScaled.map((x, i) => ({ x, y: yScaled[i]! }));
    return {
      original: pts,
      scaled,
      xStats,
      yStats,
      xScaled,
      yScaled,
      method: state.method,
    };
  },

  render: (ctx) => <FeatureScalingView ctx={ctx} />,

  howToPlay: {
    intro: 'Raw features have very different scales. Scaling makes distance-based models treat each feature fairly.',
    steps: [
      {
        action: 'Select a scaling method from the toggle',
        effect: 'Transforms the feature distributions — observe histograms shift and compress',
        icon: 'click',
      },
      {
        action: 'Compare None vs Min-Max side by side',
        effect: 'Both features map to [0,1] under Min-Max, eliminating the scale difference',
        icon: 'observe',
      },
      {
        action: 'Switch to Z-Score and observe the centered distribution',
        effect: 'Each feature has mean 0 and standard deviation 1 after standardization',
        icon: 'click',
      },
      {
        action: 'Switch dataset to Outlier-heavy then try Robust scaling',
        effect: 'Robust scaling uses median and IQR — outliers no longer compress the range',
        icon: 'click',
      },
    ],
    notice: [
      'Z-score assumes roughly normal distribution — heavy tails distort the result.',
      'Min-Max preserves zero and maps to [0,1], but one extreme outlier ruins the spread.',
      'Tree-based models are scale-invariant and do not require feature scaling.',
    ],
  },

  presets: [
    {
      label: 'Income vs Age',
      description: 'Income in thousands (25–500) vs age (22–65) — dramatically different scales.',
      state: { method: 'none', preset: 'income-age' },
    },
    {
      label: 'Income vs Age — Min-Max',
      description: 'Both features mapped to [0,1] — scale difference eliminated.',
      state: { method: 'minmax', preset: 'income-age' },
    },
    {
      label: 'Income vs Age — Robust',
      description: 'Median-IQR scaling — better when income has outliers.',
      state: { method: 'robust', preset: 'income-age' },
    },
  ],

  explain: [
    'Feature scaling transforms numeric features to a common range, preventing features with ',
    'large magnitudes from dominating distance-based models (KNN, SVM, PCA, gradient descent).',
    '\n\n',
    'Min-Max normalization maps each feature to [0, 1]: x\' = (x − min) / (max − min). ',
    'Sensitive to outliers — a single extreme value stretches all others toward zero.',
    '\n\n',
    'Z-Score standardization centers data at zero with unit variance: x\' = (x − μ) / σ. ',
    'Better for roughly Gaussian features; moderately robust to outliers.',
    '\n\n',
    'Robust scaling uses the median and IQR: x\' = (x − median) / IQR. ',
    'Resistant to outliers because the median and IQR ignore extreme values. ',
    'Appropriate when data has heavy tails or known outliers.',
    '\n\n',
    'Tree-based models (decision trees, random forests) are scale-invariant — they split ',
    'on thresholds and rank data, so scaling has no effect on their behavior.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'from sklearn.preprocessing import MinMaxScaler, StandardScaler, RobustScaler',
      'import numpy as np',
      '',
      'X = np.array([[25, 28], [200, 55], [500, 38], [45, 35]])',
      '# X[:, 0] = income (thousands), X[:, 1] = age',
      '',
      '# Min-Max Normalization',
      'scaler_mm = MinMaxScaler()',
      'X_mm = scaler_mm.fit_transform(X)',
      '',
      '# Z-Score Standardization',
      'scaler_z = StandardScaler()',
      'X_z = scaler_z.fit_transform(X)',
      '',
      '# Robust Scaling',
      'scaler_r = RobustScaler()',
      'X_r = scaler_r.fit_transform(X)',
      '',
      'print("Min-Max:\\n", X_mm)',
      'print("Z-Score:\\n", X_z)',
      'print("Robust:\\n", X_r)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'Why does Min-Max normalization suffer from outliers?',
      options: [
        'It uses the median instead of the mean',
        'A single extreme point stretches the range, compressing all other values near zero or one',
        'It cannot handle negative values',
        'It changes the shape of the distribution',
      ],
      correct: 1,
    },
    {
      prompt: 'Which model type does NOT require feature scaling?',
      options: [
        'K-Nearest Neighbors',
        'Support Vector Machine (linear kernel)',
        'Decision Tree',
        'Principal Component Analysis',
      ],
      correct: 2,
    },
  ],
});
