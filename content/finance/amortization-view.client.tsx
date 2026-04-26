'use client';

import React, { useState } from 'react';
import StackedBars from '@numlab/viz/StackedBars';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type AmortState = {
  loanAmount: number;
  annualRate: number;
  termMonths: number;
  extraPayment: number;
};

type YearBucket = {
  label: string;
  principal: number;
  interest: number;
};

type AmortResult = {
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  yearBuckets: YearBucket[];
  balancePoints: { x: number; y: number }[];
  paidPoints: { x: number; y: number }[];
  extraMonthlyPayment: number;
  extraPayoffMonth: number | null;
  extraInterestSaved: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtUSD(n: number): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

// ─── View component ───────────────────────────────────────────────────────────

export default function AmortizationView({
  ctx,
}: {
  ctx: RenderContext<AmortState, AmortResult>;
}) {
  const { state, result, setState } = ctx;
  const [hoveredYear, setHoveredYear] = useState<string | null>(null);

  return (
    <div className="amort-layout">
      {/* ── Controls ─── */}
      <div className="amort-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · loan parameters
        </div>

        {/* Loan amount */}
        <div className="amort-slider-group">
          <label className="amort-slider-label" htmlFor="amort-amount">
            loan amount
            <span className="amort-slider-value">{fmtUSD(state.loanAmount)}</span>
          </label>
          <input
            id="amort-amount"
            type="range"
            min={10000}
            max={1000000}
            step={10000}
            value={state.loanAmount}
            className="amort-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, loanAmount: Number(e.target.value) }))
            }
          />
        </div>

        {/* Annual rate */}
        <div className="amort-slider-group">
          <label className="amort-slider-label" htmlFor="amort-rate">
            annual rate
            <span className="amort-slider-value">{state.annualRate.toFixed(2)}%</span>
          </label>
          <input
            id="amort-rate"
            type="range"
            min={0.5}
            max={20}
            step={0.25}
            value={state.annualRate}
            className="amort-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, annualRate: Number(e.target.value) }))
            }
          />
        </div>

        {/* Term */}
        <div className="amort-slider-group">
          <label className="amort-slider-label" htmlFor="amort-term">
            term
            <span className="amort-slider-value">
              {state.termMonths} mo ({Math.round(state.termMonths / 12)} yr)
            </span>
          </label>
          <input
            id="amort-term"
            type="range"
            min={12}
            max={360}
            step={12}
            value={state.termMonths}
            className="amort-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, termMonths: Number(e.target.value) }))
            }
          />
        </div>

        {/* Extra payment */}
        <div className="amort-slider-group">
          <label className="amort-slider-label" htmlFor="amort-extra">
            extra monthly payment
            <span className="amort-slider-value">{fmtUSD(state.extraPayment)}</span>
          </label>
          <input
            id="amort-extra"
            type="range"
            min={0}
            max={1000}
            step={25}
            value={state.extraPayment}
            className="amort-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, extraPayment: Number(e.target.value) }))
            }
          />
        </div>
      </div>

      {/* ── Monthly payment + summary panel ─── */}
      <div className="amort-summary">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · summary
        </div>
        <div className="amort-summary-grid">
          <div className="amort-summary-item amort-summary-primary">
            <span className="amort-summary-label">monthly payment</span>
            <span className="amort-summary-val gold-val">{fmtUSD(result.monthlyPayment)}</span>
          </div>
          <div className="amort-summary-item">
            <span className="amort-summary-label">total paid</span>
            <span className="amort-summary-val">{fmtUSD(result.totalPaid)}</span>
          </div>
          <div className="amort-summary-item">
            <span className="amort-summary-label">total interest</span>
            <span className="amort-summary-val peach-val">{fmtUSD(result.totalInterest)}</span>
          </div>
        </div>
        {state.extraPayment > 0 && result.extraPayoffMonth !== null && (
          <div className="amort-extra-callout">
            <span className="amort-extra-label">extra payment saves</span>
            <span className="amort-extra-val sage-val">{fmtUSD(result.extraInterestSaved)}</span>
            <span className="amort-extra-label">in interest — payoff in</span>
            <span className="amort-extra-val sage-val">{result.extraPayoffMonth} months</span>
          </div>
        )}
      </div>

      {/* ── Stacked bars (yearly breakdown) ─── */}
      <div className="amort-chart-section">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · interest vs principal per year
        </div>
        <div className="amort-bars-wrap">
          <StackedBars
            bars={result.yearBuckets.map((yb) => ({
              label: yb.label,
              segments: [
                { key: 'interest', value: yb.interest, color: 'var(--peach)' },
                { key: 'principal', value: yb.principal, color: 'var(--sage)' },
              ],
            }))}
            orientation="vertical"
            width={520}
            height={220}
            legend={true}
            onHoverBar={setHoveredYear}
            formatValue={(n) =>
              n >= 1000 ? `$${(n / 1000).toFixed(0)}k` : `$${n.toFixed(0)}`
            }
            ariaLabel="Yearly interest vs principal breakdown"
          />
        </div>
      </div>

      {/* ── Cumulative line chart ─── */}
      <div className="amort-chart-section">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · balance &amp; cumulative paid over time
        </div>
        <LineChart
          series={[
            {
              name: 'Remaining balance',
              points: result.balancePoints,
              color: 'var(--peach)',
              dashed: false,
            },
            {
              name: 'Total paid',
              points: result.paidPoints,
              color: 'var(--sage)',
              dashed: true,
            },
          ]}
          width={520}
          height={220}
          xLabel="Month"
          yLabel="Amount ($)"
          formatX={(n) => String(Math.round(n))}
          formatY={(n) =>
            n >= 1000000
              ? `$${(n / 1000000).toFixed(1)}M`
              : n >= 1000
              ? `$${(n / 1000).toFixed(0)}k`
              : `$${n.toFixed(0)}`
          }
          ariaLabel="Loan balance and total paid over time"
        />
      </div>

      {/* ── Disclaimer ─── */}
      <p className="amort-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
