'use client';

import React, { useCallback } from 'react';
import LossSurface from '@numlab/viz/LossSurface';
import type { RenderContext } from '@numlab/playground';

// ─── Loss function presets ────────────────────────────────────────────────────

type PresetKey = 'bowl' | 'saddle' | 'rosenbrock' | 'beale';

interface LossPreset {
  label: string;
  fn: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  domain: { xMin: number; xMax: number; yMin: number; yMax: number };
  minimum: { x: number; y: number };
  description: string;
}

const PRESETS: Record<PresetKey, LossPreset> = {
  bowl: {
    label: 'Bowl',
    fn: (x, y) => x * x + 2 * y * y,
    grad: (x, y) => [2 * x, 4 * y],
    domain: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    minimum: { x: 0, y: 0 },
    description: 'f(x,y) = x² + 2y²',
  },
  saddle: {
    label: 'Saddle',
    fn: (x, y) => x * x - y * y,
    grad: (x, y) => [2 * x, -2 * y],
    domain: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    minimum: { x: 0, y: 0 },
    description: 'f(x,y) = x² − y²',
  },
  rosenbrock: {
    label: 'Rosenbrock',
    fn: (x, y) => Math.pow(1 - x, 2) + 100 * Math.pow(y - x * x, 2),
    grad: (x, y) => [
      -2 * (1 - x) - 400 * x * (y - x * x),
      200 * (y - x * x),
    ],
    domain: { xMin: -2, xMax: 2, yMin: -1, yMax: 3 },
    minimum: { x: 1, y: 1 },
    description: 'f(x,y) = (1−x)² + 100(y−x²)²',
  },
  beale: {
    label: 'Beale',
    fn: (x, y) =>
      Math.pow(1.5 - x + x * y, 2) +
      Math.pow(2.25 - x + x * y * y, 2) +
      Math.pow(2.625 - x + x * y * y * y, 2),
    grad: (x, y) => {
      const a = 1.5 - x + x * y;
      const b = 2.25 - x + x * y * y;
      const c = 2.625 - x + x * y * y * y;
      return [
        2 * a * (-1 + y) + 2 * b * (-1 + y * y) + 2 * c * (-1 + y * y * y),
        2 * a * x + 2 * b * 2 * x * y + 2 * c * 3 * x * y * y,
      ];
    },
    domain: { xMin: -2, xMax: 4, yMin: -2, yMax: 2 },
    minimum: { x: 3, y: 0.5 },
    description: 'Beale function',
  },
};

// ─── Types ────────────────────────────────────────────────────────────────────

type GDState = {
  startX: number;
  startY: number;
  learningRate: number;
  momentum: boolean;
  preset: PresetKey;
};

type GDResult = {
  x: number;
  y: number;
  loss: number;
  step: number;
  trail: { x: number; y: number }[];
  vx: number;
  vy: number;
  done: boolean;
};

// ─── View component ───────────────────────────────────────────────────────────

