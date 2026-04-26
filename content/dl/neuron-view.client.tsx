'use client';

import { useState, useMemo } from 'react';
import type { NeuronState, NeuronResult, ActivationFn } from './neuron.playground';

// ─── Inline SVG heatmap ───────────────────────────────────────────────────────

function NeuronHeatmap({
  grid,
  rows,
  cols,
  width = 300,
  height = 300,
}: {
  grid: number[][];
  rows: number;
  cols: number;
  width?: number;
  height?: number;
}) {
  const cellW = width / cols;
  const cellH = height / rows;

  // Find min/max for normalization (sigmoid is always 0..1, but relu/linear need it)
  let minV = Infinity, maxV = -Infinity;
  for (const row of grid) for (const v of row) {
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  const range = maxV - minV || 1;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Neuron output heatmap across input space (x1, x2)"
      style={{ display: 'block', borderRadius: 8 }}
    >
      {grid.map((row, ri) =>
        row.map((val, ci) => {
          const norm = (val - minV) / range;
          // lilac-bg (low) → lilac (high)
          return (
            <rect
              key={`${ri}-${ci}`}
              x={ci * cellW}
              y={ri * cellH}
              width={cellW + 0.5}
              height={cellH + 0.5}
              fill="var(--lilac)"
              fillOpacity={0.08 + norm * 0.85}
              aria-hidden="true"
            />
          );
        })
      )}
      {/* Axis labels */}
      <text x={width / 2} y={height - 4} textAnchor="middle"
        fontSize={10} fill="var(--text-tertiary)"
        fontFamily="var(--font-mono)">x₁ →</text>
      <text x={8} y={height / 2} textAnchor="middle"
        fontSize={10} fill="var(--text-tertiary)"
        fontFamily="var(--font-mono)"
        transform={`rotate(-90, 8, ${height / 2})`}>x₂ →</text>
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

interface NeuronViewProps {
  state: NeuronState;
  result: NeuronResult;
  setState: (s: NeuronState | ((p: NeuronState) => NeuronState)) => void;
}

const ACTIVATION_OPTIONS: { key: ActivationFn; label: string }[] = [
  { key: 'relu', label: 'ReLU' },
  { key: 'sigmoid', label: 'Sigmoid' },
  { key: 'tanh', label: 'Tanh' },
  { key: 'linear', label: 'Linear' },
];

function fmtN(n: number, decimals = 3): string {
  if (!isFinite(n)) return String(n);
  return n.toFixed(decimals).replace(/\.?0+$/, '') || '0';
}

export function NeuronView({ state, result, setState }: NeuronViewProps) {
  return (
    <div className="neuron-layout">
      {/* Left: heatmap */}
      <div className="neuron-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · decision space
        </div>
        <div className="neuron-heatmap-wrap">
          <NeuronHeatmap
            grid={result.grid}
            rows={result.gridRows}
            cols={result.gridCols}
            width={300}
            height={300}
          />
        </div>
        {/* Formula display */}
        <div className="neuron-formula" aria-label={`Formula: ${result.formula}`}>
          <span className="neuron-formula-text">{result.formula}</span>
        </div>
      </div>

      {/* Right: controls */}
      <div className="neuron-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Activation selector */}
        <div className="activation-section">
          <label className="activation-section-label">activation function</label>
          <div className="activation-chips" role="group" aria-label="activation function">
            {ACTIVATION_OPTIONS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`gd-chip${state.activation === key ? ' active' : ''}`}
                onClick={() => setState((p) => ({ ...p, activation: key }))}
                aria-pressed={state.activation === key}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* w1 slider */}
        {([
          { key: 'w1', label: 'weight w₁', min: -5, max: 5, step: 0.05 },
          { key: 'w2', label: 'weight w₂', min: -5, max: 5, step: 0.05 },
          { key: 'bias', label: 'bias b', min: -5, max: 5, step: 0.05 },
        ] as const).map(({ key, label, min, max, step }) => (
          <div key={key} className="activation-section">
            <label className="activation-section-label" htmlFor={`neuron-${key}`}>
              {label}
              <span className="gd-param-val">{fmtN(state[key], 2)}</span>
            </label>
            <input
              id={`neuron-${key}`}
              type="range"
              className="gd-slider"
              min={min}
              max={max}
              step={step}
              value={state[key]}
              onChange={(e) => setState((p) => ({ ...p, [key]: Number(e.target.value) }))}
              aria-label={`${label}: ${fmtN(state[key], 2)}`}
            />
            <div className="gd-slider-range">
              <span>{min}</span>
              <span>{max}</span>
            </div>
          </div>
        ))}

        {/* Readout at probe point (0.5, 0.5) */}
        <div className="activation-readout" aria-label="output at probe point (0.5, 0.5)">
          <div className="stat-row">
            <span className="stat-label">z at (0.5, 0.5)</span>
            <span className="stat-val">{fmtN(result.probeZ)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">output</span>
            <span className="stat-val">{fmtN(result.probeOutput)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
