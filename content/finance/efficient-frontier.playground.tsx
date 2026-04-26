import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import EfficientFrontierView from './efficient-frontier-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type EfficientFrontierState = {
  returnA: number;    // expected return % Asset A
  stdDevA: number;    // std deviation % Asset A
  returnB: number;    // expected return % Asset B
  stdDevB: number;    // std deviation % Asset B
  correlation: number; // −1 to +1
  weightA: number;    // 0–100 (% in Asset A)
};

export type FrontierPoint = { risk: number; ret: number; weight: number };

export type EfficientFrontierResult = {
  frontierPoints: FrontierPoint[];  // 101 points sweeping w=0..1
  currentPoint: FrontierPoint;
  minVariancePoint: FrontierPoint;
  minVarianceWeight: number;
  diversificationBenefit: number;  // risk saved vs all-in A (%)
};

// ─── Compute ─────────────────────────────────────────────────────────────────

function portfolioStats(
  wA: number,
  retA: number,
  retB: number,
  sigA: number,
  sigB: number,
  rho: number
): FrontierPoint {
  const wB = 1 - wA;
  const ret = wA * retA + wB * retB;
  const variance =
    wA * wA * sigA * sigA +
    wB * wB * sigB * sigB +
    2 * wA * wB * rho * sigA * sigB;
  const risk = Math.sqrt(Math.max(0, variance));
  return { risk, ret, weight: wA };
}

// ─── Playground ──────────────────────────────────────────────────────────────

