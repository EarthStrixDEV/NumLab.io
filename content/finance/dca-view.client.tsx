'use client';

import React from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';
import type { DcaState, DcaResult, PricePreset } from './dca.playground';

// ─── Constants ────────────────────────────────────────────────────────────────

const PRESETS: { id: PricePreset; label: string }[] = [
  { id: 'volatile',        label: 'Volatile' },
  { id: 'trending',        label: 'Trending Up' },
  { id: 'crash-recovery',  label: 'Crash & Recovery' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtUSD(n: number): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

function fmtPct(n: number): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
}

// ─── View ─────────────────────────────────────────────────────────────────────

export default function DcaView({
  ctx,
}: {
  ctx: RenderContext<DcaState, DcaResult>;
}) {
  const { state, result, setState } = ctx;

  const months = result.prices.map((_, i) => i);

  const dcaValueSeries = months.map((i) => ({ x: i, y: result.dcaValues[i] }));
  const lumpValueSeries = months.map((i) => ({ x: i, y: result.lumpValues[i] }));
  const priceSeries = months.map((i) => ({ x: i, y: result.prices[i] }));
  const avgCostSeries = months.map((i) => ({ x: i, y: result.dcaAvgCost[i] }));
  const investedSeries = months.map((i) => ({ x: i, y: result.totalInvested }));

  return (
    <div className="dca-layout">
      {/* ── Controls ─── */}
      <div className="dca-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · strategy settings
        </div>

        {/* Preset */}
        <div className="dca-field-group">
          <span className="dca-slider-label">price scenario</span>
          <div className="dca-chip-row" role="radiogroup" aria-label="Price scenario">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={state.preset === p.id}
                className={`dca-chip${state.preset === p.id ? ' dca-chip-active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, preset: p.id }))}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Monthly amount */}
        <div className="dca-slider-group">
          <label className="dca-slider-label" htmlFor="dca-amount">
            monthly investment
            <span className="dca-slider-value">{fmtUSD(state.monthlyAmount)}</span>
          </label>
          <input
            id="dca-amount"
            type="range"
            min={50}
            max={5000}
            step={50}
            value={state.monthlyAmount}
            className="dca-slider"
            onChange={(e) => setState((p) => ({ ...p, monthlyAmount: Number(e.target.value) }))}
          />
        </div>

        {/* Stats */}
        <div className="dca-stat-grid">
          <div className="dca-stat-item">
            <span className="dca-stat-label">total invested</span>
            <span className="dca-stat-val">{fmtUSD(result.totalInvested)}</span>
          </div>
          <div className="dca-stat-item dca-stat-gold">
            <span className="dca-stat-label">DCA final value</span>
            <span className="dca-stat-val gold-val">{fmtUSD(result.finalDca)}</span>
            <span className="dca-stat-sub">{fmtPct(result.returnDca)}</span>
          </div>
          <div className="dca-stat-item">
            <span className="dca-stat-label">lump sum final</span>
            <span className="dca-stat-val sage-val">{fmtUSD(result.finalLump)}</span>
            <span className="dca-stat-sub">{fmtPct(result.returnLump)}</span>
          </div>
        </div>
      </div>

      {/* ── Output ─── */}
      <div className="dca-output">
        {/* Portfolio value chart */}
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · portfolio value over time
        </div>
        <LineChart
          series={[
            { name: 'DCA',          points: dcaValueSeries,   color: 'var(--gold)',         dashed: false },
            { name: 'Lump Sum',     points: lumpValueSeries,  color: 'var(--sage)',         dashed: false },
            { name: 'Total Invested', points: investedSeries, color: 'var(--text-tertiary)', dashed: true },
          ]}
          width={480}
          height={240}
          xLabel="Month"
          yLabel="Value ($)"
          formatX={(n) => `${Math.round(n)}`}
          formatY={(n) =>
            n >= 1000 ? `$${(n / 1000).toFixed(0)}k` : `$${n.toFixed(0)}`
          }
          ariaLabel="Portfolio value comparison: DCA vs lump sum over 36 months"
        />

        {/* Asset price + avg cost chart */}
        <div className="zone-label mt-16">
          <span className="zone-dot gold" />
          output · asset price vs DCA avg cost
        </div>
        <LineChart
          series={[
            { name: 'Asset Price', points: priceSeries,   color: 'var(--sky)',  dashed: false },
            { name: 'DCA Avg Cost', points: avgCostSeries, color: 'var(--gold)', dashed: true },
          ]}
          width={480}
          height={200}
          xLabel="Month"
          yLabel="Price ($)"
          formatX={(n) => `${Math.round(n)}`}
          formatY={(n) => `$${n.toFixed(0)}`}
          ariaLabel="Asset price compared to DCA average cost basis"
        />
      </div>

      <p className="dca-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
