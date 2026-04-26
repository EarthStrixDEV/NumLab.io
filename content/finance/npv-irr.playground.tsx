import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import NpvIrrView from './npv-irr-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type NpvIrrState = {
  cashFlows: number[];   // index 0 = t=0 (initial investment, usually negative)
  discountRate: number;  // percent, e.g. 10
};

export type NpvIrrResult = {
  npv: number;
  irr: number | null;    // null if no real root found
  pvFactors: number[];   // PV factor per period
  pvCashFlows: number[]; // discounted cash flow per period
  npvCurve: { x: number; y: number }[]; // NPV vs discount rate 0–50%
  irrValid: boolean;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function computeNPV(cashFlows: number[], rate: number): number {
  const r = rate / 100;
  return cashFlows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + r, t), 0);
}

/**
 * IRR via bisection method — robust for educational use.
 * Returns null if no sign change found in [−99%, 1000%].
 */
function computeIRR(cashFlows: number[]): number | null {
  const lo = -0.99;
  const hi = 10.0;
  const f = (r: number) => cashFlows.reduce((s, cf, t) => s + cf / Math.pow(1 + r, t), 0);
  const fLo = f(lo);
  const fHi = f(hi);
  if (Math.sign(fLo) === Math.sign(fHi)) return null; // no real IRR in range
  let low = lo;
  let high = hi;
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (Math.abs(f(mid)) < 1e-8 || (high - low) / 2 < 1e-9) return mid * 100;
    if (Math.sign(f(mid)) === Math.sign(f(low))) low = mid;
    else high = mid;
  }
  return ((low + high) / 2) * 100;
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<NpvIrrState, NpvIrrResult>({
  slug: 'finance/npv-irr',
  title: 'NPV & IRR',
  tagline: 'Edit cash flows. See present value shrink with discounting.',
  domain: 'financial',
  tags: ['valuation', 'dcf'],
  featured: true,

  initialState: {
    cashFlows: [-10000, 3000, 4000, 4000, 3000, 2000],
    discountRate: 10,
  },

  stateSchema: z.object({
    cashFlows: z.array(z.number()).min(2).max(8),
    discountRate: z.number().min(0).max(100),
  }),

  compute: ({ cashFlows, discountRate }): NpvIrrResult => {
    const r = discountRate / 100;
    const pvFactors = cashFlows.map((_, t) => 1 / Math.pow(1 + r, t));
    const pvCashFlows = cashFlows.map((cf, t) => cf / Math.pow(1 + r, t));
    const npv = pvCashFlows.reduce((s, v) => s + v, 0);
    const irr = computeIRR(cashFlows);

    // NPV curve: 0%–50% in 51 steps
    const npvCurve: { x: number; y: number }[] = [];
    for (let rate = 0; rate <= 50; rate++) {
      npvCurve.push({ x: rate, y: computeNPV(cashFlows, rate) });
    }

    return {
      npv,
      irr,
      pvFactors,
      pvCashFlows,
      npvCurve,
      irrValid: irr !== null,
    };
  },

  render: (ctx) => <NpvIrrView ctx={ctx} />,

  howToPlay: {
    intro: 'Future cash flows are worth less today. Discounting to present value reveals whether a project creates or destroys value.',
    steps: [
      {
        action: 'Click any cash flow cell and type a new value',
        effect: 'Each bar in the waterfall updates; NPV and IRR recalculate immediately',
        icon: 'type',
      },
      {
        action: 'Slide the discount rate',
        effect: 'The NPV curve shifts left or right — observe where it crosses zero (that is the IRR)',
        icon: 'slide',
      },
      {
        action: 'Set the discount rate equal to the displayed IRR',
        effect: 'NPV reaches exactly zero — confirming the relationship between the two measures',
        icon: 'observe',
      },
    ],
    notice: [
      'Positive NPV means the project returns more than the required rate — it creates value.',
      'IRR is the break-even discount rate. If IRR exceeds your hurdle rate, the project is worth considering.',
      'IRR can be undefined or misleading when cash flows change sign more than once.',
    ],
  },

  presets: [
    {
      label: 'Simple project',
      description: 'Standard upfront investment with steady positive cash flows',
      state: { cashFlows: [-10000, 3000, 4000, 4000, 3000, 2000], discountRate: 10 },
    },
    {
      label: 'Long payback',
      description: 'Investment with back-loaded returns — discounting hits harder',
      state: { cashFlows: [-20000, 500, 1000, 2000, 5000, 8000, 10000], discountRate: 10 },
    },
    {
      label: 'Front-loaded',
      description: 'Large early cash inflows — IRR will be high',
      state: { cashFlows: [-8000, 6000, 4000, 2000, 1000], discountRate: 10 },
    },
  ],

  explain: [
    'Net Present Value (NPV) discounts all future cash flows back to today using a required rate of return. ',
    'A dollar received in the future is worth less than a dollar today — the discount rate captures ',
    'the opportunity cost of waiting. NPV = sum of CF_t / (1+r)^t for each period t.',
    '\n\n',
    'Internal Rate of Return (IRR) is the discount rate at which NPV equals zero — ',
    'the break-even rate of return. If IRR exceeds your required return, the investment creates value.',
    '\n\n',
    'Decision rule: accept a project if NPV > 0, or equivalently if IRR > required return.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'cash_flows = [-10000, 3000, 4000, 4000, 3000, 2000]',
      'discount_rate = 0.10  # 10%',
      '',
      '# NPV',
      'npv = np.npv(discount_rate, cash_flows)  # numpy >= 1.17 removed this',
      '# Manual:',
      'npv = sum(cf / (1 + discount_rate)**t for t, cf in enumerate(cash_flows))',
      'print(f"NPV: ${npv:,.2f}")',
      '',
      '# IRR (requires numpy-financial or scipy)',
      'import numpy_financial as npf',
      'irr = npf.irr(cash_flows)',
      'print(f"IRR: {irr*100:.2f}%")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'If NPV is positive at a 10% discount rate, the investment:',
      options: [
        'Creates value above the 10% hurdle rate',
        'Loses money in absolute terms',
        'Has an IRR below 10%',
        'Returns exactly 10% per year',
      ],
      correct: 0,
    },
    {
      prompt: 'What does IRR represent?',
      options: [
        'The discount rate that makes NPV equal to zero',
        'The total undiscounted sum of all cash flows',
        'The annual growth rate of the initial investment',
        'The risk-free rate for the project',
      ],
      correct: 0,
    },
  ],
});
