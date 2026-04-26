import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import BlackScholesView from './black-scholes-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type BlackScholesState = {
  spotPrice: number;      // S — current price
  strikePrice: number;    // K — strike price
  riskFreeRate: number;   // r — % per year
  timeToExpiry: number;   // T — years
  volatility: number;     // sigma — % per year
};

export type GreekSet = {
  delta: number;
  gamma: number;
  theta: number;   // per day
  vega: number;    // per 1% vol
  rho: number;     // per 1% rate
};

export type BlackScholesResult = {
  callPrice: number;
  putPrice: number;
  d1: number;
  d2: number;
  callGreeks: GreekSet;
  putGreeks: GreekSet;
  priceCurve: { x: number; y: number }[];  // call price vs spot
  putCurve: { x: number; y: number }[];
};

// ─── Normal CDF — Abramowitz & Stegun rational approximation ─────────────────
// Max error < 7.5e-8 — sufficient for educational use

function normCDF(x: number): number {
  if (x < -8) return 0;
  if (x > 8) return 1;
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const poly =
    t * (0.319381530 +
    t * (-0.356563782 +
    t * (1.781477937 +
    t * (-1.821255978 +
    t * 1.330274429))));
  const c = 1 - (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-x * x / 2) * poly;
  return x >= 0 ? c : 1 - c;
}

function normPDF(x: number): number {
  return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
}

// ─── Black-Scholes pricing ───────────────────────────────────────────────────

function bsCompute(
  S: number,
  K: number,
  r: number,
  T: number,
  sigma: number
): { callPrice: number; putPrice: number; d1: number; d2: number } {
  if (T <= 0) {
    const callPrice = Math.max(S - K, 0);
    const putPrice = Math.max(K - S, 0);
    return { callPrice, putPrice, d1: 0, d2: 0 };
  }
  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r + sigma * sigma / 2) * T) / (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;
  const callPrice = S * normCDF(d1) - K * Math.exp(-r * T) * normCDF(d2);
  const putPrice = K * Math.exp(-r * T) * normCDF(-d2) - S * normCDF(-d1);
  return { callPrice, putPrice, d1, d2 };
}

function bsGreeks(
  S: number,
  K: number,
  r: number,
  T: number,
  sigma: number,
  d1: number,
  d2: number
): { callGreeks: GreekSet; putGreeks: GreekSet } {
  if (T <= 0) {
    const zero: GreekSet = { delta: 0, gamma: 0, theta: 0, vega: 0, rho: 0 };
    return { callGreeks: zero, putGreeks: zero };
  }
  const sqrtT = Math.sqrt(T);
  const nd1 = normPDF(d1);
  const nd2 = normCDF(d2);
  const nNeg_d2 = normCDF(-d2);
  const kert = K * Math.exp(-r * T);

  const gamma = nd1 / (S * sigma * sqrtT);
  const vega = S * nd1 * sqrtT / 100; // per 1% change in vol

  const callDelta = normCDF(d1);
  const putDelta = callDelta - 1;

  const callTheta = (-(S * nd1 * sigma) / (2 * sqrtT) - r * kert * nd2) / 365;
  const putTheta  = (-(S * nd1 * sigma) / (2 * sqrtT) + r * kert * nNeg_d2) / 365;

  const callRho = kert * T * nd2 / 100;        // per 1% rate
  const putRho  = -kert * T * nNeg_d2 / 100;

  return {
    callGreeks: { delta: callDelta, gamma, theta: callTheta, vega, rho: callRho },
    putGreeks:  { delta: putDelta,  gamma, theta: putTheta,  vega, rho: putRho  },
  };
}

// ─── Playground ──────────────────────────────────────────────────────────────

