import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import OptionPayoffView from './option-payoff-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type OptionStrategy =
  | 'long-call'
  | 'long-put'
  | 'short-call'
  | 'short-put'
  | 'covered-call'
  | 'protective-put';

export type OptionPayoffState = {
  strategy: OptionStrategy;
  strike: number;
  premium: number;
  spotPrice: number;  // current/reference spot price
};

export type PayoffPoint = { x: number; y: number };

export type OptionPayoffResult = {
  payoffCurve: PayoffPoint[];   // P&L at expiry for each spot price
  breakEvenPrice: number | null;
  maxProfit: number;            // Infinity encoded as 999999
  maxLoss: number;              // -Infinity encoded as -999999
  currentPnL: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function longCallPayoff(S: number, K: number, premium: number): number {
  return Math.max(S - K, 0) - premium;
}

function longPutPayoff(S: number, K: number, premium: number): number {
  return Math.max(K - S, 0) - premium;
}

function shortCallPayoff(S: number, K: number, premium: number): number {
  return -longCallPayoff(S, K, premium);
}

function shortPutPayoff(S: number, K: number, premium: number): number {
  return -longPutPayoff(S, K, premium);
}

function coveredCallPayoff(S: number, K: number, premium: number, spot0: number): number {
  // Long stock (bought at spot0) + short call
  return (S - spot0) + shortCallPayoff(S, K, premium);
}

function protectivePutPayoff(S: number, K: number, premium: number, spot0: number): number {
  // Long stock (bought at spot0) + long put
  return (S - spot0) + longPutPayoff(S, K, premium);
}

function computePayoff(
  strategy: OptionStrategy,
  S: number,
  K: number,
  premium: number,
  spot0: number
): number {
  switch (strategy) {
    case 'long-call':      return longCallPayoff(S, K, premium);
    case 'long-put':       return longPutPayoff(S, K, premium);
    case 'short-call':     return shortCallPayoff(S, K, premium);
    case 'short-put':      return shortPutPayoff(S, K, premium);
    case 'covered-call':   return coveredCallPayoff(S, K, premium, spot0);
    case 'protective-put': return protectivePutPayoff(S, K, premium, spot0);
  }
}

// ─── Playground ──────────────────────────────────────────────────────────────

export default definePlayground<OptionPayoffState, OptionPayoffResult>({
  slug: 'finance/option-payoff',
  title: 'Option Payoff',
  tagline: 'Set strike and premium. See your P&L at expiry.',
  domain: 'financial',
  tags: ['options', 'derivatives'],
  featured: false,

  initialState: {
    strategy: 'long-call',
    strike: 100,
    premium: 5,
    spotPrice: 100,
  },

  stateSchema: z.object({
    strategy: z.enum([
      'long-call',
      'long-put',
      'short-call',
      'short-put',
      'covered-call',
      'protective-put',
    ]),
    strike: z.number().min(1).max(10000),
    premium: z.number().min(0).max(1000),
    spotPrice: z.number().min(1).max(10000),
  }),

  compute: ({ strategy, strike, premium, spotPrice }): OptionPayoffResult => {
    const lo = Math.max(1, spotPrice * 0.3);
    const hi = spotPrice * 1.7;
    const steps = 120;
    const stepSize = (hi - lo) / steps;

    const payoffCurve: PayoffPoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const S = lo + i * stepSize;
      const pnl = computePayoff(strategy, S, strike, premium, spotPrice);
      payoffCurve.push({ x: S, y: pnl });
    }

    // Break-even: first x where payoff crosses 0
    let breakEvenPrice: number | null = null;
    for (let i = 0; i < payoffCurve.length - 1; i++) {
      const a = payoffCurve[i];
      const b = payoffCurve[i + 1];
      if (a.y * b.y <= 0 && a.x !== b.x) {
        breakEvenPrice = a.x - a.y * ((b.x - a.x) / (b.y - a.y));
        break;
      }
    }

    // Analytic max/min for common strategies
    const sentinelMax = 999999;
    const sentinelMin = -999999;

    let maxProfit: number;
    let maxLoss: number;

    switch (strategy) {
      case 'long-call':
        maxProfit = sentinelMax; // unlimited upside
        maxLoss = -premium;
        break;
      case 'long-put':
        maxProfit = strike - premium;
        maxLoss = -premium;
        break;
      case 'short-call':
        maxProfit = premium;
        maxLoss = sentinelMin; // unlimited downside
        break;
      case 'short-put':
        maxProfit = premium;
        maxLoss = -(strike - premium);
        break;
      case 'covered-call':
        maxProfit = (strike - spotPrice) + premium;
        maxLoss = sentinelMin; // stock can go to 0
        break;
      case 'protective-put':
        maxProfit = sentinelMax; // unlimited upside
        maxLoss = -(spotPrice - strike + premium);
        break;
    }

    const currentPnL = computePayoff(strategy, spotPrice, strike, premium, spotPrice);

    return {
      payoffCurve,
      breakEvenPrice,
      maxProfit,
      maxLoss,
      currentPnL,
    };
  },

  render: (ctx) => <OptionPayoffView ctx={ctx} />,

  howToPlay: {
    intro: 'Options give rights, not obligations. The payoff diagram shows your profit and loss at every possible stock price at expiry.',
    steps: [
      {
        action: 'Select a strategy from the chip row',
        effect: 'The payoff curve shape changes — note whether max loss or max profit is bounded',
        icon: 'click',
      },
      {
        action: 'Slide the strike price',
        effect: 'The break-even point and the kink in the payoff curve shift along the price axis',
        icon: 'slide',
      },
      {
        action: 'Slide the premium',
        effect: 'Higher premium raises the break-even — you need a larger move to profit',
        icon: 'slide',
      },
      {
        action: 'Hover over the payoff curve',
        effect: 'See the exact P&L at each stock price at expiry',
        icon: 'hover',
      },
    ],
    notice: [
      'Long options (call or put) have limited loss — the maximum you can lose is the premium paid.',
      'Short options have limited gain (the premium received) but potentially large loss.',
      'Break-even for a long call: strike + premium. For a long put: strike minus premium.',
    ],
  },

  presets: [
    {
      label: 'Long Call',
      description: 'Right to buy — profit if stock rises above break-even',
      state: { strategy: 'long-call', strike: 100, premium: 5, spotPrice: 100 },
    },
    {
      label: 'Long Put',
      description: 'Right to sell — profit if stock falls below break-even',
      state: { strategy: 'long-put', strike: 100, premium: 5, spotPrice: 100 },
    },
    {
      label: 'Covered Call',
      description: 'Own the stock, sell a call — generate income, cap upside',
      state: { strategy: 'covered-call', strike: 105, premium: 4, spotPrice: 100 },
    },
    {
      label: 'Protective Put',
      description: 'Own the stock, buy a put — floor the downside at a cost',
      state: { strategy: 'protective-put', strike: 95, premium: 3, spotPrice: 100 },
    },
  ],

  explain: [
    'An option gives the buyer the right, but not the obligation, to buy (call) or sell (put) ',
    'an asset at a fixed strike price before or at expiry. The premium is the cost of this right.',
    '\n\n',
    'At expiry: Long Call P&L = max(S−K, 0) − premium. Long Put P&L = max(K−S, 0) − premium. ',
    'The break-even is where P&L = 0: for a long call, break-even = K + premium.',
    '\n\n',
    'Combined strategies (covered call, protective put) pair the option with the underlying stock ',
    'to cap risk or generate income.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'S = np.linspace(50, 150, 200)  # spot prices at expiry',
      'K, premium = 100, 5',
      '',
      '# Long call',
      'long_call = np.maximum(S - K, 0) - premium',
      '',
      '# Long put',
      'long_put = np.maximum(K - S, 0) - premium',
      '',
      'print(f"Long call break-even: {K + premium}")',
      'print(f"Long put break-even: {K - premium}")',
    ].join('\n'),
  },
});
