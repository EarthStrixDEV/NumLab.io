'use client';

import React, { useState } from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';
import type { NpvIrrState, NpvIrrResult } from './npv-irr.playground';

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
  return n.toFixed(2) + '%';
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

// ─── View ─────────────────────────────────────────────────────────────────────

export default function NpvIrrView({
  ctx,
}: {
  ctx: RenderContext<NpvIrrState, NpvIrrResult>;
}) {
  const { state, result, setState } = ctx;
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editRaw, setEditRaw] = useState('');

  // ── Cash flow editing ──
  function startEdit(i: number) {
    setEditIndex(i);
    setEditRaw(String(state.cashFlows[i]));
  }

  function commitEdit(i: number) {
    const parsed = parseFloat(editRaw);
    if (!isNaN(parsed)) {
      setState((prev) => {
        const next = [...prev.cashFlows];
        next[i] = clamp(parsed, -999999, 999999);
        return { ...prev, cashFlows: next };
      });
    }
    setEditIndex(null);
  }

  function handleKeyDown(e: React.KeyboardEvent, i: number) {
    if (e.key === 'Enter') commitEdit(i);
    if (e.key === 'Escape') setEditIndex(null);
  }

  function addPeriod() {
    if (state.cashFlows.length >= 8) return;
    setState((prev) => ({ ...prev, cashFlows: [...prev.cashFlows, 1000] }));
  }

  function removePeriod() {
    if (state.cashFlows.length <= 2) return;
    setState((prev) => ({ ...prev, cashFlows: prev.cashFlows.slice(0, -1) }));
  }

  const npvPositive = result.npv >= 0;

  return (
    <div className="npvirr-layout">
      {/* ── Input Zone ─── */}
      <div className="npvirr-input-zone">
        {/* Cash flow timeline */}
        <div className="npvirr-controls">
          <div className="zone-label">
            <span className="zone-dot gold" />
            input · cash flows
          </div>

          <div className="npvirr-timeline">
            {state.cashFlows.map((cf, i) => (
              <div key={i} className="npvirr-period">
                <span className="npvirr-period-label">t={i}</span>
                {editIndex === i ? (
                  <input
                    className="npvirr-cf-input"
                    type="number"
                    value={editRaw}
                    autoFocus
                    onChange={(e) => setEditRaw(e.target.value)}
                    onBlur={() => commitEdit(i)}
                    onKeyDown={(e) => handleKeyDown(e, i)}
                    aria-label={`Cash flow at period ${i}`}
                  />
                ) : (
                  <button
                    type="button"
                    className={`npvirr-cf-pill${cf < 0 ? ' npvirr-cf-outflow' : ' npvirr-cf-inflow'}`}
                    onClick={() => startEdit(i)}
                    aria-label={`Edit cash flow at period ${i}: ${fmtUSD(cf)}`}
                  >
                    {fmtUSD(cf)}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="npvirr-period-actions">
            <button
              type="button"
              className="npvirr-period-btn"
              onClick={addPeriod}
              disabled={state.cashFlows.length >= 8}
              aria-label="Add period"
            >
              + period
            </button>
            <button
              type="button"
              className="npvirr-period-btn"
              onClick={removePeriod}
              disabled={state.cashFlows.length <= 2}
              aria-label="Remove last period"
            >
              − period
            </button>
          </div>
        </div>

        {/* Discount rate slider */}
        <div className="npvirr-slider-group">
          <label className="npvirr-slider-label" htmlFor="npvirr-rate">
            discount rate
            <span className="npvirr-slider-value">{state.discountRate.toFixed(1)}%</span>
          </label>
          <input
            id="npvirr-rate"
            type="range"
            min={0}
            max={50}
            step={0.5}
            value={state.discountRate}
            className="npvirr-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, discountRate: Number(e.target.value) }))
            }
          />
        </div>
      </div>

      {/* ── Output Zone ─── */}
      <div className="npvirr-output-zone">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · present values
        </div>

        {/* PV breakdown table */}
        <div className="npvirr-pv-table" role="table" aria-label="Present value breakdown">
          <div className="npvirr-pv-header" role="row">
            <span role="columnheader">Period</span>
            <span role="columnheader">Cash Flow</span>
            <span role="columnheader">PV Factor</span>
            <span role="columnheader">PV</span>
          </div>
          {state.cashFlows.map((cf, i) => (
            <div
              key={i}
              className="npvirr-pv-row"
              role="row"
              data-outflow={cf < 0 ? 'true' : undefined}
            >
              <span className="npvirr-pv-period" role="cell">t={i}</span>
              <span className="npvirr-pv-cf" role="cell">
                <span className={cf < 0 ? 'peach-val' : 'sage-val'}>{fmtUSD(cf)}</span>
              </span>
              <span className="npvirr-pv-factor" role="cell">
                {result.pvFactors[i].toFixed(4)}
              </span>
              <span className="npvirr-pv-result" role="cell">
                <span className={result.pvCashFlows[i] < 0 ? 'peach-val' : 'sage-val'}>
                  {fmtUSD(result.pvCashFlows[i])}
                </span>
              </span>
            </div>
          ))}
          <div className="npvirr-pv-total" role="row">
            <span role="cell">NPV</span>
            <span role="cell" />
            <span role="cell" />
            <span
              className={`npvirr-npv-total-val ${npvPositive ? 'sage-val' : 'peach-val'}`}
              role="cell"
            >
              {fmtUSD(result.npv)}
            </span>
          </div>
        </div>

        {/* NPV / IRR result cards */}
        <div className="npvirr-result-grid">
          <div className={`npvirr-result-card${npvPositive ? ' npvirr-card-positive' : ' npvirr-card-negative'}`}>
            <span className="npvirr-result-label">Net Present Value</span>
            <span className={`npvirr-result-val ${npvPositive ? 'sage-val' : 'peach-val'}`}>
              {fmtUSD(result.npv)}
            </span>
            <span className="npvirr-result-sub">
              {npvPositive ? 'positive — creates value' : 'negative — destroys value'}
            </span>
          </div>

          <div className="npvirr-result-card npvirr-card-gold">
            <span className="npvirr-result-label">Internal Rate of Return</span>
            <span className="npvirr-result-val gold-val">
              {result.irr !== null ? fmtPct(result.irr) : 'no real IRR'}
            </span>
            {result.irr !== null && (
              <span className="npvirr-result-sub">
                {result.irr > state.discountRate
                  ? 'exceeds discount rate — accept'
                  : 'below discount rate — reject'}
              </span>
            )}
          </div>
        </div>

        {/* NPV vs Discount Rate curve */}
        <div className="npvirr-chart-section">
          <div className="zone-label">
            <span className="zone-dot gold" />
            output · NPV vs discount rate
          </div>
          <LineChart
            series={[
              {
                name: 'NPV',
                points: result.npvCurve,
                color: 'var(--gold)',
                dashed: false,
              },
              // Zero line
              {
                name: 'NPV = 0',
                points: [
                  { x: 0, y: 0 },
                  { x: 50, y: 0 },
                ],
                color: 'var(--border-strong)',
                dashed: true,
              },
            ]}
            width={480}
            height={220}
            xLabel="Discount Rate (%)"
            yLabel="NPV ($)"
            formatX={(n) => `${n}%`}
            formatY={(n) =>
              Math.abs(n) >= 1000
                ? `$${(n / 1000).toFixed(0)}k`
                : `$${n.toFixed(0)}`
            }
            highlightX={result.irr !== null ? result.irr : undefined}
            ariaLabel="NPV versus discount rate curve"
          />
        </div>
      </div>

      <p className="npvirr-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
