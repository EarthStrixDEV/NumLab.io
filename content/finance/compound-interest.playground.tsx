import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import LineChart from '@numlab/viz/LineChart';

// ─── Types ───────────────────────────────────────────────────────────────────

type CompoundFreq = 'annual' | 'monthly' | 'daily' | 'continuous';

type CompoundState = {
  principal: number;
  annualRate: number;
  years: number;
  frequency: CompoundFreq;
};

type CompoundResult = {
  finalValueCompound: number;
  finalValueSimple: number;
  totalInterestCompound: number;
  totalInterestSimple: number;
  yearsToDouble: number;
  compoundPoints: { x: number; y: number }[];
  simplePoints: { x: number; y: number }[];
};

// ─── Constants ────────────────────────────────────────────────────────────────

const FREQ_OPTIONS: { id: CompoundFreq; label: string; n: number | null }[] = [
  { id: 'annual',     label: 'Annual',     n: 1 },
  { id: 'monthly',    label: 'Monthly',    n: 12 },
  { id: 'daily',      label: 'Daily',      n: 365 },
  { id: 'continuous', label: 'Continuous', n: null },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function freqN(freq: CompoundFreq): number | null {
  return FREQ_OPTIONS.find((f) => f.id === freq)?.n ?? 1;
}

function compoundValue(P: number, r: number, t: number, n: number | null): number {
  if (n === null) return P * Math.exp(r * t);       // continuous
  return P * Math.pow(1 + r / n, n * t);
}

function fmtUSD(n: number): string {
  if (!isFinite(n)) return '--';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

// ─── Render component ─────────────────────────────────────────────────────────

function CompoundInterestRender({
  state,
  result,
  setState,
}: {
  state: CompoundState;
  result: CompoundResult;
  setState: (s: CompoundState | ((p: CompoundState) => CompoundState)) => void;
}) {
  return (
    <div className="compound-layout">
      {/* ── Controls ─── */}
      <div className="compound-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · parameters
        </div>

        {/* Principal */}
        <div className="compound-slider-group">
          <label className="compound-slider-label" htmlFor="ci-principal">
            principal
            <span className="compound-slider-value">{fmtUSD(state.principal)}</span>
          </label>
          <input
            id="ci-principal"
            type="range"
            min={1000}
            max={100000}
            step={1000}
            value={state.principal}
            className="compound-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, principal: Number(e.target.value) }))
            }
          />
        </div>

        {/* Annual rate */}
        <div className="compound-slider-group">
          <label className="compound-slider-label" htmlFor="ci-rate">
            annual rate
            <span className="compound-slider-value">{state.annualRate.toFixed(1)}%</span>
          </label>
          <input
            id="ci-rate"
            type="range"
            min={0.5}
            max={30}
            step={0.5}
            value={state.annualRate}
            className="compound-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, annualRate: Number(e.target.value) }))
            }
          />
        </div>

        {/* Years */}
        <div className="compound-slider-group">
          <label className="compound-slider-label" htmlFor="ci-years">
            years
            <span className="compound-slider-value">{state.years} yr</span>
          </label>
          <input
            id="ci-years"
            type="range"
            min={1}
            max={50}
            step={1}
            value={state.years}
            className="compound-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, years: Number(e.target.value) }))
            }
          />
        </div>

        {/* Compounding frequency */}
        <div className="compound-slider-group">
          <span className="compound-slider-label">compounding</span>
          <div className="compound-chip-row" role="radiogroup" aria-label="compounding frequency">
            {FREQ_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={state.frequency === opt.id}
                className={`compound-chip${state.frequency === opt.id ? ' compound-chip-active' : ''}`}
                onClick={() =>
                  setState((prev) => ({ ...prev, frequency: opt.id }))
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Chart ─── */}
      <div className="compound-chart-section">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · growth over time
        </div>
        <LineChart
          series={[
            {
              name: 'Compound',
              points: result.compoundPoints,
              color: 'var(--gold)',
              dashed: false,
            },
            {
              name: 'Simple',
              points: result.simplePoints,
              color: 'var(--sage)',
              dashed: true,
            },
          ]}
          width={500}
          height={260}
          xLabel="Years"
          yLabel="Value ($)"
          formatX={(n) => String(Math.round(n))}
          formatY={(n) =>
            n >= 1000000
              ? `$${(n / 1000000).toFixed(1)}M`
              : n >= 1000
              ? `$${(n / 1000).toFixed(0)}k`
              : `$${n.toFixed(0)}`
          }
          ariaLabel="Compound vs simple interest growth over time"
        />
      </div>

      {/* ── Result panel ─── */}
      <div className="compound-result-panel">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · final values
        </div>
        <div className="compound-result-grid">
          <div className="compound-result-item compound-result-primary">
            <span className="compound-result-label">final value (compound)</span>
            <span className="compound-result-val gold-val">{fmtUSD(result.finalValueCompound)}</span>
          </div>
          <div className="compound-result-item">
            <span className="compound-result-label">total interest earned</span>
            <span className="compound-result-val">{fmtUSD(result.totalInterestCompound)}</span>
          </div>
          <div className="compound-result-item">
            <span className="compound-result-label">final value (simple)</span>
            <span className="compound-result-val sage-val">{fmtUSD(result.finalValueSimple)}</span>
          </div>
          <div className="compound-result-item">
            <span className="compound-result-label">interest (simple)</span>
            <span className="compound-result-val">{fmtUSD(result.totalInterestSimple)}</span>
          </div>
        </div>

        {/* Rule of 72 callout */}
        <div className="compound-rule72">
          <span className="compound-rule72-label">Rule of 72</span>
          <span className="compound-rule72-body">
            At {state.annualRate.toFixed(1)}% per year, your money doubles in approximately{' '}
            <strong>{result.yearsToDouble.toFixed(1)} years</strong>
            &nbsp;(72 &divide; {state.annualRate.toFixed(1)})
          </span>
        </div>
      </div>

      {/* ── Disclaimer ─── */}
      <p className="compound-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<CompoundState, CompoundResult>({
  slug: 'finance/compound-interest',
  title: 'Compound Interest',
  tagline: 'Add time. See money grow faster than you expect.',
  domain: 'financial',
  tags: ['interest', 'time-value'],
  featured: true,

  initialState: {
    principal: 10000,
    annualRate: 7,
    years: 20,
    frequency: 'annual',
  },

  stateSchema: z.object({
    principal: z.number().min(1),
    annualRate: z.number().min(0.1).max(100),
    years: z.number().min(1).max(100),
    frequency: z.enum(['annual', 'monthly', 'daily', 'continuous']),
  }),

  compute: ({ principal, annualRate, years, frequency }): CompoundResult => {
    const r = annualRate / 100;
    const n = freqN(frequency);
    const steps = Math.min(years, 200);
    const stepSize = years / steps;

    const compoundPoints: { x: number; y: number }[] = [];
    const simplePoints: { x: number; y: number }[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i * stepSize;
      compoundPoints.push({ x: t, y: compoundValue(principal, r, t, n) });
      simplePoints.push({ x: t, y: principal * (1 + r * t) });
    }

    const finalValueCompound = compoundValue(principal, r, years, n);
    const finalValueSimple = principal * (1 + r * years);

    return {
      finalValueCompound,
      finalValueSimple,
      totalInterestCompound: finalValueCompound - principal,
      totalInterestSimple: finalValueSimple - principal,
      yearsToDouble: r > 0 ? 72 / annualRate : Infinity,
      compoundPoints,
      simplePoints,
    };
  },

  render: (ctx) =>
    React.createElement(CompoundInterestRender, ctx as Parameters<typeof CompoundInterestRender>[0]),

  howToPlay: {
    intro: 'Money earning interest on interest. The growth accelerates with time.',
    steps: [
      {
        action: 'Slide the principal amount',
        effect: 'The chart rescales — observe the absolute gap between compound and simple interest',
        icon: 'slide',
      },
      {
        action: 'Slide the annual rate',
        effect: 'The curve steepens or flattens; the Rule of 72 estimate updates below the chart',
        icon: 'slide',
      },
      {
        action: 'Slide the years further out',
        effect: 'Notice how the gap widens non-linearly — compounding accelerates in later years',
        icon: 'slide',
      },
      {
        action: 'Switch the compounding frequency chip',
        effect: 'Daily and continuous compounding add a small but measurable amount over annual',
        icon: 'click',
      },
    ],
    notice: [
      'Rule of 72: years to double is approximately 72 divided by the annual rate percentage.',
      'Compounding frequency matters less than rate and time — focus on those two first.',
      'The dashed line is simple interest; the solid line is compound. The gap is the compounding effect.',
    ],
  },

  presets: [
    {
      label: 'Savings account (4% / 30y)',
      description: 'Typical high-yield savings or CD rate over a long horizon',
      state: { principal: 10000, annualRate: 4, years: 30, frequency: 'monthly' },
    },
    {
      label: 'Stock market avg (7% / 20y)',
      description: 'Approximate long-run equity market real return',
      state: { principal: 10000, annualRate: 7, years: 20, frequency: 'annual' },
    },
    {
      label: 'Aggressive (10% / 40y)',
      description: 'Higher expected return over a full career investment horizon',
      state: { principal: 10000, annualRate: 10, years: 40, frequency: 'annual' },
    },
  ],

  explain: [
    'Compound interest earns returns on both the original principal and on previously earned interest. ',
    'With simple interest, you earn the same fixed amount each period. With compound interest, ',
    'each period\'s interest becomes part of the principal for the next period.',
    '\n\n',
    'The formula is A = P(1 + r/n)^(nt) where P is principal, r is annual rate, ',
    'n is compounding frequency, and t is years. For continuous compounding: A = Pe^(rt). ',
    'The Rule of 72 approximates the doubling time: years ≈ 72 / (annual rate %).',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import math',
      '',
      'P, r, t = 10_000, 0.07, 20',
      '',
      '# Annual compounding',
      'compound = P * (1 + r) ** t',
      '',
      '# Monthly compounding',
      'n = 12',
      'compound_monthly = P * (1 + r/n) ** (n*t)',
      '',
      '# Continuous compounding',
      'compound_cont = P * math.exp(r * t)',
      '',
      '# Simple interest',
      'simple = P * (1 + r * t)',
      '',
      'print(f"Annual compound:    ${compound:,.0f}")',
      'print(f"Monthly compound:   ${compound_monthly:,.0f}")',
      'print(f"Continuous compound:${compound_cont:,.0f}")',
      'print(f"Simple interest:    ${simple:,.0f}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'You invest $1,000 at 6% annual compound interest. What is the value after 2 years?',
      options: ['$1,123.60', '$1,120.00', '$1,060.00', '$1,200.00'],
      correct: 0,
    },
    {
      prompt: 'Using the Rule of 72, how long does it take to double money at 9% annual interest?',
      options: ['8 years', '9 years', '7.2 years', '12 years'],
      correct: 0,
    },
  ],
});
