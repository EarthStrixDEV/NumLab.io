'use client';

import React, { useMemo } from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';
import type { BondDurationState, BondDurationResult } from './bond-duration.playground';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtUSD(n: number): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);
}

// ─── Cash Flow Timeline SVG ───────────────────────────────────────────────────

interface TimelineProps {
  bars: BondDurationResult['cashFlowBars'];
  durationCenter: number;
}

function CashFlowTimeline({ bars, durationCenter }: TimelineProps) {
  const W = 480;
  const H = 180;
  const PAD = { top: 16, right: 20, bottom: 40, left: 56 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const n = bars.length;
  const barW = Math.max(6, innerW / n * 0.7);
  const maxPV = Math.max(...bars.map((b) => b.pv), 1);

  const barX = (i: number) => PAD.left + ((i + 0.5) / n) * innerW;
  const barH = (pv: number) => Math.max(2, (pv / maxPV) * innerH * 0.85);
  const durationX = PAD.left + ((durationCenter - 0.5) / n) * innerW;

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label="Bond cash flow timeline with duration center of mass"
      style={{ overflow: 'visible' }}
    >
      {/* Baseline */}
      <line x1={PAD.left} x2={PAD.left + innerW} y1={PAD.top + innerH} y2={PAD.top + innerH} className="line-chart-axis" />

      {/* Cash flow bars */}
      {bars.map((bar, i) => {
        const x = barX(i);
        const h = barH(bar.pv);
        const fill = bar.isFinal ? 'var(--gold)' : 'var(--sage)';
        return (
          <g key={bar.period}>
            <rect
              x={x - barW / 2}
              y={PAD.top + innerH - h}
              width={barW}
              height={h}
              fill={fill}
              opacity={0.85}
              rx={2}
              role="graphics-symbol"
              aria-label={`Period ${bar.period}: PV $${bar.pv.toFixed(2)}`}
            />
            <text
              x={x}
              y={PAD.top + innerH + 16}
              textAnchor="middle"
              className="line-chart-tick-label"
            >
              {bar.period}
            </text>
          </g>
        );
      })}

      {/* Duration center-of-mass line */}
      <line
        x1={durationX}
        x2={durationX}
        y1={PAD.top}
        y2={PAD.top + innerH}
        stroke="var(--peach)"
        strokeWidth={2}
        strokeDasharray="6 3"
      />
      <text
        x={durationX + 6}
        y={PAD.top + 14}
        className="bond-duration-label"
        fill="var(--peach)"
      >
        duration
      </text>

      {/* Axis label */}
      <text
        x={PAD.left + innerW / 2}
        y={H - 2}
        textAnchor="middle"
        className="line-chart-axis-label"
      >
        Year
      </text>

      {/* Legend */}
      <g transform={`translate(${PAD.left}, ${PAD.top - 4})`}>
        <rect x={0} y={0} width={10} height={10} rx={2} fill="var(--sage)" />
        <text x={14} y={9} className="stacked-bars-legend-text">coupon PV</text>
        <rect x={90} y={0} width={10} height={10} rx={2} fill="var(--gold)" />
        <text x={104} y={9} className="stacked-bars-legend-text">final (coupon + face)</text>
      </g>
    </svg>
  );
}

// ─── View ─────────────────────────────────────────────────────────────────────

