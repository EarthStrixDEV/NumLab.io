import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import BondDurationView from './bond-duration-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type BondDurationState = {
  faceValue: number;      // $
  couponRate: number;     // % per year
  maturityYears: number;  // years
  marketYield: number;    // % per year (YTM)
};

export type CashFlowBar = {
  period: number;   // 1-based year
  amount: number;   // coupon or coupon+face
  pv: number;       // present value
  isFinal: boolean; // true for last period (includes face value)
  weight: number;   // t * PV(CF) / Price (for duration center-of-mass)
};

export type BondDurationResult = {
  bondPrice: number;
  macaulayDuration: number;
  modifiedDuration: number;
  cashFlowBars: CashFlowBar[];
  priceCurve: { x: number; y: number }[];  // price vs yield
  durationCenter: number;                   // weighted avg period (center of mass in years)
};

// ─── Playground ──────────────────────────────────────────────────────────────

export default definePlayground<BondDurationState, BondDurationResult>({
  slug: 'finance/bond-duration',
  title: 'Bond Duration',
  tagline: 'Change yield. See how bond price and duration respond.',
  domain: 'financial',
  tags: ['bonds', 'fixed-income'],
  featured: false,

  initialState: {
    faceValue: 1000,
    couponRate: 6,
    maturityYears: 10,
    marketYield: 6,
  },

  stateSchema: z.object({
    faceValue:     z.number().min(100).max(100000),
    couponRate:    z.number().min(0).max(30),
    maturityYears: z.number().min(1).max(30),
    marketYield:   z.number().min(0.1).max(30),
  }),

  compute: ({ faceValue, couponRate, maturityYears, marketYield }): BondDurationResult => {
    const c = (couponRate / 100) * faceValue;   // annual coupon payment
    const y = marketYield / 100;
    const n = maturityYears;

    // Build cash flows (annual coupons + face at maturity)
    const cashFlowBars: CashFlowBar[] = [];
    let bondPrice = 0;
    let weightedSum = 0;

    for (let t = 1; t <= n; t++) {
      const cf = t === n ? c + faceValue : c;
      const pv = cf / Math.pow(1 + y, t);
      bondPrice += pv;
      weightedSum += t * pv;
      cashFlowBars.push({
        period: t,
        amount: cf,
        pv,
        isFinal: t === n,
        weight: 0, // filled below
      });
    }

    const macaulayDuration = bondPrice > 0 ? weightedSum / bondPrice : 0;
    const modifiedDuration = macaulayDuration / (1 + y);

    // Fill weights (t * PV / Price — for viz)
    for (const bar of cashFlowBars) {
      bar.weight = (bar.period * bar.pv) / (bondPrice || 1);
    }

    // Price vs yield curve (0.1%–20% yield, 80 steps)
    const priceCurve: { x: number; y: number }[] = [];
    for (let i = 0; i <= 80; i++) {
      const yld = 0.001 + i * (0.20 - 0.001) / 80;
      let p = 0;
      for (let t = 1; t <= n; t++) {
        const cf = t === n ? c + faceValue : c;
        p += cf / Math.pow(1 + yld, t);
      }
      priceCurve.push({ x: yld * 100, y: p });
    }

    return {
      bondPrice,
      macaulayDuration,
      modifiedDuration,
      cashFlowBars,
      priceCurve,
      durationCenter: macaulayDuration,
    };
  },

  render: (ctx) => <BondDurationView ctx={ctx} />,

  howToPlay: {
    intro: 'Bond prices move opposite to yields. Duration measures how sensitive a bond is to interest rate changes.',
    steps: [
      {
        action: 'Slide the coupon rate',
        effect: 'Lower coupon means more weight on the distant face value — duration increases',
        icon: 'slide',
      },
      {
        action: 'Slide the maturity (years)',
        effect: 'Duration extends with maturity; the price-yield curve becomes more convex',
        icon: 'slide',
      },
      {
        action: 'Slide the market yield',
        effect: 'Bond price moves inversely — observe the non-linear (convex) shape of the price-yield curve',
        icon: 'slide',
      },
      {
        action: 'Observe the cash flow bars',
        effect: 'Bar height shows present value — note how distant cash flows shrink with higher yields',
        icon: 'observe',
      },
    ],
    notice: [
      'Longer duration means larger price swings for a given yield change.',
      'A zero-coupon bond has duration equal to its maturity — all cash flow is at the end.',
      'Modified Duration approximates: 1% yield rise implies roughly Modified Duration % price fall.',
    ],
  },

  presets: [
    {
      label: 'Short-term Treasury',
      description: '2-year bond — low duration, low price sensitivity',
      state: { faceValue: 1000, couponRate: 5, maturityYears: 2, marketYield: 5 },
    },
    {
      label: '10y corporate',
      description: '10-year bond with moderate coupon — meaningful interest rate risk',
      state: { faceValue: 1000, couponRate: 6, maturityYears: 10, marketYield: 6 },
    },
    {
      label: 'Zero-coupon',
      description: 'No coupons — duration equals maturity, maximum price sensitivity',
      state: { faceValue: 1000, couponRate: 0, maturityYears: 10, marketYield: 6 },
    },
    {
      label: 'High yield',
      description: 'Higher coupon, higher yield — note reduced duration vs same maturity investment grade',
      state: { faceValue: 1000, couponRate: 10, maturityYears: 10, marketYield: 10 },
    },
  ],

  explain: [
    'Bond price is the present value of all future cash flows: coupons and face value at maturity, ',
    'discounted at the market yield (YTM). When yield rises, price falls — and vice versa.',
    '\n\n',
    'Macaulay Duration is the weighted average time to receive all cash flows, ',
    'where weights are the share of total present value: D = sum(t × PV(CF_t)) / Price.',
    '\n\n',
    'Modified Duration = Macaulay Duration / (1 + y) approximates the percentage price change ',
    'per 1% change in yield: ΔP/P ≈ −ModDuration × Δy. Longer duration means higher interest rate sensitivity.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'face, coupon_rate, n, ytm = 1000, 0.06, 10, 0.06',
      'c = coupon_rate * face',
      '',
      '# Bond price',
      'cash_flows = [c] * (n - 1) + [c + face]',
      'price = sum(cf / (1 + ytm)**t for t, cf in enumerate(cash_flows, 1))',
      'print(f"Price: ${price:,.2f}")',
      '',
      '# Macaulay duration',
      'weighted = sum(t * cf / (1 + ytm)**t for t, cf in enumerate(cash_flows, 1))',
      'mac_dur = weighted / price',
      'mod_dur = mac_dur / (1 + ytm)',
      'print(f"Macaulay Duration: {mac_dur:.4f} years")',
      'print(f"Modified Duration: {mod_dur:.4f}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'When market yield increases, what happens to bond price?',
      options: [
        'Price decreases (inverse relationship)',
        'Price increases',
        'Price stays the same',
        'Price doubles',
      ],
      correct: 0,
    },
    {
      prompt: 'Modified Duration is used to approximate:',
      options: [
        '% price change per 1% change in yield',
        'Total interest income over bond life',
        'Probability of bond default',
        'Number of coupon payments remaining',
      ],
      correct: 0,
    },
  ],
});
