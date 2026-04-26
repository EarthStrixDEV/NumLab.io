'use client';

import React, { useMemo } from 'react';
import type { RenderContext } from '@numlab/playground';
import type { EfficientFrontierState, EfficientFrontierResult, FrontierPoint } from './efficient-frontier.playground';

// ─── Inline scatter/frontier canvas (ScatterCanvas not yet available) ─────────

interface FrontierCanvasProps {
  points: FrontierPoint[];
  current: FrontierPoint;
  minVar: FrontierPoint;
}

function FrontierCanvas({ points, current, minVar }: FrontierCanvasProps) {
  const W = 480;
  const H = 280;
  const PAD = { top: 20, right: 20, bottom: 48, left: 56 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const { minRisk, maxRisk, minRet, maxRet } = useMemo(() => {
    let minRisk = Infinity, maxRisk = -Infinity;
    let minRet = Infinity, maxRet = -Infinity;
    for (const p of points) {
      if (p.risk < minRisk) minRisk = p.risk;
      if (p.risk > maxRisk) maxRisk = p.risk;
      if (p.ret < minRet) minRet = p.ret;
      if (p.ret > maxRet) maxRet = p.ret;
    }
    const rPad = (maxRisk - minRisk) * 0.1;
    const retPad = (maxRet - minRet) * 0.1;
    return {
      minRisk: Math.max(0, minRisk - rPad),
      maxRisk: maxRisk + rPad,
      minRet: minRet - retPad,
      maxRet: maxRet + retPad,
    };
  }, [points]);

  const toX = (r: number) =>
    PAD.left + ((r - minRisk) / (maxRisk - minRisk || 1)) * innerW;
  const toY = (r: number) =>
    PAD.top + (1 - (r - minRet) / (maxRet - minRet || 1)) * innerH;

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(p.risk).toFixed(1)},${toY(p.ret).toFixed(1)}`)
    .join(' ');

  // Grid
  const xTicks = [0, 5, 10, 15, 20, 25, 30, 35, 40].filter(
    (v) => v >= minRisk && v <= maxRisk
  );
  const retTickCount = 5;
  const retStep = (maxRet - minRet) / (retTickCount - 1);
  const retTicks = Array.from({ length: retTickCount }, (_, i) => minRet + i * retStep);

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label="Efficient frontier risk-return plot"
      style={{ overflow: 'visible' }}
    >
      {/* Grid */}
      {retTicks.map((r, i) => (
        <line
          key={i}
          x1={PAD.left}
          x2={PAD.left + innerW}
          y1={toY(r)}
          y2={toY(r)}
          className="line-chart-grid"
        />
      ))}

      {/* Axes */}
      <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={PAD.top + innerH} className="line-chart-axis" />
      <line x1={PAD.left} x2={PAD.left + innerW} y1={PAD.top + innerH} y2={PAD.top + innerH} className="line-chart-axis" />

      {/* X ticks */}
      {xTicks.map((v, i) => (
        <text key={i} x={toX(v)} y={PAD.top + innerH + 16} textAnchor="middle" className="line-chart-tick-label">
          {v}%
        </text>
      ))}

      {/* Y ticks */}
      {retTicks.map((v, i) => (
        <text key={i} x={PAD.left - 8} y={toY(v) + 4} textAnchor="end" className="line-chart-tick-label">
          {v.toFixed(1)}%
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

      {/* Frontier curve */}
      <path d={pathD} fill="none" stroke="var(--gold)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

      {/* Min variance marker */}
      <circle
        cx={toX(minVar.risk)}
        cy={toY(minVar.ret)}
        r={6}
        fill="var(--sage)"
        stroke="var(--surface)"
        strokeWidth={2}
      />
      <text
        x={toX(minVar.risk) + 10}
        y={toY(minVar.ret) - 4}
        className="frontier-marker-label"
        fill="var(--sage)"
      >
        min variance
      </text>

      {/* Current portfolio marker */}
      <circle
        cx={toX(current.risk)}
        cy={toY(current.ret)}
        r={7}
        fill="var(--gold)"
        stroke="var(--surface)"
        strokeWidth={2}
      />
    </svg>
  );
}

// ─── Main view ────────────────────────────────────────────────────────────────

export default function EfficientFrontierView({
  ctx,
}: {
  ctx: RenderContext<EfficientFrontierState, EfficientFrontierResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="frontier-layout">
      {/* ── Controls ─── */}
      <div className="frontier-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · asset parameters
        </div>

        {/* Asset A */}
        <div className="frontier-asset-group">
          <span className="frontier-asset-label sky-val">Asset A</span>

          <div className="frontier-slider-group">
            <label className="frontier-slider-label" htmlFor="ef-retA">
              expected return
              <span className="frontier-slider-value">{state.returnA.toFixed(1)}%</span>
            </label>
            <input
              id="ef-retA"
              type="range"
              min={0}
              max={30}
              step={0.5}
              value={state.returnA}
              className="frontier-slider"
              onChange={(e) => setState((p) => ({ ...p, returnA: Number(e.target.value) }))}
            />
          </div>

          <div className="frontier-slider-group">
            <label className="frontier-slider-label" htmlFor="ef-sigA">
              std deviation
              <span className="frontier-slider-value">{state.stdDevA.toFixed(1)}%</span>
            </label>
            <input
              id="ef-sigA"
              type="range"
              min={1}
              max={60}
              step={0.5}
              value={state.stdDevA}
              className="frontier-slider"
              onChange={(e) => setState((p) => ({ ...p, stdDevA: Number(e.target.value) }))}
            />
          </div>
        </div>

        {/* Asset B */}
        <div className="frontier-asset-group">
          <span className="frontier-asset-label peach-val">Asset B</span>

          <div className="frontier-slider-group">
            <label className="frontier-slider-label" htmlFor="ef-retB">
              expected return
              <span className="frontier-slider-value">{state.returnB.toFixed(1)}%</span>
            </label>
            <input
              id="ef-retB"
              type="range"
              min={0}
              max={30}
              step={0.5}
              value={state.returnB}
              className="frontier-slider"
              onChange={(e) => setState((p) => ({ ...p, returnB: Number(e.target.value) }))}
            />
          </div>

          <div className="frontier-slider-group">
            <label className="frontier-slider-label" htmlFor="ef-sigB">
              std deviation
              <span className="frontier-slider-value">{state.stdDevB.toFixed(1)}%</span>
            </label>
            <input
              id="ef-sigB"
              type="range"
              min={1}
              max={60}
              step={0.5}
              value={state.stdDevB}
              className="frontier-slider"
              onChange={(e) => setState((p) => ({ ...p, stdDevB: Number(e.target.value) }))}
            />
          </div>
        </div>

        {/* Correlation */}
        <div className="frontier-slider-group">
          <label className="frontier-slider-label" htmlFor="ef-corr">
            correlation (A, B)
            <span className="frontier-slider-value">{state.correlation.toFixed(2)}</span>
          </label>
          <input
            id="ef-corr"
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={state.correlation}
            className="frontier-slider"
            onChange={(e) => setState((p) => ({ ...p, correlation: Number(e.target.value) }))}
          />
        </div>

        {/* Allocation */}
        <div className="frontier-slider-group">
          <label className="frontier-slider-label" htmlFor="ef-weight">
            allocation (A / B)
            <span className="frontier-slider-value">
              {state.weightA}% / {100 - state.weightA}%
            </span>
          </label>
          <input
            id="ef-weight"
            type="range"
            min={0}
            max={100}
            step={1}
            value={state.weightA}
            className="frontier-slider"
            onChange={(e) => setState((p) => ({ ...p, weightA: Number(e.target.value) }))}
          />
        </div>
      </div>

      {/* ── Output ─── */}
      <div className="frontier-output">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · risk-return frontier
        </div>

        <FrontierCanvas
          points={result.frontierPoints}
          current={result.currentPoint}
          minVar={result.minVariancePoint}
        />

        {/* Stats */}
        <div className="frontier-stats-grid">
          <div className="frontier-stat-card frontier-stat-gold">
            <span className="frontier-stat-label">portfolio return</span>
            <span className="frontier-stat-val gold-val">
              {result.currentPoint.ret.toFixed(2)}%
            </span>
          </div>
          <div className="frontier-stat-card">
            <span className="frontier-stat-label">portfolio risk</span>
            <span className="frontier-stat-val">
              {result.currentPoint.risk.toFixed(2)}%
            </span>
          </div>
          <div className="frontier-stat-card">
            <span className="frontier-stat-label">min variance weight A</span>
            <span className="frontier-stat-val sage-val">
              {result.minVarianceWeight.toFixed(1)}%
            </span>
          </div>
          <div className="frontier-stat-card">
            <span className="frontier-stat-label">diversification benefit</span>
            <span className="frontier-stat-val sage-val">
              {result.diversificationBenefit.toFixed(1)}% risk saved
            </span>
          </div>
        </div>
      </div>

      <p className="frontier-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
