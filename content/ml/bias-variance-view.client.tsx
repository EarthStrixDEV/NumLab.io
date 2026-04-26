'use client';

import React from 'react';
import type { RenderContext } from '@numlab/playground';
import type { BVState, BVResult } from './bias-variance.playground';

function fmt(n: number, d = 4): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

// ─── Mini SVG curve plot ──────────────────────────────────────────────────────

interface CurvePlotProps {
  trainPoints: { x: number; y: number }[];
  valPoints: { x: number; y: number }[];
  fitCurve: { x: number; y: number }[];
  trueCurve: { x: number; y: number }[];
  width?: number;
  height?: number;
}

function CurvePlot({
  trainPoints,
  valPoints,
  fitCurve,
  trueCurve,
  width = 460,
  height = 300,
}: CurvePlotProps) {
  const PAD = { top: 16, right: 16, bottom: 28, left: 36 };
  const W = width - PAD.left - PAD.right;
  const H = height - PAD.top - PAD.bottom;

  const xMin = 0;
  const xMax = 6.28;
  const yMin = -2.5;
  const yMax = 2.5;

  function sx(x: number): number { return PAD.left + ((x - xMin) / (xMax - xMin)) * W; }
  function sy(y: number): number { return PAD.top + ((yMax - y) / (yMax - yMin)) * H; }

  function toPath(pts: { x: number; y: number }[]): string {
    if (pts.length === 0) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x)} ${sy(Math.max(yMin - 1, Math.min(yMax + 1, p.y)))}`).join(' ');
  }

  // Y axis ticks
  const yTicks = [-2, -1, 0, 1, 2];
  const xTicks = [0, 1, 2, 3, 4, 5, 6];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Polynomial fit visualization"
      style={{ display: 'block' }}
    >
      <defs>
        <clipPath id="bv-clip">
          <rect x={PAD.left} y={PAD.top} width={W} height={H} />
        </clipPath>
      </defs>

      {/* Background */}
      <rect x={PAD.left} y={PAD.top} width={W} height={H} fill="var(--surface)" />

      {/* Grid */}
      {yTicks.map((v) => (
        <line key={v} x1={PAD.left} y1={sy(v)} x2={PAD.left + W} y2={sy(v)}
          stroke="var(--border)" strokeWidth={1} />
      ))}
      {xTicks.map((v) => (
        <line key={v} x1={sx(v)} y1={PAD.top} x2={sx(v)} y2={PAD.top + H}
          stroke="var(--border)" strokeWidth={1} />
      ))}

      {/* True function (dashed) */}
      <path d={toPath(trueCurve)} fill="none" stroke="var(--text-tertiary)"
        strokeWidth={1.5} strokeDasharray="5 4" clipPath="url(#bv-clip)" />

      {/* Fit curve */}
      <path d={toPath(fitCurve)} fill="none" stroke="var(--lilac)"
        strokeWidth={2} clipPath="url(#bv-clip)" />

      {/* Train points */}
      <g clipPath="url(#bv-clip)">
        {trainPoints.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4}
            fill="var(--sky-bg)" stroke="var(--sky)" strokeWidth={1.5} />
        ))}
      </g>

      {/* Val points */}
      <g clipPath="url(#bv-clip)">
        {valPoints.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3.5}
            fill="var(--peach-bg)" stroke="var(--peach)" strokeWidth={1.5} />
        ))}
      </g>

      {/* Axis border */}
      <rect x={PAD.left} y={PAD.top} width={W} height={H}
        fill="none" stroke="var(--border-strong)" strokeWidth={1} />

      {/* Axis labels */}
      {yTicks.map((v) => (
        <text key={v} x={PAD.left - 6} y={sy(v) + 4} textAnchor="end"
          fontSize={10} fontFamily="var(--font-mono)" fill="var(--text-tertiary)"
          style={{ fontVariantNumeric: 'tabular-nums' }}>
          {v}
        </text>
      ))}
      {xTicks.map((v) => (
        <text key={v} x={sx(v)} y={PAD.top + H + 16} textAnchor="middle"
          fontSize={10} fontFamily="var(--font-mono)" fill="var(--text-tertiary)"
          style={{ fontVariantNumeric: 'tabular-nums' }}>
          {v}
        </text>
      ))}
    </svg>
  );
}

// ─── Error U-curve chart ──────────────────────────────────────────────────────

function ErrorCurveIndicator({ trainError, valError, degree }: {
  trainError: number;
  valError: number;
  degree: number;
}) {
  // Simple bar visualization comparing train vs val error
  const maxErr = Math.max(trainError, valError, 0.01);
  const trainPct = Math.min(100, (trainError / maxErr) * 100);
  const valPct = Math.min(100, (valError / maxErr) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="ml-stat-row">
        <span className="ml-stat-label" style={{ color: 'var(--sky)' }}>train MSE</span>
        <span className="ml-stat-val">{fmt(trainError)}</span>
      </div>
      <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${trainPct}%`,
          background: 'var(--sky)',
          borderRadius: 999,
          transition: 'width 120ms ease-out',
        }} />
      </div>

      <div className="ml-stat-row" style={{ marginTop: 4 }}>
        <span className="ml-stat-label" style={{ color: 'var(--peach)' }}>val MSE</span>
        <span className="ml-stat-val">{fmt(valError)}</span>
      </div>
      <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${valPct}%`,
          background: 'var(--peach)',
          borderRadius: 999,
          transition: 'width 120ms ease-out',
        }} />
      </div>
    </div>
  );
}

// ─── Main view ───────────────────────────────────────────────────────────────

export default function BiasVarianceView({
  ctx,
}: {
  ctx: RenderContext<BVState, BVResult>;
}) {
  const { state, result, setState } = ctx;

  const regionLabel = result.region === 'underfit' ? 'underfitting'
    : result.region === 'overfit' ? 'overfitting'
    : 'good fit';

  const regionClass = result.region === 'underfit' ? 'under'
    : result.region === 'overfit' ? 'over'
    : 'sweet';

  return (
    <div className="bv-layout">
      {/* ── LEFT: Plot ───────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · polynomial fit
        </div>
        <CurvePlot
          trainPoints={result.trainPoints}
          valPoints={result.valPoints}
          fitCurve={result.fitCurve}
          trueCurve={result.trueCurve}
        />
        <div className="ml-legend" style={{ marginTop: 12 }}>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--sky)' }} />
            train (20 pts)
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--peach)' }} />
            validation (15 pts)
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--lilac)' }} />
            model fit
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--text-tertiary)' }} />
            true function
          </span>
        </div>
      </div>

      {/* ── RIGHT: Controls ──────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · complexity
        </div>

        {/* Degree display + region */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <span className="bv-degree-label">degree {result.degree}</span>
          <span className={`bv-region-label ${regionClass}`}>{regionLabel}</span>
        </div>

        {/* Degree slider */}
        <div className="ml-section">
          <label className="ml-section-label" htmlFor="bv-degree">
            polynomial degree
            <span className="ml-param-val">{state.degree}</span>
          </label>
          <input
            id="bv-degree"
            type="range"
            className="ml-slider"
            min={1}
            max={12}
            step={1}
            value={state.degree}
            onChange={(e) => setState((prev) => ({ ...prev, degree: Number(e.target.value) }))}
            aria-label={`polynomial degree: ${state.degree}`}
          />
          <div className="ml-slider-range">
            <span>1</span>
            <span>12</span>
          </div>
        </div>

        {/* Noise slider */}
        <div className="ml-section">
          <label className="ml-section-label" htmlFor="bv-noise">
            data noise
            <span className="ml-param-val">{state.noise.toFixed(2)}</span>
          </label>
          <input
            id="bv-noise"
            type="range"
            className="ml-slider"
            min={0.1}
            max={2.0}
            step={0.05}
            value={state.noise}
            onChange={(e) => setState((prev) => ({ ...prev, noise: Number(e.target.value) }))}
            aria-label={`noise level: ${state.noise.toFixed(2)}`}
          />
          <div className="ml-slider-range">
            <span>0.1</span>
            <span>2.0</span>
          </div>
        </div>

        {/* Error comparison */}
        <div className="ml-section">
          <span className="ml-section-label">error comparison</span>
          <div className="ml-stats">
            <ErrorCurveIndicator
              trainError={result.trainError}
              valError={result.valError}
              degree={result.degree}
            />
          </div>
        </div>

        {/* Gap indicator */}
        <div className="ml-section">
          <div className="ml-stats">
            <div className="ml-stat-row">
              <span className="ml-stat-label">overfit gap</span>
              <span
                className="ml-stat-val"
                style={{
                  color: result.valError - result.trainError > 0.2
                    ? 'var(--peach)'
                    : 'var(--sage)',
                }}
              >
                {fmt(Math.max(0, result.valError - result.trainError))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
