import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import MonteCarloView from './monte-carlo-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type MonteCarloState = {
  initialValue: number;    // $ starting portfolio
  annualReturn: number;    // mu % per year
  annualVol: number;       // sigma % per year
  years: number;           // horizon in years (months = years * 12)
  seed: number;            // deterministic seed for reproducibility
};

export type MonteCarloResult = {
  // We store 1000 paths but only send percentile bands + sample paths to keep result small
  samplePaths: number[][];    // 20 representative paths for spaghetti (each = monthly values)
  p10: number[];              // 10th percentile at each month
  p50: number[];              // 50th percentile (median)
  p90: number[];              // 90th percentile
  months: number[];           // [0, 1, 2, ... years*12]
  finalValues: number[];      // final values of all 1000 paths (for histogram)
  probDouble: number;         // % of paths where final >= 2x initial
  probLoss: number;           // % of paths where final < initial
  initialValue: number;       // echo for reference lines
};

// ─── Box-Muller normal RNG (seeded LCG) ──────────────────────────────────────

function lcg(seed: number): () => number {
  let s = seed & 0x7fffffff;
  return function next() {
    s = ((s * 1664525 + 1013904223) & 0x7fffffff);
    return s / 0x7fffffff;
  };
}

function makeBoxMuller(rand: () => number): () => number {
  let spare: number | null = null;
  return function gauss(): number {
    if (spare !== null) { const v = spare; spare = null; return v; }
    let u, v, s;
    do {
      u = rand() * 2 - 1;
      v = rand() * 2 - 1;
      s = u * u + v * v;
    } while (s >= 1 || s === 0);
    const m = Math.sqrt(-2 * Math.log(s) / s);
    spare = v * m;
    return u * m;
  };
}

// ─── GBM simulation ──────────────────────────────────────────────────────────

function simulatePaths(
  S0: number,
  mu: number,
  sigma: number,
  nMonths: number,
  nPaths: number,
  seed: number
): number[][] {
  const dt = 1 / 12;
  const drift = (mu - 0.5 * sigma * sigma) * dt;
  const vol   = sigma * Math.sqrt(dt);

  const rand = lcg(seed);
  const gauss = makeBoxMuller(rand);

  const paths: number[][] = [];
  for (let p = 0; p < nPaths; p++) {
    const path: number[] = [S0];
    let S = S0;
    for (let t = 0; t < nMonths; t++) {
      S = S * Math.exp(drift + vol * gauss());
      path.push(S);
    }
    paths.push(path);
  }
  return paths;
}

