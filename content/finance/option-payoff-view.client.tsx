'use client';

import React from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';
import type { OptionPayoffState, OptionPayoffResult, OptionStrategy } from './option-payoff.playground';

// ─── Constants ────────────────────────────────────────────────────────────────

const STRATEGIES: { id: OptionStrategy; label: string }[] = [
  { id: 'long-call',      label: 'Long Call' },
  { id: 'long-put',       label: 'Long Put' },
  { id: 'short-call',     label: 'Short Call' },
  { id: 'short-put',      label: 'Short Put' },
  { id: 'covered-call',   label: 'Covered Call' },
  { id: 'protective-put', label: 'Protective Put' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtUSD(n: number): string {
  if (n >= 999990) return 'unlimited';
  if (n <= -999990) return 'unlimited loss';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);
}

// ─── View ─────────────────────────────────────────────────────────────────────

export default function OptionPayoffView({
  ctx,
}: {
  ctx: RenderContext<OptionPayoffState, OptionPayoffResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="option-layout">
      {/* ── Controls ─── */}
      <div className="option-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · strategy
        </div>

        {/* Strategy selector */}
        <div className="option-strategy-grid" role="radiogroup" aria-label="Option strategy">
          {STRATEGIES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={state.strategy === s.id}
              className={`option-strategy-chip${state.strategy === s.id ? ' option-strategy-active' : ''}`}
              onClick={() => setState((p) => ({ ...p, strategy: s.id }))}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Strike */}
        <div className="option-slider-group">
          <label className="option-slider-label" htmlFor="opt-strike">
            strike price (K)
            <span className="option-slider-value">${state.strike.toFixed(0)}</span>
          </label>
          <input
            id="opt-strike"
            type="range"
            min={10}
            max={500}
            step={1}
            value={state.strike}
            className="option-slider"
            onChange={(e) => setState((p) => ({ ...p, strike: Number(e.target.value) }))}
          />
        </div>

        {/* Premium */}
        <div className="option-slider-group">
          <label className="option-slider-label" htmlFor="opt-premium">
            premium paid
            <span className="option-slider-value">${state.premium.toFixed(2)}</span>
          </label>
          <input
            id="opt-premium"
            type="range"
            min={0.5}
            max={50}
            step={0.5}
            value={state.premium}
            className="option-slider"
            onChange={(e) => setState((p) => ({ ...p, premium: Number(e.target.value) }))}
          />
        </div>

        {/* Spot / reference price */}
        <div className="option-slider-group">
          <label className="option-slider-label" htmlFor="opt-spot">
            current spot price
            <span className="option-slider-value">${state.spotPrice.toFixed(0)}</span>
          </label>
          <input
            id="opt-spot"
            type="range"
            min={10}
            max={500}
            step={1}
            value={state.spotPrice}
            className="option-slider"
            onChange={(e) => setState((p) => ({ ...p, spotPrice: Number(e.target.value) }))}
          />
        </div>
      </div>

      {/* ── Output ─── */}
      <div className="option-output">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · P&amp;L at expiry
        </div>

        {/* Payoff diagram */}
        <LineChart
          series={[
            {
              name: 'P&L at expiry',
              points: result.payoffCurve,
              color: 'var(--gold)',
              dashed: false,
            },
            {
              name: 'Break-even',
              points: [
                { x: result.payoffCurve[0]?.x ?? 0, y: 0 },
                { x: result.payoffCurve[result.payoffCurve.length - 1]?.x ?? 200, y: 0 },
              ],
              color: 'var(--border-strong)',
              dashed: true,
            },
          ]}
          width={480}
          height={260}
          xLabel="Spot Price at Expiry ($)"
          yLabel="P&L ($)"
          formatX={(n) => `$${n.toFixed(0)}`}
          formatY={(n) => (n >= 0 ? `$${n.toFixed(0)}` : `-$${Math.abs(n).toFixed(0)}`)}
          highlightX={state.spotPrice}
          ariaLabel="Option P&L payoff diagram at expiry"
        />

        {/* Stats */}
        <div className="option-stats-grid">
          <div className="option-stat-card">
            <span className="option-stat-label">current P&amp;L</span>
            <span className={`option-stat-val ${result.currentPnL >= 0 ? 'sage-val' : 'peach-val'}`}>
              {fmtUSD(result.currentPnL)}
            </span>
          </div>
          <div className="option-stat-card">
            <span className="option-stat-label">break-even</span>
            <span className="option-stat-val gold-val">
              {result.breakEvenPrice !== null ? `$${result.breakEvenPrice.toFixed(2)}` : 'n/a'}
            </span>
          </div>
          <div className="option-stat-card">
            <span className="option-stat-label">max profit</span>
            <span className="option-stat-val sage-val">
              {fmtUSD(result.maxProfit)}
            </span>
          </div>
          <div className="option-stat-card">
            <span className="option-stat-label">max loss</span>
            <span className="option-stat-val peach-val">
              {fmtUSD(result.maxLoss)}
            </span>
          </div>
        </div>
      </div>

      <p className="option-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
