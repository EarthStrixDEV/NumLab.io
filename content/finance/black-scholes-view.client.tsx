'use client';

import React from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';
import type { BlackScholesState, BlackScholesResult, GreekSet } from './black-scholes.playground';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtPrice(n: number): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  return `$${n.toFixed(4)}`;
}

function fmtGreek(n: number, decimals = 4): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  return n.toFixed(decimals);
}

// ─── Greek row ────────────────────────────────────────────────────────────────

function GreekRow({ label, symbol, call, put, unit }: {
  label: string;
  symbol: string;
  call: number;
  put: number;
  unit?: string;
}) {
  return (
    <div className="bs-greek-row" role="row">
      <span className="bs-greek-symbol" role="cell">{symbol}</span>
      <span className="bs-greek-label" role="cell">{label}{unit ? ` (${unit})` : ''}</span>
      <span className="bs-greek-val sky-val" role="cell">{fmtGreek(call)}</span>
      <span className="bs-greek-val peach-val" role="cell">{fmtGreek(put)}</span>
    </div>
  );
}

// ─── View ─────────────────────────────────────────────────────────────────────

export default function BlackScholesView({
  ctx,
}: {
  ctx: RenderContext<BlackScholesState, BlackScholesResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="bs-layout">
      {/* ── Controls ─── */}
      <div className="bs-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · Black-Scholes parameters
        </div>

        {/* Spot */}
        <div className="bs-slider-group">
          <label className="bs-slider-label" htmlFor="bs-spot">
            spot price (S)
            <span className="bs-slider-value">${state.spotPrice.toFixed(0)}</span>
          </label>
          <input id="bs-spot" type="range" min={10} max={500} step={1}
            value={state.spotPrice} className="bs-slider"
            onChange={(e) => setState((p) => ({ ...p, spotPrice: Number(e.target.value) }))}
          />
        </div>

        {/* Strike */}
        <div className="bs-slider-group">
          <label className="bs-slider-label" htmlFor="bs-strike">
            strike price (K)
            <span className="bs-slider-value">${state.strikePrice.toFixed(0)}</span>
          </label>
          <input id="bs-strike" type="range" min={10} max={500} step={1}
            value={state.strikePrice} className="bs-slider"
            onChange={(e) => setState((p) => ({ ...p, strikePrice: Number(e.target.value) }))}
          />
        </div>

        {/* Volatility */}
        <div className="bs-slider-group">
          <label className="bs-slider-label" htmlFor="bs-vol">
            volatility (sigma)
            <span className="bs-slider-value">{state.volatility.toFixed(0)}%</span>
          </label>
          <input id="bs-vol" type="range" min={1} max={100} step={1}
            value={state.volatility} className="bs-slider"
            onChange={(e) => setState((p) => ({ ...p, volatility: Number(e.target.value) }))}
          />
        </div>

        {/* Time to expiry */}
        <div className="bs-slider-group">
          <label className="bs-slider-label" htmlFor="bs-time">
            time to expiry (T)
            <span className="bs-slider-value">{state.timeToExpiry.toFixed(2)} yr</span>
          </label>
          <input id="bs-time" type="range" min={0.01} max={3} step={0.01}
            value={state.timeToExpiry} className="bs-slider"
            onChange={(e) => setState((p) => ({ ...p, timeToExpiry: Number(e.target.value) }))}
          />
        </div>

        {/* Risk-free rate */}
        <div className="bs-slider-group">
          <label className="bs-slider-label" htmlFor="bs-rfr">
            risk-free rate (r)
            <span className="bs-slider-value">{state.riskFreeRate.toFixed(1)}%</span>
          </label>
          <input id="bs-rfr" type="range" min={0} max={20} step={0.25}
            value={state.riskFreeRate} className="bs-slider"
            onChange={(e) => setState((p) => ({ ...p, riskFreeRate: Number(e.target.value) }))}
          />
        </div>
      </div>

      {/* ── Output ─── */}
      <div className="bs-output">
        {/* Price cards */}
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · option prices
        </div>

        <div className="bs-price-grid">
          <div className="bs-price-card bs-price-call">
            <span className="bs-price-label">call price (C)</span>
            <span className="bs-price-val sky-val">{fmtPrice(result.callPrice)}</span>
          </div>
          <div className="bs-price-card bs-price-put">
            <span className="bs-price-label">put price (P)</span>
            <span className="bs-price-val peach-val">{fmtPrice(result.putPrice)}</span>
          </div>
          <div className="bs-price-card">
            <span className="bs-price-label">d1</span>
            <span className="bs-price-val">{fmtGreek(result.d1)}</span>
          </div>
          <div className="bs-price-card">
            <span className="bs-price-label">d2</span>
            <span className="bs-price-val">{fmtGreek(result.d2)}</span>
          </div>
        </div>

        {/* Greeks table */}
        <div className="zone-label mt-16">
          <span className="zone-dot gold" />
          output · Greeks
        </div>

        <div className="bs-greeks-table" role="table" aria-label="Option Greeks">
          <div className="bs-greek-header" role="row">
            <span role="columnheader">Greek</span>
            <span role="columnheader"></span>
            <span role="columnheader" className="sky-val">Call</span>
            <span role="columnheader" className="peach-val">Put</span>
          </div>
          <GreekRow label="Delta" symbol="Delta" call={result.callGreeks.delta} put={result.putGreeks.delta} />
          <GreekRow label="Gamma" symbol="Gamma" call={result.callGreeks.gamma} put={result.putGreeks.gamma} />
          <GreekRow label="Theta" symbol="Theta" call={result.callGreeks.theta} put={result.putGreeks.theta} unit="per day" />
          <GreekRow label="Vega" symbol="Vega" call={result.callGreeks.vega} put={result.putGreeks.vega} unit="per 1% vol" />
          <GreekRow label="Rho" symbol="Rho" call={result.callGreeks.rho} put={result.putGreeks.rho} unit="per 1% rate" />
        </div>

        {/* Price curve chart */}
        <div className="zone-label mt-16">
          <span className="zone-dot gold" />
          output · price vs spot
        </div>
        <LineChart
          series={[
            { name: 'Call', points: result.priceCurve, color: 'var(--sky)',   dashed: false },
            { name: 'Put',  points: result.putCurve,   color: 'var(--peach)', dashed: false },
          ]}
          width={480}
          height={220}
          xLabel="Spot Price ($)"
          yLabel="Option Price ($)"
          formatX={(n) => `$${n.toFixed(0)}`}
          formatY={(n) => `$${n.toFixed(2)}`}
          highlightX={state.spotPrice}
          ariaLabel="Option price versus spot price for call and put"
        />
      </div>

      <p className="bs-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
