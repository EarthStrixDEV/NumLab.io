'use client';

import React from 'react';
import type { RenderContext } from '@numlab/playground';
import type { RegState, RegResult } from './regularization.playground';

function fmt(n: number, d = 4): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

// ─── Curve + point plot ───────────────────────────────────────────────────────

function RegPlot({
  trainPoints,
  fitCurve,
  olsCurve,
  showOLS,
}: {
  trainPoints: { x: number; y: number }[];
  fitCurve: { x: number; y: number }[];
  olsCurve: { x: number; y: number }[];
  showOLS: boolean;
}) {
  const W = 460; const H = 300;
  const PAD = { top: 16, right: 16, bottom: 28, left: 36 };
  const w = W - PAD.left - PAD.right;
  const h = H - PAD.top - PAD.bottom;
  const xMin = 0; const xMax = 6.5;
  const yMin = -1; const yMax = 7;

  function sx(x: number) { return PAD.left + ((x - xMin) / (xMax - xMin)) * w; }
  function sy(y: number) { return PAD.top + ((yMax - y) / (yMax - yMin)) * h; }

  function toPath(pts: { x: number; y: number }[]): string {
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x)} ${sy(Math.max(yMin - 1, Math.min(yMax + 1, p.y)))}`).join(' ');
  }

  const yTicks = [-1, 0, 1, 2, 3, 4, 5, 6, 7];
  const xTicks = [0, 1, 2, 3, 4, 5, 6];

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label="Regularization curve comparison" style={{ display: 'block' }}>
      <defs>
        <clipPath id="reg-clip">
          <rect x={PAD.left} y={PAD.top} width={w} height={h} />
        </clipPath>
      </defs>

      <rect x={PAD.left} y={PAD.top} width={w} height={h} fill="var(--surface)" />

      {yTicks.map((v) => (
        <line key={v} x1={PAD.left} y1={sy(v)} x2={PAD.left + w} y2={sy(v)}
          stroke="var(--border)" strokeWidth={1} />
      ))}

      {/* OLS reference */}
      {showOLS && (
        <path d={toPath(olsCurve)} fill="none" stroke="var(--peach)"
          strokeWidth={1.5} strokeDasharray="5 3" clipPath="url(#reg-clip)" />
      )}

      {/* Regularized fit */}
      <path d={toPath(fitCurve)} fill="none" stroke="var(--lilac)"
        strokeWidth={2.5} clipPath="url(#reg-clip)" />

      {/* Train points */}
      <g clipPath="url(#reg-clip)">
        {trainPoints.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4.5}
            fill="var(--sky-bg)" stroke="var(--sky)" strokeWidth={1.5} />
        ))}
      </g>

      <rect x={PAD.left} y={PAD.top} width={w} height={h}
        fill="none" stroke="var(--border-strong)" strokeWidth={1} />

      {yTicks.map((v) => (
        <text key={v} x={PAD.left - 6} y={sy(v) + 4} textAnchor="end"
          fontSize={10} fontFamily="var(--font-mono)" fill="var(--text-tertiary)"
          style={{ fontVariantNumeric: 'tabular-nums' }}>{v}</text>
      ))}
      {xTicks.map((v) => (
        <text key={v} x={sx(v)} y={PAD.top + h + 16} textAnchor="middle"
          fontSize={10} fontFamily="var(--font-mono)" fill="var(--text-tertiary)"
          style={{ fontVariantNumeric: 'tabular-nums' }}>{v}</text>
      ))}
    </svg>
  );
}

// ─── Coefficient bar chart ───────────────────────────────────────────────────

function CoefBars({ normCoeffs, normCoeffsOLS, showOLS }: {
  normCoeffs: number[];
  normCoeffsOLS: number[];
  showOLS: boolean;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {normCoeffs.map((mag, i) => (
        <div key={i} className="reg-coef-bar-wrap">
          <span className="reg-coef-label">β{i + 1}</span>
          <div className="reg-coef-track">
            {/* OLS reference bar */}
            {showOLS && (
              <div
                className="reg-coef-fill"
                style={{
                  left: 0,
                  width: `${(normCoeffsOLS[i] ?? 0) * 100}%`,
                  background: 'var(--peach)',
                  opacity: 0.3,
                }}
              />
            )}
            {/* Regularized bar */}
            <div
              className="reg-coef-fill"
              style={{
                left: 0,
                width: `${mag * 100}%`,
                background: mag < 0.001 ? 'var(--border)' : 'var(--lilac)',
              }}
            />
          </div>
          <span className="reg-coef-val">{mag < 0.001 ? '≈ 0' : mag.toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main view ────────────────────────────────────────────────────────────────

export default function RegularizationView({
  ctx,
}: {
  ctx: RenderContext<RegState, RegResult>;
}) {
  const { state, result, setState } = ctx;

  const showOLS = state.regType !== 'none' && state.lambda > 0;

  // Log slider: 0 → ~10
  const sliderMax = 100;
  function lambdaToSlider(l: number): number {
    if (l <= 0) return 0;
    return Math.round(Math.log1p(l) / Math.log1p(10) * sliderMax);
  }
  function sliderToLambda(v: number): number {
    if (v <= 0) return 0;
    return Math.exp((v / sliderMax) * Math.log1p(10)) - 1;
  }

  return (
    <div className="reg-layout">
      {/* ── LEFT: Plot ───────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · polynomial fit
        </div>
        <RegPlot
          trainPoints={result.trainPoints}
          fitCurve={result.fitCurve}
          olsCurve={result.olsCurve}
          showOLS={showOLS}
        />
        <div className="ml-legend" style={{ marginTop: 12 }}>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--lilac)' }} />
            regularized fit
          </span>
          {showOLS && (
            <span className="ml-legend-item">
              <span className="ml-legend-swatch" style={{ background: 'var(--peach)' }} />
              unregularized (OLS)
            </span>
          )}
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--sky)' }} />
            data points
          </span>
        </div>
      </div>

      {/* ── RIGHT: Controls ──────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · regularization
        </div>

        {/* Type */}
        <div className="ml-section">
          <span className="ml-section-label">type</span>
          <div className="ml-chips" role="group" aria-label="regularization type">
            {(['none', 'ridge', 'lasso'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`ml-chip${state.regType === t ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, regType: t, lambda: t === 'none' ? 0 : prev.lambda }))}
                aria-pressed={state.regType === t}
              >
                {t === 'none' ? 'none (OLS)' : t === 'ridge' ? 'Ridge (L2)' : 'Lasso (L1)'}
              </button>
            ))}
          </div>
        </div>

        {/* Lambda slider */}
        <div className="ml-section">
          <label className="ml-section-label" htmlFor="reg-lambda">
            penalty (lambda)
            <span className="ml-param-val">{state.lambda.toFixed(3)}</span>
          </label>
          <input
            id="reg-lambda"
            type="range"
            className="ml-slider"
            min={0}
            max={sliderMax}
            step={1}
            value={lambdaToSlider(state.lambda)}
            onChange={(e) => setState((prev) => ({
              ...prev,
              lambda: sliderToLambda(Number(e.target.value)),
            }))}
            disabled={state.regType === 'none'}
            aria-label={`lambda: ${state.lambda.toFixed(3)}`}
          />
          <div className="ml-slider-range">
            <span>0</span>
            <span>10</span>
          </div>
        </div>

        {/* Degree */}
        <div className="ml-section">
          <label className="ml-section-label" htmlFor="reg-degree">
            poly degree
            <span className="ml-param-val">{state.degree}</span>
          </label>
          <input
            id="reg-degree"
            type="range"
            className="ml-slider"
            min={3}
            max={8}
            step={1}
            value={state.degree}
            onChange={(e) => setState((prev) => ({ ...prev, degree: Number(e.target.value) }))}
            aria-label={`polynomial degree: ${state.degree}`}
          />
        </div>

        {/* Stats */}
        <div className="ml-stats">
          <div className="ml-stat-row">
            <span className="ml-stat-label">train MSE</span>
            <span className="ml-stat-val">{fmt(result.trainMSE)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">lambda</span>
            <span className="ml-stat-val">{fmt(state.lambda, 3)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">zero coeffs</span>
            <span className="ml-stat-val">
              {result.normCoeffs.filter((v) => v < 0.001).length} / {result.normCoeffs.length}
            </span>
          </div>
        </div>

        {/* Coefficient bars */}
        <div className="ml-section">
          <span className="ml-section-label">coefficient magnitudes</span>
          <CoefBars
            normCoeffs={result.normCoeffs}
            normCoeffsOLS={result.normCoeffsOLS}
            showOLS={showOLS}
          />
        </div>
      </div>
    </div>
  );
}
