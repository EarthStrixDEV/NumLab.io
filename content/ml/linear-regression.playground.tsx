import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import LinearRegressionView from './linear-regression-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type LRPoint = { x: number; y: number };

export type LRState = {
  points: LRPoint[];
};

export type LRResult = {
  slope: number;       // β₁
  intercept: number;   // β₀
  rSquared: number;
  mse: number;
};

// ─── OLS computation — closed-form for 2D ────────────────────────────────────

export function computeOLS(points: LRPoint[]): LRResult {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: 0, rSquared: 0, mse: 0 };

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (const { x, y } of points) {
    sumX += x; sumY += y; sumXY += x * y; sumX2 += x * x;
  }

  const denom = n * sumX2 - sumX * sumX;
  if (Math.abs(denom) < 1e-10) {
    return { slope: 0, intercept: sumY / n, rSquared: 0, mse: 0 };
  }

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  const yMean = sumY / n;
  let ssTot = 0, ssRes = 0;
  let mse = 0;
  for (const { x, y } of points) {
    const yHat = slope * x + intercept;
    ssRes += (y - yHat) ** 2;
    ssTot += (y - yMean) ** 2;
    mse += (y - yHat) ** 2;
  }
  mse /= n;

  const rSquared = ssTot < 1e-10 ? 1 : 1 - ssRes / ssTot;

  return { slope, intercept, rSquared, mse };
}

// ─── Default points ───────────────────────────────────────────────────────────

