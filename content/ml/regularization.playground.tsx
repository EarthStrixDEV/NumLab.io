import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import RegularizationView from './regularization-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type RegType = 'none' | 'ridge' | 'lasso';

export type RegState = {
  lambda: number;    // regularization strength (0 = none, log scale)
  regType: RegType;
  degree: number;    // polynomial degree (3-8)
};

export type RegResult = {
  coefficients: number[];   // polynomial coefficients (centered, after reg)
  coeffsOLS: number[];      // unregularized for comparison
  trainMSE: number;
  fitCurve: { x: number; y: number }[];
  olsCurve: { x: number; y: number }[];
  trainPoints: { x: number; y: number }[];
  normCoeffs: number[];     // |coefficient| normalized to [0,1] for display
  normCoeffsOLS: number[];
};

// ─── Fixed noisy dataset ──────────────────────────────────────────────────────

export function getTrainData(): { x: number; y: number }[] {
  return [
    { x: 0.5, y: 0.6 }, { x: 1.0, y: 1.2 }, { x: 1.5, y: 0.8 },
    { x: 2.0, y: 2.1 }, { x: 2.5, y: 1.5 }, { x: 3.0, y: 3.0 },
    { x: 3.5, y: 2.2 }, { x: 4.0, y: 3.8 }, { x: 4.5, y: 3.1 },
    { x: 5.0, y: 4.5 }, { x: 5.5, y: 3.9 }, { x: 6.0, y: 5.2 },
  ];
}

// ─── Polynomial design matrix (centered) ─────────────────────────────────────

function polyDesign(xs: number[], degree: number, xMean: number): number[][] {
  return xs.map((x) =>
    Array.from({ length: degree + 1 }, (_, j) => Math.pow(x - xMean, j))
  );
}

function matMul(A: number[][], B: number[][]): number[][] {
  const rows = A.length;
  const cols = B[0]!.length;
  const inner = B.length;
  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) =>
      Array.from({ length: inner }, (_, k) => A[i]![k]! * B[k]![j]!).reduce((a, b) => a + b, 0)
    )
  );
}

function transpose(A: number[][]): number[][] {
  return A[0]!.map((_, j) => A.map((row) => row[j]!));
}

function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, j) => sum + val * v[j]!, 0));
}

/** Ridge regression: (AᵀA + λI)β = Aᵀy, solved via Gauss-Jordan */
function ridgeSolve(A: number[][], y: number[], lambda: number): number[] {
  const At = transpose(A);
  const AtA = matMul(At, A);
  const d = AtA.length;
  // Add λI to diagonal
  for (let i = 0; i < d; i++) AtA[i]![i]! += lambda;
  const Aty = matVec(At, y);
  return gaussJordan(AtA, Aty);
}

/** Lasso via coordinate descent (100 iterations) */
function lassoSolve(A: number[][], y: number[], lambda: number): number[] {
  const n = A.length;
  const d = A[0]!.length;
  let beta = new Array(d).fill(0) as number[];
  const lr = 0.01;
  const ITER = 150;

  for (let iter = 0; iter < ITER; iter++) {
    for (let j = 0; j < d; j++) {
      // Partial residual
      let rho = 0;
      for (let i = 0; i < n; i++) {
        let pred = 0;
        for (let k = 0; k < d; k++) {
          if (k !== j) pred += A[i]![k]! * beta[k]!;
        }
        rho += A[i]![j]! * (y[i]! - pred);
      }
      const z = A.reduce((sum, row) => sum + row[j]! ** 2, 0);
      if (z < 1e-10) { beta[j] = 0; continue; }
      // Soft thresholding
      const raw = rho / z;
      const softLambda = lambda / (2 * z);
      if (j === 0) {
        beta[j] = raw; // Don't regularize intercept
      } else {
        beta[j] = Math.sign(raw) * Math.max(0, Math.abs(raw) - softLambda);
      }
    }
    void lr; void iter;
  }
  return beta;
}

