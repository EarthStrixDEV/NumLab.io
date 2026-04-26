'use client';

import React, { useMemo } from 'react';
import type { RenderContext } from '@numlab/playground';
import type { RiskReturnState, RiskReturnResult, Asset, AssetWithSharpe } from './risk-return.playground';

// ─── Inline scatter canvas (no ScatterCanvas primitive yet) ──────────────────

interface RiskReturnCanvasProps {
  assets: AssetWithSharpe[];
  cmlPoints: { x: number; y: number }[];
  riskFreeRate: number;
}

function RiskReturnCanvas({ assets, cmlPoints, riskFreeRate }: RiskReturnCanvasProps) {
  const W = 480;
  const H = 300;
  const PAD = { top: 20, right: 20, bottom: 48, left: 56 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const { minX, maxX, minY, maxY } = useMemo(() => {
    let minX = 0, maxX = 0, minY = 0, maxY = 0;
    for (const a of assets) {
      if (a.risk > maxX) maxX = a.risk;
      if (a.ret  < minY) minY = a.ret;
      if (a.ret  > maxY) maxY = a.ret;
    }
    maxX = Math.max(maxX * 1.15, 10);
    maxY = Math.max(maxY * 1.15, 5);
    minY = Math.min(minY - 1, riskFreeRate - 1, 0);
    return { minX, maxX, minY, maxY };
  }, [assets, riskFreeRate]);

  const toX = (v: number) => PAD.left + (v - minX) / (maxX - minX || 1) * innerW;
  const toY = (v: number) => PAD.top + (1 - (v - minY) / (maxY - minY || 1)) * innerH;

  // CML path
  const cmlPath = cmlPoints
    .map((p, i) => {
      const cx = Math.max(PAD.left, Math.min(PAD.left + innerW, toX(p.x)));
      const cy = Math.max(PAD.top,  Math.min(PAD.top + innerH,  toY(p.y)));
      return `${i === 0 ? 'M' : 'L'}${cx},${cy}`;
    })
    .join(' ');

  // Y-axis ticks
  const yTicks = [0, 5, 10, 15, 20, 25, 30, 40, 50, 60].filter(
    (v) => v >= minY && v <= maxY
  );
  const xTicks = [0, 10, 20, 30, 40, 50, 60, 70, 80].filter(
    (v) => v >= minX && v <= maxX
  );

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label="Risk and return scatter plot with Capital Market Line"
      style={{ overflow: 'visible' }}
    >
      {/* Grid */}
      {yTicks.map((v, i) => (
        <line key={i} x1={PAD.left} x2={PAD.left + innerW} y1={toY(v)} y2={toY(v)} className="line-chart-grid" />
      ))}

      {/* Axes */}
      <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={PAD.top + innerH} className="line-chart-axis" />
      <line x1={PAD.left} x2={PAD.left + innerW} y1={PAD.top + innerH} y2={PAD.top + innerH} className="line-chart-axis" />

      {/* Tick labels */}
      {xTicks.map((v, i) => (
        <text key={i} x={toX(v)} y={PAD.top + innerH + 16} textAnchor="middle" className="line-chart-tick-label">
          {v}%
        </text>
      ))}
      {yTicks.map((v, i) => (
        <text key={i} x={PAD.left - 8} y={toY(v) + 4} textAnchor="end" className="line-chart-tick-label">
          {v}%
        </text>
      ))}

      {/* Axis labels */}
      <text x={PAD.left + innerW / 2} y={H - 4} textAnchor="middle" className="line-chart-axis-label">
        Risk (std dev %)
      </text>
      <text
        x={14}
        y={PAD.top + innerH / 2}
        textAnchor="middle"
        className="line-chart-axis-label"
        transform={`rotate(-90, 14, ${PAD.top + innerH / 2})`}
      >
        Expected Return (%)
      </text>

      {/* CML */}
      <path d={cmlPath} fill="none" stroke="var(--sky)" strokeWidth={1.5} strokeDasharray="6 3" />
      <text
        x={toX(cmlPoints[1]?.x ?? 0) - 8}
        y={toY(cmlPoints[1]?.y ?? 0) - 6}
        className="rr-cml-label"
      >
        CML
      </text>

      {/* Risk-free point */}
      <circle
        cx={toX(0)}
        cy={toY(riskFreeRate)}
        r={4}
        fill="var(--sky)"
        stroke="var(--surface)"
        strokeWidth={1.5}
      />

      {/* Asset dots */}
      {assets.map((a) => (
        <g key={a.id}>
          <circle
            cx={toX(a.risk)}
            cy={toY(a.ret)}
            r={a.isBestSharpe ? 8 : 6}
            fill={a.isBestSharpe ? 'var(--gold)' : 'var(--text-secondary)'}
            stroke="var(--surface)"
            strokeWidth={2}
            opacity={0.9}
          />
          <text
            x={toX(a.risk) + 10}
            y={toY(a.ret) + 4}
            className="rr-asset-label"
            fill={a.isBestSharpe ? 'var(--gold)' : 'var(--text-secondary)'}
          >
            {a.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ─── View ─────────────────────────────────────────────────────────────────────

export default function RiskReturnView({
  ctx,
}: {
  ctx: RenderContext<RiskReturnState, RiskReturnResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="rr-layout">
      {/* ── Controls ─── */}
      <div className="rr-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · risk-free rate
        </div>

        <div className="rr-slider-group">
          <label className="rr-slider-label" htmlFor="rr-rf">
            risk-free rate (Rf)
            <span className="rr-slider-value">{state.riskFreeRate.toFixed(1)}%</span>
          </label>
          <input
            id="rr-rf"
            type="range"
            min={0}
            max={15}
            step={0.25}
            value={state.riskFreeRate}
            className="rr-slider"
            onChange={(e) => setState((p) => ({ ...p, riskFreeRate: Number(e.target.value) }))}
          />
        </div>

        {/* Asset Sharpe table */}
        <div className="zone-label mt-16">
          <span className="zone-dot gold" />
          input · assets
        </div>
        <div className="rr-asset-table" role="table" aria-label="Asset risk-return data">
          <div className="rr-asset-header" role="row">
            <span role="columnheader">Asset</span>
            <span role="columnheader">Risk</span>
            <span role="columnheader">Return</span>
            <span role="columnheader">Sharpe</span>
          </div>
          {result.assetsWithSharpe.map((a) => (
            <div
              key={a.id}
              className={`rr-asset-row${a.isBestSharpe ? ' rr-asset-row-best' : ''}`}
              role="row"
            >
              <span className="rr-asset-name" role="cell">{a.label}</span>
              <span className="rr-asset-val" role="cell">
                <input
                  type="number"
                  className="rr-inline-input"
                  value={a.risk}
                  min={0}
                  max={120}
                  step={0.5}
                  aria-label={`Risk for ${a.label}`}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) {
                      setState((p) => ({
                        ...p,
                        assets: p.assets.map((ast) =>
                          ast.id === a.id ? { ...ast, risk: Math.max(0, Math.min(120, val)) } : ast
                        ),
                      }));
                    }
                  }}
                />
                %
              </span>
              <span className="rr-asset-val" role="cell">
                <input
                  type="number"
                  className="rr-inline-input"
                  value={a.ret}
                  min={-20}
                  max={60}
                  step={0.25}
                  aria-label={`Return for ${a.label}`}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!isNaN(val)) {
                      setState((p) => ({
                        ...p,
                        assets: p.assets.map((ast) =>
                          ast.id === a.id ? { ...ast, ret: Math.max(-20, Math.min(60, val)) } : ast
                        ),
                      }));
                    }
                  }}
                />
                %
              </span>
              <span
                className={`rr-sharpe-val${a.isBestSharpe ? ' gold-val' : ''}`}
                role="cell"
              >
                {a.sharpe.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Output ─── */}
      <div className="rr-output">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · risk-return plot
        </div>

        <RiskReturnCanvas
          assets={result.assetsWithSharpe}
          cmlPoints={result.cmlPoints}
          riskFreeRate={state.riskFreeRate}
        />

        <div className="rr-legend">
          <span className="rr-legend-item">
            <span
              className="rr-legend-dot"
              style={{ background: 'var(--gold)' }}
              aria-hidden="true"
            />
            best Sharpe ratio
          </span>
          <span className="rr-legend-item">
            <svg width="20" height="10" aria-hidden="true">
              <line x1="0" y1="5" x2="20" y2="5" stroke="var(--sky)" strokeWidth="1.5" strokeDasharray="5 2" />
            </svg>
            Capital Market Line
          </span>
        </div>
      </div>

      <p className="rr-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
