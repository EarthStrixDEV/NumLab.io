import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import DcaView from './dca-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type PricePreset = 'volatile' | 'trending' | 'crash-recovery';

export type DcaState = {
  monthlyAmount: number;   // $ invested per month via DCA
  preset: PricePreset;
};

// Prices for each period computed from preset
export type DcaResult = {
  prices: number[];         // monthly prices, length = 36
  dcaValues: number[];      // portfolio value at each month (DCA)
  lumpValues: number[];     // portfolio value at each month (lump sum on month 0)
  dcaShares: number[];      // cumulative shares owned via DCA
  lumpShares: number;       // shares bought with total on day 0
  dcaAvgCost: number[];     // average cost basis via DCA at each month
  totalInvested: number;    // same for both (monthlyAmount * 36)
  finalDca: number;
  finalLump: number;
  returnDca: number;        // %
  returnLump: number;       // %
};

// ─── Price generation (deterministic from preset) ─────────────────────────────

function generatePrices(preset: PricePreset): number[] {
  const N = 36;
  const prices: number[] = [];

  if (preset === 'volatile') {
    // Volatile sideways market: prices oscillate
    const base = 100;
    for (let i = 0; i < N; i++) {
      // deterministic "pseudo-random" via sine harmonics
      const noise =
        15 * Math.sin((i * 2.3)) +
        10 * Math.sin((i * 0.7 + 1.2)) +
        5  * Math.sin((i * 4.1 + 0.5));
      prices.push(Math.max(50, base + noise));
    }
  } else if (preset === 'trending') {
    // Steady uptrend with mild volatility
    const base = 80;
    for (let i = 0; i < N; i++) {
      const trend = i * 1.5;
      const noise = 6 * Math.sin(i * 1.8 + 0.3);
      prices.push(Math.max(50, base + trend + noise));
    }
  } else {
    // Crash then recovery: drops 50% at month 12, recovers by month 30
    const base = 100;
    for (let i = 0; i < N; i++) {
      let price: number;
      if (i < 12) {
        price = base - i * 3 + 4 * Math.sin(i * 1.5);
      } else if (i < 24) {
        price = (base - 36) + (i - 12) * 3 + 4 * Math.sin(i * 1.5);
      } else {
        price = (base - 36 + 36) + (i - 24) * 2.5 + 4 * Math.sin(i * 1.5);
      }
      prices.push(Math.max(20, price));
    }
  }
  return prices;
}

// ─── Playground ──────────────────────────────────────────────────────────────

export default definePlayground<DcaState, DcaResult>({
  slug: 'finance/dca',
  title: 'Dollar-Cost Average',
  tagline: 'Invest fixed amount monthly into a volatile asset. See DCA smooth the ride.',
  domain: 'financial',
  tags: ['investing', 'strategy'],
  featured: false,

  initialState: {
    monthlyAmount: 500,
    preset: 'volatile',
  },

  stateSchema: z.object({
    monthlyAmount: z.number().min(50).max(10000),
    preset: z.enum(['volatile', 'trending', 'crash-recovery']),
  }),

  compute: ({ monthlyAmount, preset }): DcaResult => {
    const prices = generatePrices(preset);
    const N = prices.length;
    const totalInvested = monthlyAmount * N;

    // Lump sum: invest all at month 0 price
    const lumpShares = totalInvested / prices[0];
    const lumpValues = prices.map((p) => lumpShares * p);

    // DCA: buy monthlyAmount / price shares each month
    let dcaSharesOwned = 0;
    let totalCostBasis = 0;
    const dcaValues: number[] = [];
    const dcaSharesArr: number[] = [];
    const dcaAvgCost: number[] = [];

    for (let i = 0; i < N; i++) {
      const shares = monthlyAmount / prices[i];
      dcaSharesOwned += shares;
      totalCostBasis += monthlyAmount;
      dcaValues.push(dcaSharesOwned * prices[i]);
      dcaSharesArr.push(dcaSharesOwned);
      dcaAvgCost.push(totalCostBasis / dcaSharesOwned);
    }

    const finalDca = dcaValues[N - 1];
    const finalLump = lumpValues[N - 1];

    return {
      prices,
      dcaValues,
      lumpValues,
      dcaShares: dcaSharesArr,
      lumpShares,
      dcaAvgCost,
      totalInvested,
      finalDca,
      finalLump,
      returnDca: ((finalDca - totalInvested) / totalInvested) * 100,
      returnLump: ((finalLump - totalInvested) / totalInvested) * 100,
    };
  },

  render: (ctx) => <DcaView ctx={ctx} />,

  howToPlay: {
    intro: 'Dollar-cost averaging invests the same fixed amount every period, regardless of price. Compare its outcome against putting all money in at once.',
    steps: [
      {
        action: 'Select a price series preset',
        effect: 'The chart switches to a different 36-month price path — observe how DCA and lump sum perform differently',
        icon: 'click',
      },
      {
        action: 'Slide the monthly investment amount',
        effect: 'Both DCA and lump sum scale proportionally — returns stay the same, absolute values change',
        icon: 'slide',
      },
      {
        action: 'Observe the average cost basis line',
        effect: 'DCA smooths the entry price — note how it differs from the period-0 price used by lump sum',
        icon: 'observe',
      },
    ],
    notice: [
      'DCA smooths entry price by buying more shares when prices are low and fewer when high.',
      'Lump sum generally wins in a steadily rising market because the money works longer.',
      'DCA tends to outperform in volatile or crash-recovery scenarios.',
    ],
  },

  presets: [
    {
      label: 'Volatile sideways',
      description: 'Prices oscillate without a clear trend — DCA benefits most here',
      state: { monthlyAmount: 500, preset: 'volatile' },
    },
    {
      label: 'Trending up',
      description: 'Steady uptrend — lump sum typically has the advantage',
      state: { monthlyAmount: 500, preset: 'trending' },
    },
    {
      label: 'Crash then recovery',
      description: 'Market drops 50% then recovers — see how DCA handles the dip',
      state: { monthlyAmount: 500, preset: 'crash-recovery' },
    },
  ],

  explain: [
    'Dollar-cost averaging (DCA) invests a fixed dollar amount at regular intervals regardless of price. ',
    'When prices are low, the fixed amount buys more shares. When prices are high, it buys fewer. ',
    'This reduces the average cost per share compared to always buying at the same price.',
    '\n\n',
    'DCA does not guarantee higher returns than lump-sum investing. In consistently rising markets, ',
    'lump sum typically wins because your money is invested longer. ',
    'DCA reduces regret risk — you never invest everything at a market peak.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      '# DCA simulation',
      'monthly = 500',
      'prices = [100, 95, 110, 88, 105, ...]  # monthly prices',
      '',
      '# DCA portfolio',
      'shares, invested = 0, 0',
      'for price in prices:',
      '    shares += monthly / price',
      '    invested += monthly',
      '',
      'dca_value = shares * prices[-1]',
      'print(f"DCA return: {(dca_value - invested) / invested * 100:.1f}%")',
      '',
      '# Lump sum',
      'total = monthly * len(prices)',
      'lump_shares = total / prices[0]',
      'lump_value = lump_shares * prices[-1]',
      'print(f"Lump sum return: {(lump_value - total) / total * 100:.1f}%")',
    ].join('\n'),
  },
});
