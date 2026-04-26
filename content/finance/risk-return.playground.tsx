import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import RiskReturnView from './risk-return-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type Asset = {
  id: string;
  label: string;
  risk: number;    // std dev %
  ret: number;     // expected return %
};

export type RiskReturnState = {
  riskFreeRate: number;   // % (Rf for Sharpe and CML)
  assets: Asset[];
};

export type AssetWithSharpe = Asset & {
  sharpe: number;
  isBestSharpe: boolean;
};

export type CMLPoint = { x: number; y: number };

export type RiskReturnResult = {
  assetsWithSharpe: AssetWithSharpe[];
  cmlPoints: CMLPoint[];   // Capital Market Line: from (0, Rf) tangent through best Sharpe
  bestSharpeId: string;
};

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_ASSETS: Asset[] = [
  { id: 'cash',    label: 'Cash',     risk: 0.5,  ret: 2 },
  { id: 'bonds',   label: 'Bonds',    risk: 5,    ret: 4.5 },
  { id: 'gold',    label: 'Gold',     risk: 16,   ret: 6 },
  { id: 're',      label: 'Real Estate', risk: 12, ret: 8 },
  { id: 'stocks',  label: 'Stocks',   risk: 20,   ret: 10 },
  { id: 'crypto',  label: 'Crypto',   risk: 70,   ret: 20 },
];

// ─── Playground ──────────────────────────────────────────────────────────────

export default definePlayground<RiskReturnState, RiskReturnResult>({
  slug: 'finance/risk-return',
  title: 'Risk & Return',
  tagline: 'Plot assets by volatility and expected return. See the Sharpe ratio move.',
  domain: 'financial',
  tags: ['portfolio', 'sharpe'],
  featured: false,

  initialState: {
    riskFreeRate: 4,
    assets: DEFAULT_ASSETS,
  },

  stateSchema: z.object({
    riskFreeRate: z.number().min(0).max(20),
    assets: z.array(z.object({
      id:    z.string(),
      label: z.string(),
      risk:  z.number().min(0).max(120),
      ret:   z.number().min(-20).max(60),
    })).min(1).max(12),
  }),

  compute: ({ riskFreeRate, assets }): RiskReturnResult => {
    const rf = riskFreeRate;

    // Sharpe ratio per asset
    const assetsWithSharpe: AssetWithSharpe[] = assets.map((a) => ({
      ...a,
      sharpe: a.risk > 0 ? (a.ret - rf) / a.risk : 0,
      isBestSharpe: false,
    }));

    // Find best Sharpe
    let bestIdx = 0;
    for (let i = 1; i < assetsWithSharpe.length; i++) {
      if (assetsWithSharpe[i].sharpe > assetsWithSharpe[bestIdx].sharpe) {
        bestIdx = i;
      }
    }
    assetsWithSharpe[bestIdx].isBestSharpe = true;
    const bestAsset = assetsWithSharpe[bestIdx];
    const bestSharpeId = bestAsset.id;

    // Capital Market Line: y = Rf + Sharpe * x
    const maxRisk = Math.max(...assets.map((a) => a.risk), 30) * 1.2;
    const cmlPoints: CMLPoint[] = [
      { x: 0,       y: rf },
      { x: maxRisk, y: rf + bestAsset.sharpe * maxRisk },
    ];

    return { assetsWithSharpe, cmlPoints, bestSharpeId };
  },

  render: (ctx) => <RiskReturnView ctx={ctx} />,

  howToPlay: {
    intro: 'All investments trade off risk and return. The Sharpe ratio measures how much excess return you receive per unit of risk.',
    steps: [
      {
        action: 'Drag an asset dot on the chart',
        effect: 'Its risk-return position updates; the Sharpe ratio in the table recalculates',
        icon: 'drag',
      },
      {
        action: 'Slide the risk-free rate',
        effect: 'All Sharpe ratios shift — the Capital Market Line rotates around the y-axis intercept',
        icon: 'slide',
      },
      {
        action: 'Observe the Capital Market Line',
        effect: 'Assets above the line have better risk-adjusted return than the best single asset',
        icon: 'observe',
      },
    ],
    notice: [
      'Higher Sharpe ratio means more return per unit of risk taken above the risk-free rate.',
      'The Capital Market Line shows the best achievable return for each level of risk.',
      'Assets below the CML are inefficient — a combination of the risk-free asset and the tangency portfolio does better.',
    ],
  },

  presets: [
    {
      label: 'Stocks + Bonds',
      description: 'Classic two-asset mix with moderate risk-free rate',
      state: {
        riskFreeRate: 4,
        assets: [
          { id: 'bonds',  label: 'Bonds',  risk: 5,  ret: 4.5 },
          { id: 'stocks', label: 'Stocks', risk: 20, ret: 10  },
        ],
      },
    },
    {
      label: 'All equity',
      description: 'Multiple equity-like assets across risk spectrum',
      state: {
        riskFreeRate: 4,
        assets: [
          { id: 're',     label: 'Real Estate', risk: 12, ret: 8  },
          { id: 'stocks', label: 'Stocks',      risk: 20, ret: 10 },
          { id: 'crypto', label: 'Crypto',      risk: 70, ret: 20 },
        ],
      },
    },
    {
      label: 'Conservative',
      description: 'Lower-risk assets including cash and short bonds',
      state: {
        riskFreeRate: 4,
        assets: [
          { id: 'cash',  label: 'Cash',       risk: 0.5, ret: 2   },
          { id: 'bonds', label: 'Bonds',      risk: 5,   ret: 4.5 },
          { id: 'gold',  label: 'Gold',       risk: 16,  ret: 6   },
        ],
      },
    },
  ],

  explain: [
    'The risk-return plot places assets on axes of expected return (y) and risk/volatility (x). ',
    'Rational investors prefer higher return for the same risk, or lower risk for the same return.',
    '\n\n',
    'The Sharpe ratio = (return − Rf) / σ measures return earned per unit of risk above the risk-free rate. ',
    'The Capital Market Line (CML) passes through the risk-free asset (0, Rf) and the tangency portfolio — ',
    'the risky asset (or portfolio) with the highest Sharpe ratio.',
    '\n\n',
    'Assets above the CML are undervalued (too cheap given their risk); ',
    'assets below are overpriced relative to their Sharpe.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      '# Sharpe ratio',
      'rf = 0.04  # risk-free rate',
      'assets = {',
      '    "Stocks": (0.20, 0.10),  # (std_dev, return)',
      '    "Bonds":  (0.05, 0.045),',
      '    "Crypto": (0.70, 0.20),',
      '}',
      '',
      'for name, (sigma, ret) in assets.items():',
      '    sharpe = (ret - rf) / sigma',
      '    print(f"{name}: Sharpe = {sharpe:.2f}")',
    ].join('\n'),
  },
});