export default definePlayground<EfficientFrontierState, EfficientFrontierResult>({
  slug: 'finance/efficient-frontier',
  title: 'Portfolio Frontier',
  tagline: 'Mix two risky assets. Trace the efficient frontier.',
  domain: 'financial',
  tags: ['portfolio', 'risk-return'],
  featured: true,

  initialState: {
    returnA: 12,
    stdDevA: 20,
    returnB: 8,
    stdDevB: 10,
    correlation: 0.3,
    weightA: 50,
  },

  stateSchema: z.object({
    returnA: z.number().min(0).max(50),
    stdDevA: z.number().min(0.1).max(80),
    returnB: z.number().min(0).max(50),
    stdDevB: z.number().min(0.1).max(80),
    correlation: z.number().min(-1).max(1),
    weightA: z.number().min(0).max(100),
  }),

  compute: ({
    returnA,
    stdDevA,
    returnB,
    stdDevB,
    correlation,
    weightA,
  }): EfficientFrontierResult => {
    const sigA = stdDevA;
    const sigB = stdDevB;
    const rho = correlation;

    // Sweep 101 weights for frontier curve
    const frontierPoints: FrontierPoint[] = [];
    for (let i = 0; i <= 100; i++) {
      const w = i / 100;
      frontierPoints.push(portfolioStats(w, returnA, returnB, sigA, sigB, rho));
    }

    // Current portfolio
    const currentPoint = portfolioStats(weightA / 100, returnA, returnB, sigA, sigB, rho);

    // Min-variance portfolio: w* = (σB² − ρσAσB) / (σA² + σB² − 2ρσAσB)
    const denom = sigA * sigA + sigB * sigB - 2 * rho * sigA * sigB;
    let mvWeight = denom !== 0 ? (sigB * sigB - rho * sigA * sigB) / denom : 0.5;
    mvWeight = Math.max(0, Math.min(1, mvWeight));
    const minVariancePoint = portfolioStats(mvWeight, returnA, returnB, sigA, sigB, rho);

    // Diversification benefit vs all-in A
    const allInARisk = sigA;
    const diversificationBenefit =
      allInARisk > 0
        ? Math.max(0, ((allInARisk - minVariancePoint.risk) / allInARisk) * 100)
        : 0;

    return {
      frontierPoints,
      currentPoint,
      minVariancePoint,
      minVarianceWeight: mvWeight * 100,
      diversificationBenefit,
    };
  },

  render: (ctx) => <EfficientFrontierView ctx={ctx} />,

  howToPlay: {
    intro: 'Mix two risky assets. Correlation shapes the risk-return frontier — lower correlation means more diversification benefit.',
    steps: [
      {
        action: 'Adjust the expected returns for Asset A and Asset B',
        effect: 'The frontier curve stretches along the return axis; the minimum-variance point shifts',
        icon: 'slide',
      },
      {
        action: 'Adjust the volatilities of each asset',
        effect: 'Higher volatility spreads the frontier further right along the risk axis',
        icon: 'slide',
      },
      {
        action: 'Slide the correlation from +1 down to -1',
        effect: 'Watch the frontier bow leftward — negative correlation creates the largest diversification benefit',
        icon: 'slide',
      },
      {
        action: 'Slide the allocation weight',
        effect: 'Your current portfolio point moves along the frontier curve',
        icon: 'slide',
      },
    ],
    notice: [
      'Negative correlation reduces total portfolio risk most — the frontier bows furthest left.',
      'The minimum-variance point is the leftmost tip of the frontier curve.',
      'Rational investors select portfolios on the upper segment of the frontier — same risk, higher return.',
    ],
  },

  presets: [
    {
      label: 'Diversified',
      description: 'Moderate negative correlation — typical stocks and bonds mix',
      state: { returnA: 10, stdDevA: 20, returnB: 5, stdDevB: 8, correlation: -0.2, weightA: 60 },
    },
    {
      label: 'Concentrated',
      description: 'High correlation — limited diversification benefit',
      state: { returnA: 12, stdDevA: 25, returnB: 9, stdDevB: 18, correlation: 0.8, weightA: 50 },
    },
    {
      label: 'Negative correlation',
      description: 'Strong negative correlation — near-maximum risk reduction possible',
      state: { returnA: 10, stdDevA: 20, returnB: 8, stdDevB: 15, correlation: -0.7, weightA: 50 },
    },
  ],

  explain: [
    'The efficient frontier shows all possible risk-return combinations for a two-asset portfolio. ',
    'By mixing assets with imperfect correlation, you can achieve higher return for the same risk, ',
    'or equal return with lower risk — this is the free lunch of diversification.',
    '\n\n',
    'Portfolio risk: σ_p = sqrt(w_A²σ_A² + w_B²σ_B² + 2w_Aw_Bρσ_Aσ_B). ',
    'When correlation ρ = −1, risk can be eliminated entirely. ',
    'When ρ = +1, diversification provides no benefit.',
    '\n\n',
    'The minimum-variance portfolio is the leftmost point on the frontier. ',
    'Rational investors choose portfolios on the upper segment of the frontier — same risk, more return.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      'import matplotlib.pyplot as plt',
      '',
      'ret_A, sig_A = 0.12, 0.20',
      'ret_B, sig_B = 0.08, 0.10',
      'rho = 0.3',
      '',
      'weights = np.linspace(0, 1, 101)',
      'rets = weights * ret_A + (1 - weights) * ret_B',
      'vols = np.sqrt(',
      '    weights**2 * sig_A**2 +',
      '    (1-weights)**2 * sig_B**2 +',
      '    2 * weights * (1-weights) * rho * sig_A * sig_B',
      ')',
      '',
      'plt.plot(vols * 100, rets * 100)',
      'plt.xlabel("Risk (std dev %)")',
      'plt.ylabel("Expected Return (%)")',
      'plt.title("Efficient Frontier")',
      'plt.show()',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'When the correlation between two assets equals −1, what is possible?',
      options: [
        'Complete risk elimination through combining them',
        'Maximum return with zero investment',
        'The portfolio always has the highest possible return',
        'Both assets must have the same expected return',
      ],
      correct: 0,
    },
    {
      prompt: 'The minimum-variance portfolio is the point on the frontier that:',
      options: [
        'Has the lowest risk regardless of return',
        'Has the highest Sharpe ratio',
        'Allocates 50% to each asset always',
        'Maximizes expected return',
      ],
      correct: 0,
    },
  ],
});