const DEFAULT_POINTS: LRPoint[] = [
  { x: 1.0, y: 2.1 }, { x: 1.5, y: 2.9 }, { x: 2.0, y: 3.8 },
  { x: 2.5, y: 3.3 }, { x: 3.0, y: 5.1 }, { x: 3.5, y: 4.7 },
  { x: 4.0, y: 5.8 }, { x: 4.5, y: 6.2 }, { x: 5.0, y: 6.9 },
  { x: 5.5, y: 7.0 }, { x: 6.0, y: 7.8 }, { x: 6.5, y: 8.1 },
];

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<LRState, LRResult>({
  slug: 'ml/linear-regression',
  title: 'Linear Regression',
  tagline: 'Drag data points. See the best-fit line chase them.',
  domain: 'ml',
  tags: ['regression', 'supervised'],
  featured: false,

  initialState: {
    points: DEFAULT_POINTS,
  },

  stateSchema: z.object({
    points: z.array(z.object({ x: z.number(), y: z.number() })),
  }),

  compute: (state): LRResult => computeOLS(state.points),

  render: (ctx) => <LinearRegressionView ctx={ctx} />,

  howToPlay: {
    intro: 'Drag data points on the scatter plot. The best-fit line updates instantly via OLS.',
    steps: [
      {
        action: 'Drag an existing point to a new position',
        effect: 'The regression line, slope, intercept, and R² all update immediately',
        icon: 'drag',
      },
      {
        action: 'Click on the empty canvas area to add a point',
        effect: 'Inserts a new observation; watch how R² and MSE respond',
        icon: 'click',
      },
      {
        action: 'Drag a point far from the cluster',
        effect: 'Creates an outlier — observe how severely it pulls the regression line',
        icon: 'drag',
      },
      {
        action: 'Hover over a point to see its residual',
        effect: 'Shows the vertical distance from the point to the fitted line',
        icon: 'hover',
      },
    ],
    notice: [
      'Outliers shift the line dramatically — OLS minimizes squared error, magnifying extremes.',
      'R² near 1 means the line explains nearly all variance; R² near 0 means no linear signal.',
    ],
  },

  presets: [
    {
      label: 'Linear trend',
      description: 'Clean upward trend with low noise — high R², well-behaved regression.',
      state: {
        points: [
          { x: 1.0, y: 2.1 }, { x: 1.5, y: 2.9 }, { x: 2.0, y: 3.8 },
          { x: 2.5, y: 3.3 }, { x: 3.0, y: 5.1 }, { x: 3.5, y: 4.7 },
          { x: 4.0, y: 5.8 }, { x: 4.5, y: 6.2 }, { x: 5.0, y: 6.9 },
          { x: 5.5, y: 7.0 }, { x: 6.0, y: 7.8 }, { x: 6.5, y: 8.1 },
        ],
      },
    },
    {
      label: 'Noisy cloud',
      description: 'High scatter around the trend — moderate R², large MSE.',
      state: {
        points: [
          { x: 1.0, y: 4.2 }, { x: 1.8, y: 1.5 }, { x: 2.3, y: 6.1 },
          { x: 3.1, y: 2.8 }, { x: 3.7, y: 7.3 }, { x: 4.2, y: 3.9 },
          { x: 4.9, y: 5.5 }, { x: 5.4, y: 2.1 }, { x: 5.8, y: 8.0 },
          { x: 6.2, y: 4.7 }, { x: 6.8, y: 6.3 }, { x: 7.0, y: 3.2 },
        ],
      },
    },
    {
      label: 'Outlier-heavy',
      description: 'One extreme outlier pulls the line off the main trend — watch R² collapse.',
      state: {
        points: [
          { x: 1.0, y: 2.0 }, { x: 2.0, y: 3.1 }, { x: 3.0, y: 4.2 },
          { x: 4.0, y: 5.0 }, { x: 5.0, y: 6.1 }, { x: 6.0, y: 7.0 },
          { x: 7.0, y: 0.3 },
        ],
      },
    },
  ],

  explain: [
    'Ordinary Least Squares (OLS) regression fits a line y = β₀ + β₁x by minimizing the ',
    'sum of squared residuals Σ(yᵢ − ŷᵢ)². The closed-form solution is:',
    '\n',
    'β₁ = (nΣxᵢyᵢ − ΣxᵢΣyᵢ) / (nΣxᵢ² − (Σxᵢ)²)',
    '\n',
    'β₀ = (Σyᵢ − β₁Σxᵢ) / n',
    '\n\n',
    'R² (coefficient of determination) measures how much variance in y is explained by x. ',
    'R² = 1 − SS_res / SS_tot, where SS_res is the sum of squared residuals and SS_tot is ',
    'the total variance around the mean. R² = 1 is a perfect fit; R² = 0 means the line ',
    'explains nothing beyond the mean.',
    '\n\n',
    'Linear regression assumes: a linear relationship, independent errors, homoscedasticity ',
    '(constant variance), and normally distributed residuals. Outliers can drastically pull ',
    'the regression line — watch how a single extreme point changes slope and R².',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      'from sklearn.linear_model import LinearRegression',
      '',
      'X = np.array([[1],[2],[3],[4],[5],[6]])',
      'y = np.array([2.1, 3.8, 5.1, 5.8, 6.9, 7.8])',
      '',
      'model = LinearRegression()',
      'model.fit(X, y)',
      '',
      'print(f"slope (β₁):     {model.coef_[0]:.4f}")',
      'print(f"intercept (β₀): {model.intercept_:.4f}")',
      'print(f"R²:             {model.score(X, y):.4f}")',
      '',
      '# OLS via normal equations:',
      '# β = (XᵀX)⁻¹Xᵀy',
      'X_aug = np.column_stack([np.ones(len(X)), X.ravel()])',
      'beta = np.linalg.lstsq(X_aug, y, rcond=None)[0]',
      'print(f"β via normal eq: {beta}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What does R² = 0 mean for a linear regression model?',
      options: [
        'The model has zero error',
        'The model predicts the mean of y for every x — no better than baseline',
        'There is no linear relationship in the data',
        'The slope is exactly zero',
      ],
      correct: 1,
    },
    {
      prompt: 'OLS minimizes which quantity?',
      options: [
        'The sum of absolute residuals |yᵢ − ŷᵢ|',
        'The sum of squared residuals Σ(yᵢ − ŷᵢ)²',
        'The maximum residual max|yᵢ − ŷᵢ|',
        'The variance of the slope estimate',
      ],
      correct: 1,
    },
  ],
});