export default definePlayground<BlackScholesState, BlackScholesResult>({
  slug: 'finance/black-scholes',
  title: 'Black-Scholes Viz',
  tagline: 'Slide volatility and time. Watch the option price surface shift.',
  domain: 'financial',
  tags: ['options', 'pricing'],
  featured: false,

  initialState: {
    spotPrice:    100,
    strikePrice:  100,
    riskFreeRate: 5,
    timeToExpiry: 1,
    volatility:   20,
  },

  stateSchema: z.object({
    spotPrice:    z.number().min(1).max(10000),
    strikePrice:  z.number().min(1).max(10000),
    riskFreeRate: z.number().min(0).max(30),
    timeToExpiry: z.number().min(0.01).max(5),
    volatility:   z.number().min(1).max(200),
  }),

  compute: ({ spotPrice, strikePrice, riskFreeRate, timeToExpiry, volatility }): BlackScholesResult => {
    const r     = riskFreeRate / 100;
    const sigma = volatility / 100;
    const T     = timeToExpiry;
    const S     = spotPrice;
    const K     = strikePrice;

    const { callPrice, putPrice, d1, d2 } = bsCompute(S, K, r, T, sigma);
    const { callGreeks, putGreeks } = bsGreeks(S, K, r, T, sigma, d1, d2);

    // Price curve: call and put price vs spot (range: 50%–150% of strike)
    const lo = K * 0.4;
    const hi = K * 1.6;
    const steps = 80;
    const stepSize = (hi - lo) / steps;

    const priceCurve: { x: number; y: number }[] = [];
    const putCurveArr: { x: number; y: number }[] = [];

    for (let i = 0; i <= steps; i++) {
      const spot = lo + i * stepSize;
      const res = bsCompute(spot, K, r, T, sigma);
      priceCurve.push({ x: spot, y: res.callPrice });
      putCurveArr.push({ x: spot, y: res.putPrice });
    }

    return {
      callPrice,
      putPrice,
      d1,
      d2,
      callGreeks,
      putGreeks,
      priceCurve,
      putCurve: putCurveArr,
    };
  },

  render: (ctx) => <BlackScholesView ctx={ctx} />,

  howToPlay: {
    intro: 'The formula that priced the options market. Five inputs produce the theoretical call and put price, plus the Greeks.',
    steps: [
      {
        action: 'Slide the spot price (S) relative to the strike (K)',
        effect: 'Delta updates — notice it approaches 1 as the call goes deep in-the-money',
        icon: 'slide',
      },
      {
        action: 'Slide the volatility (sigma)',
        effect: 'Both call and put prices rise — Vega shows how sensitive the price is per 1% vol change',
        icon: 'slide',
      },
      {
        action: 'Slide time to expiry toward zero',
        effect: 'Option price decays toward intrinsic value; Theta (daily decay) accelerates near expiry',
        icon: 'slide',
      },
      {
        action: 'Observe the Greeks panel',
        effect: 'Each Greek measures a distinct dimension of risk — compare call vs put values',
        icon: 'observe',
      },
    ],
    notice: [
      'Vega is large for long-dated options — implied volatility changes affect price significantly.',
      'Theta is time decay: the option loses value each day, accelerating as expiry approaches.',
      'Delta of an at-the-money option is approximately 0.5 for both call and put (in magnitude).',
    ],
  },

  presets: [
    {
      label: 'At-the-money',
      description: 'Spot equals strike — highest time value, delta near 0.5',
      state: { spotPrice: 100, strikePrice: 100, riskFreeRate: 5, timeToExpiry: 1, volatility: 20 },
    },
    {
      label: 'In-the-money call',
      description: 'Spot well above strike — high delta, mostly intrinsic value',
      state: { spotPrice: 120, strikePrice: 100, riskFreeRate: 5, timeToExpiry: 1, volatility: 20 },
    },
    {
      label: 'High volatility',
      description: 'Elevated implied vol — option prices inflate significantly',
      state: { spotPrice: 100, strikePrice: 100, riskFreeRate: 5, timeToExpiry: 1, volatility: 50 },
    },
    {
      label: 'Near expiry',
      description: 'One week remaining — Theta decay is at its steepest',
      state: { spotPrice: 100, strikePrice: 100, riskFreeRate: 5, timeToExpiry: 0.02, volatility: 20 },
    },
  ],

  explain: [
    'The Black-Scholes model prices European options under assumptions of constant volatility, ',
    'no dividends, and log-normally distributed returns.',
    '\n\n',
    'Call price: C = S·N(d₁) − K·e^(−rT)·N(d₂), where d₁ = [ln(S/K) + (r + σ²/2)T] / (σ√T), d₂ = d₁ − σ√T.',
    '\n\n',
    'The Greeks measure sensitivity: Delta (price sensitivity to spot), Gamma (delta sensitivity to spot), ',
    'Theta (time decay per day), Vega (sensitivity to volatility), Rho (sensitivity to interest rate).',
  ].join(''),
});