export default function GradientDescentView({
  ctx,
}: {
  ctx: RenderContext<GDState, GDResult>;
}) {
  const { state, result, setState } = ctx;
  const preset = PRESETS[state.preset];

  const handleBallDrag = useCallback(
    (pos: { x: number; y: number }) => {
      setState((prev) => ({ ...prev, startX: pos.x, startY: pos.y }));
    },
    [setState]
  );

  const distToMin = Math.sqrt(
    Math.pow(result.x - preset.minimum.x, 2) +
    Math.pow(result.y - preset.minimum.y, 2)
  );

  function fmtN(n: number): string {
    if (!isFinite(n)) return String(n);
    const abs = Math.abs(n);
    if (abs >= 1000) return n.toExponential(2);
    if (abs >= 10) return n.toFixed(2);
    return n.toFixed(4);
  }

  function lrToLog(lr: number): number {
    return Math.round(
      ((Math.log10(lr) - Math.log10(0.001)) / (Math.log10(1.0) - Math.log10(0.001))) * 100
    );
  }

  function logToLr(v: number): number {
    const t = v / 100;
    return Math.pow(10, t * (Math.log10(1.0) - Math.log10(0.001)) + Math.log10(0.001));
  }

  return (
    <div className="gd-layout">
      {/* ── LEFT: Loss surface canvas ──────────────────────── */}
      <div className="gd-canvas-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · loss surface
        </div>
        <LossSurface
          lossFn={preset.fn}
          domain={preset.domain}
          ball={{ x: result.x, y: result.y }}
          trail={result.trail}
          onBallDrag={handleBallDrag}
          targetPoint={preset.minimum}
          width={420}
          height={320}
          ariaLabel={`${preset.label} loss surface. Current position: (${fmtN(result.x)}, ${fmtN(result.y)})`}
        />
        <div className="gd-canvas-hint" aria-live="polite">
          {result.trail.length === 0
            ? 'click to set starting point'
            : result.done
            ? 'converged'
            : `step ${result.step}`}
        </div>
      </div>

      {/* ── RIGHT: Controls ────────────────────────────────── */}
      <div className="gd-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Preset selector */}
        <div className="gd-section">
          <label className="gd-section-label">function preset</label>
          <div className="gd-preset-chips" role="group" aria-label="function preset">
            {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`gd-chip${state.preset === key ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, preset: key }))}
                aria-pressed={state.preset === key}
              >
                {PRESETS[key].label}
              </button>
            ))}
          </div>
          <div className="gd-formula" aria-label={`formula: ${preset.description}`}>
            {preset.description}
          </div>
        </div>

        {/* Learning rate slider */}
        <div className="gd-section">
          <label className="gd-section-label" htmlFor="gd-lr">
            learning rate
            <span className="gd-param-val">{state.learningRate.toExponential(2)}</span>
          </label>
          <input
            id="gd-lr"
            type="range"
            className="gd-slider"
            min={0}
            max={100}
            step={1}
            value={lrToLog(state.learningRate)}
            onChange={(e) => {
              const lr = logToLr(Number(e.target.value));
              setState((prev) => ({ ...prev, learningRate: lr }));
            }}
            aria-label={`learning rate: ${state.learningRate.toExponential(2)}`}
          />
          <div className="gd-slider-range">
            <span>0.001</span>
            <span>1.0</span>
          </div>
        </div>

        {/* Momentum toggle */}
        <div className="gd-section">
          <div className="gd-toggle-row">
            <span className="gd-section-label">momentum (beta=0.9)</span>
            <button
              type="button"
              className={`gd-toggle${state.momentum ? ' on' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, momentum: !prev.momentum }))}
              aria-pressed={state.momentum}
              aria-label={`momentum ${state.momentum ? 'on' : 'off'}`}
            >
              <span className="gd-toggle-thumb" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="gd-section">
          <div className="gd-stats" aria-label="optimization statistics">
            <div className="stat-row">
              <span className="stat-label">step</span>
              <span className="stat-val">{result.step}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">loss</span>
              <span className="stat-val">{fmtN(result.loss)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">dist to min</span>
              <span className="stat-val">{fmtN(distToMin)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">position</span>
              <span className="stat-val">
                ({fmtN(result.x)}, {fmtN(result.y)})
              </span>
            </div>
          </div>
        </div>

        {/* Color legend */}
        <div className="gd-legend" aria-label="color legend">
          <span className="gd-legend-item">
            <span className="gd-legend-swatch" style={{ background: 'var(--lilac-bg)' }} />
            low loss
          </span>
          <span className="gd-legend-item">
            <span className="gd-legend-swatch" style={{ background: 'var(--peach)' }} />
            high loss
          </span>
          <span className="gd-legend-item">
            <span className="gd-legend-swatch sage-x" />
            minimum
          </span>
        </div>
      </div>
    </div>
  );
}