function percentile(sorted: number[], pct: number): number {
  const idx = (pct / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

// ─── Playground ──────────────────────────────────────────────────────────────

export default definePlayground<MonteCarloState, MonteCarloResult>({
  slug: 'finance/monte-carlo',
  title: 'Monte Carlo Returns',
  tagline: 'Simulate 1000 portfolio paths. See the cone of uncertainty widen.',
  domain: 'financial',
  tags: ['simulation', 'risk'],
  featured: true,

  initialState: {
    initialValue: 10000,
    annualReturn: 8,
    annualVol:    15,
    years:        10,
    seed:         42,
  },

  stateSchema: z.object({
    initialValue: z.number().min(100).max(1000000),
    annualReturn: z.number().min(-10).max(30),
    annualVol:    z.number().min(1).max(80),
    years:        z.number().min(1).max(30),
    seed:         z.number().min(0).max(9999),
  }),

  compute: ({ initialValue, annualReturn, annualVol, years, seed }): MonteCarloResult => {
    const mu    = annualReturn / 100;
    const sigma = annualVol / 100;
    const nMonths = years * 12;
    const N_PATHS = 30;

    const paths = simulatePaths(initialValue, mu, sigma, nMonths, N_PATHS, seed);

    // Build month-by-month percentiles
    const months: number[] = Array.from({ length: nMonths + 1 }, (_, i) => i);
    const p10: number[] = [];
    const p50: number[] = [];
    const p90: number[] = [];

    for (let t = 0; t <= nMonths; t++) {
      const vals = paths.map((p) => p[t]).sort((a, b) => a - b);
      p10.push(percentile(vals, 10));
      p50.push(percentile(vals, 50));
      p90.push(percentile(vals, 90));
    }

    // Sample 20 representative paths (evenly spaced by final value rank)
    const sortedByFinal = [...paths].sort((a, b) => a[nMonths] - b[nMonths]);
    const samplePaths: number[][] = [];
    for (let i = 0; i < 20; i++) {
      const idx = Math.round((i / 19) * (N_PATHS - 1));
      samplePaths.push(sortedByFinal[idx]);
    }

    // Final values for histogram
    const finalValues = paths.map((p) => p[nMonths]);

    // Probabilities
    const probDouble = (finalValues.filter((v) => v >= 2 * initialValue).length / N_PATHS) * 100;
    const probLoss   = (finalValues.filter((v) => v < initialValue).length / N_PATHS) * 100;

    return {
      samplePaths,
      p10,
      p50,
      p90,
      months,
      finalValues,
      probDouble,
      probLoss,
      initialValue,
    };
  },

  render: (ctx) => <MonteCarloView ctx={ctx} />,

  howToPlay: {
    intro: 'Simulate 30 portfolio paths driven by Geometric Brownian Motion. The cone of outcomes widens as the time horizon extends.',
    steps: [
      {
        action: 'Slide the annual return (mu)',
        effect: 'The median path shifts up or down; the 50th percentile band rises with higher return',
        icon: 'slide',
      },
      {
        action: 'Slide the volatility (sigma)',
        effect: 'The cone widens or narrows — higher volatility creates a wider range of outcomes',
        icon: 'slide',
      },
      {
        action: 'Extend the years horizon',
        effect: 'Uncertainty compounds — the gap between 10th and 90th percentile grows noticeably',
        icon: 'slide',
      },
      {
        action: 'Change the seed value',
        effect: 'A different random path set is generated — note that the percentile bands remain stable',
        icon: 'type',
      },
    ],
    notice: [
      'Percentile bands show the range of outcomes: 80% of simulated paths fall between p10 and p90.',
      'Volatility widens the cone — the same expected return produces very different outcomes at high sigma.',
      'These simulations assume constant parameters. Real markets have changing volatility and drift.',
    ],
  },

  presets: [
    {
      label: 'Conservative',
      description: 'Lower return, lower volatility — narrow outcome cone',
      state: { initialValue: 10000, annualReturn: 5, annualVol: 8, years: 10, seed: 42 },
    },
    {
      label: 'Balanced',
      description: 'Moderate return and volatility — typical diversified portfolio',
      state: { initialValue: 10000, annualReturn: 8, annualVol: 15, years: 10, seed: 42 },
    },
    {
      label: 'Aggressive',
      description: 'Higher expected return with higher volatility — wide outcome range',
      state: { initialValue: 10000, annualReturn: 12, annualVol: 25, years: 10, seed: 42 },
    },
    {
      label: 'Crash scenario',
      description: 'Negative expected return with high volatility — see the loss distribution',
      state: { initialValue: 10000, annualReturn: -5, annualVol: 30, years: 5, seed: 42 },
    },
  ],

  explain: [
    'Monte Carlo simulation models portfolio value using Geometric Brownian Motion (GBM): ',
    'S_{t+1} = S_t × exp((μ − σ²/2)Δt + σ√Δt · Z) where Z ~ N(0,1).',
    '\n\n',
    'The drift term (μ − σ²/2) is the log-return after correcting for the Jensen inequality — ',
    'arithmetic return μ overstates the geometric (compound) growth.',
    '\n\n',
    'Running 1000 paths reveals the cone of uncertainty: the range of outcomes widens over time. ',
    'The 10th–90th percentile band shows where 80% of outcomes land.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'S0, mu, sigma = 10_000, 0.08, 0.15',
      'dt, T = 1/12, 10  # monthly steps, 10 year horizon',
      'n_months, n_paths = int(T / dt), 1_000',
      '',
      '# GBM simulation',
      'Z = np.random.standard_normal((n_paths, n_months))',
      'log_returns = (mu - 0.5 * sigma**2) * dt + sigma * np.sqrt(dt) * Z',
      'paths = S0 * np.exp(np.cumsum(log_returns, axis=1))',
      'paths = np.column_stack([np.full(n_paths, S0), paths])',
      '',
      '# Percentile bands',
      'p10 = np.percentile(paths, 10, axis=0)',
      'p50 = np.percentile(paths, 50, axis=0)',
      'p90 = np.percentile(paths, 90, axis=0)',
      '',
      'print(f"Median final value: ${p50[-1]:,.0f}")',
      'prob_double = (paths[:, -1] >= 2 * S0).mean() * 100',
      'print(f"Probability of doubling: {prob_double:.1f}%")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'In Geometric Brownian Motion, the drift term uses (mu − sigma²/2) instead of mu because:',
      options: [
        'Compounding of log returns requires a Jensen inequality correction',
        'The simulation runs monthly not annually',
        'Higher volatility always increases expected returns',
        'The risk-free rate must be subtracted first',
      ],
      correct: 0,
    },
    {
      prompt: 'What does the widening cone of uncertainty in Monte Carlo represent?',
      options: [
        'Greater range of possible outcomes as the time horizon extends',
        'Increasing volatility parameter over time',
        'The portfolio losing diversification over time',
        'Monte Carlo simulation becomes less accurate over longer periods',
      ],
      correct: 0,
    },
  ],
});
