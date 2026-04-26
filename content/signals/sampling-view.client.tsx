'use client';

import React from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type SamplingState = {
  signalFreq: number;
  sampleRate: number;
  duration: number;
};

type SamplingResult = {
  nyquistRate: number;
  isAliased: boolean;
  aliasedFreq: number;
  originalPoints: { x: number; y: number }[];
  samplePoints: { x: number; y: number }[];
  reconstructedPoints: { x: number; y: number }[];
};

// ─── Waveform SVG ─────────────────────────────────────────────────────────────

function WaveformPlot({
  result,
  duration,
}: {
  result: SamplingResult;
  duration: number;
}) {
  const W = 560;
  const H = 200;
  const PAD_L = 32;
  const PAD_R = 16;
  const PAD_T = 16;
  const PAD_B = 32;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;

  const toSvgX = (t: number) => PAD_L + (t / duration) * innerW;
  const toSvgY = (y: number) => PAD_T + (1 - (y + 1) / 2) * innerH;

  // Build path strings
  const origPath = result.originalPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`)
    .join(' ');

  const reconPath = result.reconstructedPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`)
    .join(' ');

  const midY = toSvgY(0);

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label={`Signal sampling plot. ${result.isAliased ? 'Aliasing detected.' : 'No aliasing.'}`}
      className="sampling-svg"
      style={{ overflow: 'visible' }}
    >
      {/* Grid */}
      <line x1={PAD_L} x2={W - PAD_R} y1={midY} y2={midY} className="sampling-grid-mid" />
      <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={PAD_T + innerH} className="sampling-axis" />
      <line x1={PAD_L} x2={W - PAD_R} y1={PAD_T + innerH} y2={PAD_T + innerH} className="sampling-axis" />

      {/* Y ticks */}
      {[-1, 0, 1].map((v) => (
        <g key={v}>
          <text x={PAD_L - 4} y={toSvgY(v) + 4} className="sampling-tick" textAnchor="end">{v}</text>
          <line x1={PAD_L - 3} x2={PAD_L} y1={toSvgY(v)} y2={toSvgY(v)} className="sampling-axis" />
        </g>
      ))}

      {/* X ticks */}
      {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
        const t = frac * duration;
        return (
          <text
            key={frac}
            x={toSvgX(t)}
            y={PAD_T + innerH + 16}
            className="sampling-tick"
            textAnchor="middle"
          >
            {t.toFixed(2)}s
          </text>
        );
      })}

      {/* Nyquist rate vertical annotation — shown as background tint when aliased */}
      {result.isAliased && (
        <rect
          x={PAD_L}
          y={PAD_T}
          width={innerW}
          height={innerH}
          fill="var(--peach-bg)"
          opacity={0.4}
        />
      )}

      {/* Original signal */}
      <path d={origPath} fill="none" stroke="var(--sage)" strokeWidth={1.5} strokeDasharray="6 3" />

      {/* Reconstructed signal */}
      <path
        d={reconPath}
        fill="none"
        stroke={result.isAliased ? 'var(--peach)' : 'var(--sky)'}
        strokeWidth={2}
      />

      {/* Sample dots */}
      {result.samplePoints.map((p, i) => (
        <circle
          key={i}
          cx={toSvgX(p.x)}
          cy={toSvgY(p.y)}
          r={4}
          className="sampling-dot"
        />
      ))}

      {/* Legend */}
      <g transform={`translate(${PAD_L + 8}, ${PAD_T + 8})`}>
        <line x1={0} y1={6} x2={20} y2={6} stroke="var(--sage)" strokeWidth={1.5} strokeDasharray="5 2" />
        <text x={24} y={10} className="sampling-legend-text">original ({result.originalPoints.length > 0 ? 'sin' : '—'})</text>
        <circle cx={100} cy={6} r={4} className="sampling-dot" />
        <text x={108} y={10} className="sampling-legend-text">samples</text>
        <line x1={172} y1={6} x2={192} y2={6} stroke={result.isAliased ? 'var(--peach)' : 'var(--sky)'} strokeWidth={2} />
        <text x={196} y={10} className="sampling-legend-text">reconstructed</text>
      </g>
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function SamplingView({
  ctx,
}: {
  ctx: RenderContext<SamplingState, SamplingResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="sampling-layout">
      {/* ── Input zone ─── */}
      <div className="sampling-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · signal parameters
        </div>

        {/* Signal frequency */}
        <div className="sampling-slider-group">
          <label className="sampling-slider-label" htmlFor="samp-freq">
            signal frequency (f)
            <span className="sampling-slider-value">{state.signalFreq} Hz</span>
          </label>
          <input
            id="samp-freq"
            type="range" min={1} max={20} step={1} value={state.signalFreq}
            className="sampling-slider"
            onChange={(e) => setState((prev) => ({ ...prev, signalFreq: Number(e.target.value) }))}
          />
        </div>

        {/* Sample rate */}
        <div className="sampling-slider-group">
          <label className="sampling-slider-label" htmlFor="samp-rate">
            sample rate (f_s)
            <span className="sampling-slider-value">{state.sampleRate} Hz</span>
          </label>
          <input
            id="samp-rate"
            type="range" min={1} max={100} step={1} value={state.sampleRate}
            className="sampling-slider"
            onChange={(e) => setState((prev) => ({ ...prev, sampleRate: Number(e.target.value) }))}
          />
        </div>

        {/* Nyquist panel */}
        <div className={`sampling-nyquist-panel${result.isAliased ? ' aliased' : ''}`}>
          <div className="sampling-nyquist-row">
            <span className="sampling-nyquist-label">Nyquist rate</span>
            <span className="sampling-nyquist-val">{result.nyquistRate} Hz</span>
          </div>
          <div className="sampling-nyquist-row">
            <span className="sampling-nyquist-label">current rate</span>
            <span className={`sampling-nyquist-val${result.isAliased ? ' aliased' : ''}`}>
              {state.sampleRate} Hz
            </span>
          </div>
          {result.isAliased && (
            <div className="sampling-alias-warn">
              aliasing: perceived as {result.aliasedFreq.toFixed(1)} Hz
            </div>
          )}
          {!result.isAliased && (
            <div className="sampling-ok-note">
              sampling safely above Nyquist
            </div>
          )}
        </div>
      </div>

      {/* ── Waveform plot ─── */}
      <div className="sampling-viz-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · waveform
        </div>
        <div className="sampling-plot-wrap">
          <WaveformPlot result={result} duration={state.duration} />
        </div>

        {/* Stats row */}
        <div className="sampling-stats-row">
          <div className="sampling-stat">
            <span className="sampling-stat-label">signal freq</span>
            <span className="sampling-stat-val sage-val">{state.signalFreq} Hz</span>
          </div>
          <div className="sampling-stat">
            <span className="sampling-stat-label">sample rate</span>
            <span className={`sampling-stat-val${result.isAliased ? ' peach-val' : ' sky-val'}`}>
              {state.sampleRate} Hz
            </span>
          </div>
          <div className="sampling-stat">
            <span className="sampling-stat-label">Nyquist</span>
            <span className="sampling-stat-val">{result.nyquistRate} Hz</span>
          </div>
          <div className="sampling-stat">
            <span className="sampling-stat-label">perceived freq</span>
            <span className={`sampling-stat-val${result.isAliased ? ' peach-val' : ' sage-val'}`}>
              {result.isAliased ? `${result.aliasedFreq.toFixed(1)} Hz` : `${state.signalFreq} Hz`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