export default function BondDurationView({
  ctx,
}: {
  ctx: RenderContext<BondDurationState, BondDurationResult>;
}) {
  const { state, result, setState } = ctx;

  const atPar = Math.abs(result.bondPrice - state.faceValue) < 0.01;

  return (
    <div className="bond-layout">
      {/* ── Controls ─── */}
      <div className="bond-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · bond parameters
        </div>

        {/* Face value */}
        <div className="bond-slider-group">
          <label className="bond-slider-label" htmlFor="bond-face">
            face value
            <span className="bond-slider-value">{fmtUSD(state.faceValue)}</span>
          </label>
          <input
            id="bond-face"
            type="range"
            min={100}
            max={10000}
            step={100}
            value={state.faceValue}
            className="bond-slider"
            onChange={(e) => setState((p) => ({ ...p, faceValue: Number(e.target.value) }))}
          />
        </div>

        {/* Coupon rate */}
        <div className="bond-slider-group">
          <label className="bond-slider-label" htmlFor="bond-coupon">
            coupon rate
            <span className="bond-slider-value">{state.couponRate.toFixed(1)}%</span>
          </label>
          <input
            id="bond-coupon"
            type="range"
            min={0}
            max={20}
            step={0.25}
            value={state.couponRate}
            className="bond-slider"
            onChange={(e) => setState((p) => ({ ...p, couponRate: Number(e.target.value) }))}
          />
        </div>

        {/* Maturity */}
        <div className="bond-slider-group">
          <label className="bond-slider-label" htmlFor="bond-maturity">
            maturity
            <span className="bond-slider-value">{state.maturityYears} yr</span>
          </label>
          <input
            id="bond-maturity"
            type="range"
            min={1}
            max={30}
            step={1}
            value={state.maturityYears}
            className="bond-slider"
            onChange={(e) => setState((p) => ({ ...p, maturityYears: Number(e.target.value) }))}
          />
        </div>

        {/* Market yield */}
        <div className="bond-slider-group">
          <label className="bond-slider-label" htmlFor="bond-yield">
            market yield (YTM)
            <span className="bond-slider-value">{state.marketYield.toFixed(2)}%</span>
          </label>
          <input
            id="bond-yield"
            type="range"
            min={0.1}
            max={20}
            step={0.1}
            value={state.marketYield}
            className="bond-slider"
            onChange={(e) => setState((p) => ({ ...p, marketYield: Number(e.target.value) }))}
          />
        </div>

        {/* Result cards */}
        <div className="bond-result-grid">
          <div className={`bond-result-card bond-result-primary${atPar ? ' bond-result-at-par' : ''}`}>
            <span className="bond-result-label">bond price</span>
            <span className={`bond-result-val ${
              result.bondPrice > state.faceValue ? 'sky-val' :
              result.bondPrice < state.faceValue ? 'peach-val' : 'sage-val'
            }`}>
              {fmtUSD(result.bondPrice)}
            </span>
            <span className="bond-result-sub">
              {result.bondPrice > state.faceValue
                ? 'premium (yield < coupon)'
                : result.bondPrice < state.faceValue
                ? 'discount (yield > coupon)'
                : 'at par'}
            </span>
          </div>

          <div className="bond-result-card">
            <span className="bond-result-label">Macaulay duration</span>
            <span className="bond-result-val gold-val">
              {result.macaulayDuration.toFixed(4)} yr
            </span>
          </div>

          <div className="bond-result-card">
            <span className="bond-result-label">modified duration</span>
            <span className="bond-result-val">
              {result.modifiedDuration.toFixed(4)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Output ─── */}
      <div className="bond-output">
        {/* Cash flow timeline */}
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · PV of cash flows (center of mass = duration)
        </div>
        <CashFlowTimeline
          bars={result.cashFlowBars}
          durationCenter={result.durationCenter}
        />

        {/* Price vs yield curve */}
        <div className="zone-label mt-16">
          <span className="zone-dot gold" />
          output · price vs yield (convexity curve)
        </div>
        <LineChart
          series={[
            {
              name: 'Bond Price',
              points: result.priceCurve,
              color: 'var(--gold)',
              dashed: false,
            },
          ]}
          width={480}
          height={200}
          xLabel="Yield (%)"
          yLabel="Price ($)"
          formatX={(n) => `${n.toFixed(0)}%`}
          formatY={(n) =>
            n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toFixed(0)}`
          }
          highlightX={state.marketYield}
          ariaLabel="Bond price versus yield to maturity"
        />
      </div>

      <p className="bond-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