function gaussJordan(A: number[][], b: number[]): number[] {
  const n = A.length;
  const aug = A.map((row, i) => [...row, b[i]!]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(aug[row]![col]!) > Math.abs(aug[pivotRow]![col]!)) pivotRow = row;
    }
    [aug[col], aug[pivotRow]] = [aug[pivotRow]!, aug[col]!];
    const pivot = aug[col]![col]!;
    if (Math.abs(pivot) < 1e-12) continue;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const f = aug[row]![col]! / pivot;
      for (let c = col; c <= n; c++) aug[row]![c]! -= f * aug[col]![c]!;
    }
  }
  return Array.from({ length: n }, (_, i) => {
    const d = aug[i]![i]!;
    return Math.abs(d) < 1e-12 ? 0 : aug[i]![n]! / d;
  });
}

function polyEval(coeffs: number[], x: number, xMean: number): number {
  return coeffs.reduce((sum, b, j) => sum + b * Math.pow(x - xMean, j), 0);
}

// ─── Main compute ─────────────────────────────────────────────────────────────

export function computeRegularization(state: RegState): RegResult {
  const pts = getTrainData();
  const degree = Math.max(3, Math.min(8, state.degree));
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const xMean = xs.reduce((a, b) => a + b, 0) / xs.length;

  const A = polyDesign(xs, degree, xMean);
  const lambda = state.lambda;

  let coeffs: number[];
  if (state.regType === 'ridge') {
    coeffs = ridgeSolve(A, ys, lambda);
  } else if (state.regType === 'lasso') {
    coeffs = lassoSolve(A, ys, lambda);
  } else {
    coeffs = ridgeSolve(A, ys, 0);
  }

  const coeffsOLS = ridgeSolve(A, ys, 0);

  // Train MSE
  const trainMSE = pts.reduce((sum, p) => sum + (p.y - polyEval(coeffs, p.x, xMean)) ** 2, 0) / pts.length;

  // Curves
  const SAMPLES = 80;
  const fitCurve = Array.from({ length: SAMPLES }, (_, i) => {
    const x = 0 + (i / (SAMPLES - 1)) * 6.5;
    return { x, y: polyEval(coeffs, x, xMean) };
  });
  const olsCurve = Array.from({ length: SAMPLES }, (_, i) => {
    const x = 0 + (i / (SAMPLES - 1)) * 6.5;
    return { x, y: polyEval(coeffsOLS, x, xMean) };
  });

  // Normalize coefficient magnitudes for display (skip intercept)
  const magnitudes = coeffs.slice(1).map(Math.abs);
  const maxMag = Math.max(...magnitudes, 0.001);
  const normCoeffs = magnitudes.map((m) => m / maxMag);

  const olsMagnitudes = coeffsOLS.slice(1).map(Math.abs);
  const maxOLS = Math.max(...olsMagnitudes, 0.001);
  const normCoeffsOLS = olsMagnitudes.map((m) => m / maxOLS);

  return {
    coefficients: coeffs,
    coeffsOLS,
    trainMSE,
    fitCurve,
    olsCurve,
    trainPoints: pts,
    normCoeffs,
    normCoeffsOLS,
  };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<RegState, RegResult>({
  slug: 'ml/regularization',
  title: 'Regularization (L1/L2)',
  tagline: 'Add a penalty term. Watch coefficients shrink — or snap to zero.',
  domain: 'ml',
  tags: ['regularization', 'lasso'],
  featured: false,

  initialState: {
    lambda: 0,
    regType: 'none',
    degree: 6,
  },

  stateSchema: z.object({
    lambda: z.number().min(0).max(10),
    regType: z.enum(['none', 'ridge', 'lasso']),
    degree: z.number().int().min(3).max(8),
  }),

  compute: (state): RegResult => computeRegularization(state),

  render: (ctx) => <RegularizationView ctx={ctx} />,

  howToPlay: {
    intro: 'Add a penalty term to the loss function. Watch coefficients shrink — or Lasso snaps them to zero.',
    steps: [
      {
        action: 'Toggle between Ridge, Lasso, and None',
        effect: 'Switches the regularization type — coefficient bars update to show the change',
        icon: 'click',
      },
      {
        action: 'Drag the lambda slider from 0 to the right',
        effect: 'Increases penalty strength — coefficients shrink as lambda grows',
        icon: 'slide',
      },
      {
        action: 'Set Lasso with high lambda',
        effect: 'Weak coefficients drop to exactly zero — Lasso performs feature selection',
        icon: 'slide',
      },
      {
        action: 'Compare the Ridge and Lasso coefficient bars at the same lambda',
        effect: 'Ridge shrinks all smoothly; Lasso zeros out the smaller ones first',
        icon: 'observe',
      },
    ],
    notice: [
      'Lasso can set coefficients exactly to zero, effectively removing features from the model.',
      'Ridge shrinks all coefficients smoothly but never reaches zero.',
      'The best lambda is chosen by cross-validation in practice.',
    ],
  },

  presets: [
    {
      label: 'No regularization',
      description: 'OLS fit — coefficients can grow large and overfit on polynomial features.',
      state: { lambda: 0, regType: 'none', degree: 6 },
    },
    {
      label: 'Ridge moderate',
      description: 'L2 penalty at lambda=1 — all coefficients shrink, curve smooths out.',
      state: { lambda: 1, regType: 'ridge', degree: 6 },
    },
    {
      label: 'Lasso heavy',
      description: 'L1 penalty at lambda=3 — several coefficients snap to zero.',
      state: { lambda: 3, regType: 'lasso', degree: 6 },
    },
  ],

  explain: [
    'Regularization adds a penalty on model complexity to the loss function, preventing overfitting.',
    '\n\n',
    'Ridge (L2): Loss = MSE + λΣβⱼ², closed form: β = (XᵀX + λI)⁻¹Xᵀy. ',
    'All coefficients shrink toward zero proportionally. The penalty penalizes large weights ',
    'but rarely makes them exactly zero — Ridge keeps all features.',
    '\n\n',
    'Lasso (L1): Loss = MSE + λΣ|βⱼ|, solved via soft thresholding: ',
    'βⱼ ← sign(ρⱼ) · max(0, |ρⱼ| − λ/2). The soft thresholding operation can set ',
    'coefficients to exactly zero — Lasso performs implicit feature selection.',
    '\n\n',
    'As λ increases: Ridge shrinks all coefficients smoothly. Lasso sparsifies — ',
    'small coefficients vanish first. The "best" λ is chosen by cross-validation.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'from sklearn.linear_model import Ridge, Lasso',
      'from sklearn.preprocessing import PolynomialFeatures',
      'from sklearn.pipeline import make_pipeline',
      'import numpy as np',
      '',
      'X = np.linspace(0.5, 6.0, 12).reshape(-1, 1)',
      'y = np.array([0.6, 1.2, 0.8, 2.1, 1.5, 3.0, 2.2, 3.8, 3.1, 4.5, 3.9, 5.2])',
      '',
      '# Ridge (L2)',
      'ridge = make_pipeline(PolynomialFeatures(6), Ridge(alpha=1.0))',
      'ridge.fit(X, y)',
      '',
      '# Lasso (L1)',
      'lasso = make_pipeline(PolynomialFeatures(6), Lasso(alpha=0.1))',
      'lasso.fit(X, y)',
      '',
      'print("Ridge coefficients:", ridge[-1].coef_)',
      'print("Lasso coefficients:", lasso[-1].coef_)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What unique property does Lasso (L1) regularization have vs Ridge (L2)?',
      options: [
        'Lasso always produces lower train error',
        'Lasso can set coefficients exactly to zero, performing feature selection',
        'Lasso works only with polynomial features',
        'Lasso uses a squared penalty term',
      ],
      correct: 1,
    },
    {
      prompt: 'What happens to model complexity as λ increases in Ridge regression?',
      options: [
        'All coefficients grow larger',
        'The model becomes more expressive',
        'Coefficients shrink toward zero, reducing model complexity',
        'Training error increases while validation error decreases',
      ],
      correct: 2,
    },
  ],
});
