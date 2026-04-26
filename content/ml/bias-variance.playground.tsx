import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import BiasVarianceView from './bias-variance-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type BVState = {
  degree: number;       // polynomial degree 1-12
  noise: number;        // noise level 0.1-2.0
};

export type BVResult = {
  degree: number;
  trainPoints: { x: number; y: number }[];
  valPoints: { x: number; y: number }[];
  fitCoeffs: number[];   // polynomial coefficients
  trainError: number;    // MSE on train
  valError: number;      // MSE on validation
  fitCurve: { x: number; y: number }[];  // sampled curve
  trueCurve: { x: number; y: number }[]; // true function
  region: 'underfit' | 'sweet' | 'overfit';
};

// ─── True function: sin(1.5x) on [0, 2π] ─────────────────────────────────────

const X_MIN = 0;
const X_MAX = 6.28;
const TRUE_FN = (x: number) => Math.sin(1.5 * x);

// ─── Deterministic dataset (fixed seed) ──────────────────────────────────────

export function generateDataset(noise: number): { train: {x:number;y:number}[]; val: {x:number;y:number}[] } {
  let seed = 31337;
  function rand(): number {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  }
  function randn(): number {
    // Box-Muller
    const u = Math.max(1e-10, rand());
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  const N_TRAIN = 20;
  const N_VAL = 15;
  const all = Array.from({ length: N_TRAIN + N_VAL }, () => {
    const x = rand() * (X_MAX - X_MIN) + X_MIN;
    const y = TRUE_FN(x) + randn() * noise;
    return { x, y };
  });

  return {
    train: all.slice(0, N_TRAIN),
    val: all.slice(N_TRAIN),
  };
}

// ─── Polynomial regression via Vandermonde matrix (simple Gaussian elim) ─────

function polyFit(xs: number[], ys: number[], degree: number): number[] {
  const n = xs.length;
  const d = degree + 1;
  if (n < d) {
    // Underdetermined — reduce degree
    return polyFit(xs, ys, n - 1);
  }

  // Build Vandermonde matrix A (n x d)
  // Use least-squares via normal equations: AᵀA β = Aᵀy
  // For numerical stability, center x
  const xMean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const xc = xs.map((x) => x - xMean);

  const A: number[][] = xc.map((x) =>
    Array.from({ length: d }, (_, j) => Math.pow(x, j))
  );

  // AᵀA
  const AtA: number[][] = Array.from({ length: d }, (_, i) =>
    Array.from({ length: d }, (_, j) =>
      A.reduce((sum, row) => sum + row[i]! * row[j]!, 0)
    )
  );
  // Aᵀy
  const Aty: number[] = Array.from({ length: d }, (_, i) =>
    A.reduce((sum, row, ri) => sum + row[i]! * ys[ri]!, 0)
  );

  // Solve AtA * β = Aty via Gaussian elimination
  const m = d;
  const aug: number[][] = AtA.map((row, i) => [...row, Aty[i]!]);

  for (let col = 0; col < m; col++) {
    // Pivot
    let pivotRow = col;
    for (let row = col + 1; row < m; row++) {
      if (Math.abs(aug[row]![col]!) > Math.abs(aug[pivotRow]![col]!)) pivotRow = row;
    }
    [aug[col], aug[pivotRow]] = [aug[pivotRow]!, aug[col]!];
    const pivot = aug[col]![col]!;
    if (Math.abs(pivot) < 1e-12) continue;
    for (let row = 0; row < m; row++) {
      if (row === col) continue;
      const factor = aug[row]![col]! / pivot;
      for (let c = col; c <= m; c++) {
        aug[row]![c]! -= factor * aug[col]![c]!;
      }
    }
  }

  const beta = Array.from({ length: d }, (_, i) => {
    const diag = aug[i]![i]!;
    return Math.abs(diag) < 1e-12 ? 0 : aug[i]![m]! / diag;
  });

  // These coefficients are for centered x. Convert back.
  // Rather than full conversion, just store and evaluate with centering.
  // We'll store [xMean, ...beta] with xMean as first element as a signal.
  return [xMean, ...beta];
}

function polyEval(coeffs: number[], x: number): number {
  if (coeffs.length === 0) return 0;
  const xMean = coeffs[0]!;
  const beta = coeffs.slice(1);
  const xc = x - xMean;
  return beta.reduce((sum, b, j) => sum + b * Math.pow(xc, j), 0);
}

function mse(pts: { x: number; y: number }[], coeffs: number[]): number {
  if (pts.length === 0 || coeffs.length === 0) return 0;
  const errors = pts.map(({ x, y }) => (y - polyEval(coeffs, x)) ** 2);
  return errors.reduce((a, b) => a + b, 0) / pts.length;
}

// ─── Main compute ─────────────────────────────────────────────────────────────

export function computeBiasVariance(state: BVState): BVResult {
  const { train, val } = generateDataset(state.noise);
  const degree = Math.max(1, Math.min(12, state.degree));

  const coeffs = polyFit(
    train.map((p) => p.x),
    train.map((p) => p.y),
    degree
  );

  const trainError = mse(train, coeffs);
  const valError = mse(val, coeffs);

  // Sample fit curve
  const SAMPLES = 80;
  const fitCurve = Array.from({ length: SAMPLES }, (_, i) => {
    const x = X_MIN + (i / (SAMPLES - 1)) * (X_MAX - X_MIN);
    const y = polyEval(coeffs, x);
    return { x, y };
  });
  const trueCurve = Array.from({ length: SAMPLES }, (_, i) => {
    const x = X_MIN + (i / (SAMPLES - 1)) * (X_MAX - X_MIN);
    return { x, y: TRUE_FN(x) };
  });

  const region: BVResult['region'] =
    degree <= 2 ? 'underfit' : degree >= 7 ? 'overfit' : 'sweet';

  return {
    degree,
    trainPoints: train,
    valPoints: val,
    fitCoeffs: coeffs,
    trainError,
    valError,
    fitCurve,
    trueCurve,
    region,
  };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<BVState, BVResult>({
  slug: 'ml/bias-variance',
  title: 'Bias-Variance Tradeoff',
  tagline: 'Slide model complexity. See underfitting vs overfitting live.',
  domain: 'ml',
  tags: ['generalization', 'regularization'],
  featured: true,

  initialState: {
    degree: 3,
    noise: 0.4,
  },

  stateSchema: z.object({
    degree: z.number().int().min(1).max(12),
    noise: z.number().min(0.1).max(2.0),
  }),

  compute: (state): BVResult => computeBiasVariance(state),

  render: (ctx) => <BiasVarianceView ctx={ctx} />,

  howToPlay: {
    intro: 'Slide polynomial degree to move between underfitting and overfitting. Watch train vs validation error diverge.',
    steps: [
      {
        action: 'Drag the degree slider from 1 to 12',
        effect: 'The fitted curve changes shape — low degree underfits, high degree overfits',
        icon: 'slide',
      },
      {
        action: 'Observe train error vs validation error simultaneously',
        effect: 'Train error decreases monotonically; validation error forms a U-curve',
        icon: 'observe',
      },
      {
        action: 'Drag the noise slider higher',
        effect: 'Increases scatter in the data — the sweet spot degree shifts lower',
        icon: 'slide',
      },
      {
        action: 'Find the degree where validation error is minimum',
        effect: 'This is the sweet spot — best generalization for the current noise level',
        icon: 'observe',
      },
    ],
    notice: [
      'Low degree means high bias — the model cannot capture the true curve shape.',
      'High degree means high variance — the model memorizes noise and fails on new data.',
      'The sweet spot minimizes validation error, not training error.',
    ],
  },

  presets: [
    {
      label: 'Underfit (degree 1)',
      description: 'Linear model on sine data — maximum bias, minimum variance.',
      state: { degree: 1, noise: 0.4 },
    },
    {
      label: 'Sweet spot (degree 4)',
      description: 'Balanced complexity — low validation error, good generalization.',
      state: { degree: 4, noise: 0.4 },
    },
    {
      label: 'Overfit (degree 10)',
      description: 'Highly flexible model that chases noise — training error near zero, high val error.',
      state: { degree: 10, noise: 0.4 },
    },
    {
      label: 'High noise',
      description: 'Same data with more noise — the sweet spot shifts and val error rises.',
      state: { degree: 4, noise: 1.5 },
    },
  ],

  explain: [
    'The bias-variance tradeoff describes the tension between model simplicity and flexibility. ',
    'A high-bias model (polynomial degree 1) underfits — it cannot capture the true pattern. ',
    'A high-variance model (degree 12) overfits — it memorizes noise and generalizes poorly.',
    '\n\n',
    'Train error always decreases with complexity. Validation error follows a U-curve: ',
    'it decreases until the sweet spot, then rises as the model starts fitting noise. ',
    'The sweet spot minimizes val error and gives best generalization.',
    '\n\n',
    'Mathematically: Expected error = Bias² + Variance + Noise. ',
    'Bias² is the error from wrong assumptions. Variance is sensitivity to data fluctuations. ',
    'Noise is irreducible. The goal is to minimize Bias² + Variance, not one alone.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      'from sklearn.preprocessing import PolynomialFeatures',
      'from sklearn.linear_model import LinearRegression',
      'from sklearn.pipeline import make_pipeline',
      '',
      'X_train = np.linspace(0, 6.28, 20).reshape(-1, 1)',
      'y_train = np.sin(1.5 * X_train.ravel()) + np.random.randn(20) * 0.4',
      '',
      'for degree in [1, 3, 7, 12]:',
      '    model = make_pipeline(PolynomialFeatures(degree), LinearRegression())',
      '    model.fit(X_train, y_train)',
      '    train_err = np.mean((model.predict(X_train) - y_train)**2)',
      '    print(f"degree={degree:2d}  train_MSE={train_err:.4f}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'A model with degree=1 fitting sin data has high ___ and low ___.',
      options: [
        'variance, bias',
        'bias, variance',
        'noise, bias',
        'train error, val error',
      ],
      correct: 1,
    },
    {
      prompt: 'What does the validation error curve look like as model complexity increases?',
      options: [
        'Always decreasing',
        'Always increasing',
        'U-shaped — decreases then rises',
        'Flat — validation error is independent of complexity',
      ],
      correct: 2,
    },
  ],
});
