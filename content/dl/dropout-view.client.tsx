'use client';

import { useCallback } from 'react';
import type { DropoutState, DropoutResult } from './dropout.playground';

// ─── Network diagram with dropout ────────────────────────────────────────────

function DropoutNetwork({
  state,
  result,
  width = 380,
  height = 260,
}: {
  state: DropoutState;
  result: DropoutResult;
  width?: number;
  height?: number;
}) {
  const { mask } = result;
  const { layers } = state;
  const R = 16;

  const colX = layers.map((_, li) =>
    32 + (li / (layers.length - 1)) * (width - 64)
  );

  const nodeY = (li: number, ni: number): number => {
    const n = layers[li];
    const spacing = Math.min(40, (height - 40) / n);
    const totalH = (n - 1) * spacing;
    return height / 2 - totalH / 2 + ni * spacing;
  };

  const LAYER_LABELS = ['input', ...layers.slice(1, -1).map((_, i) => `hidden ${i + 1}`), 'output'];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Dropout neural network — drop rate ${state.dropRate.toFixed(0)} (${state.showMode} mode)`}
      style={{ display: 'block', maxWidth: '100%' }}
    >
      {/* Edges */}
      {layers.slice(0, -1).map((_, li) =>
        Array.from({ length: layers[li] }, (__, ni) =>
          Array.from({ length: layers[li + 1] }, (__, nj) => {
            const keptA = mask[li]?.[ni] !== false;
            const keptB = mask[li + 1]?.[nj] !== false;
            const active = keptA && keptB;
            return (
              <line
                key={`${li}-${ni}-${nj}`}
                x1={colX[li]}
                y1={nodeY(li, ni)}
                x2={colX[li + 1]}
                y2={nodeY(li + 1, nj)}
                stroke={active ? 'var(--border-strong)' : 'var(--border)'}
                strokeWidth={active ? 1.5 : 0.5}
                strokeOpacity={active ? 0.5 : 0.15}
              />
            );
          })
        )
      )}

      {/* Nodes */}
      {layers.map((n, li) =>
        Array.from({ length: n }, (_, ni) => {
          const kept = mask[li]?.[ni] !== false;
          const cx = colX[li];
          const cy = nodeY(li, ni);
          const isOutput = li === layers.length - 1;
          const isInput = li === 0;

          const fillColor = isInput ? 'var(--sky-bg)' :
                            isOutput ? 'var(--sage-bg)' :
                            kept ? 'var(--lilac-bg)' : 'var(--surface-2)';
          const strokeColor = isInput ? 'var(--sky)' :
                              isOutput ? 'var(--sage)' :
                              kept ? 'var(--lilac)' : 'var(--border-strong)';

          return (
            <g key={`${li}-${ni}`}
              aria-label={`Layer ${li + 1} neuron ${ni + 1}: ${kept ? 'active' : 'dropped'}`}>
              <circle
                cx={cx} cy={cy} r={R}
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={kept ? 2 : 1}
                strokeDasharray={!kept && !isInput && !isOutput ? '4 2' : undefined}
                fillOpacity={kept ? 1 : 0.4}
              />
              {/* X mark for dropped */}
              {!kept && !isInput && !isOutput && (
                <>
                  <line x1={cx - 6} y1={cy - 6} x2={cx + 6} y2={cy + 6}
                    stroke="var(--peach)" strokeWidth={1.5} aria-hidden="true" />
                  <line x1={cx + 6} y1={cy - 6} x2={cx - 6} y2={cy + 6}
                    stroke="var(--peach)" strokeWidth={1.5} aria-hidden="true" />
                </>
              )}
            </g>
          );
        })
      )}

      {/* Layer labels */}
      {LAYER_LABELS.map((label, li) => (
        <text
          key={li}
          x={colX[li]}
          y={height - 4}
          textAnchor="middle"
          fontSize={9}
          fill="var(--text-tertiary)"
          fontFamily="var(--font-mono)"
        >
          {label}
        </text>
      ))}
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

interface DropoutViewProps {
  state: DropoutState;
  result: DropoutResult;
  setState: (s: DropoutState | ((p: DropoutState) => DropoutState)) => void;
}

export function DropoutView({ state, result, setState }: DropoutViewProps) {
  const resample = useCallback(() => {
    setState((p) => ({ ...p, seed: (p.seed + 1) % 100000 }));
  }, [setState]);

  return (
    <div className="dropout-layout">
      {/* Left: network */}
      <div className="dropout-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · effective network ({state.showMode})
        </div>

        <DropoutNetwork state={state} result={result} />

        {/* Legend */}
        <div className="dropout-legend" aria-hidden="true">
          <span className="dropout-legend-item">
            <span className="dropout-legend-dot" style={{ background: 'var(--lilac)', borderRadius: '50%' }} />
            active neuron
          </span>
          <span className="dropout-legend-item">
            <span className="dropout-legend-dot" style={{
              background: 'var(--surface-2)',
              border: '1px dashed var(--border-strong)',
              borderRadius: '50%',
            }} />
            dropped (×)
          </span>
        </div>

        {/* Stats */}
        <div className="activation-readout">
          <div className="stat-row">
            <span className="stat-label">dropped</span>
            <span className="stat-val">{result.droppedCount} / {result.totalCount}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">effective drop rate</span>
            <span className="stat-val">{(result.effectiveDropRate * 100).toFixed(1)}%</span>
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={resample}
          style={{ marginTop: 8 }}
          aria-label="Resample dropout mask"
        >
          new mask
        </button>
      </div>

      {/* Right: controls */}
      <div className="dropout-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Mode toggle */}
        <div className="activation-section">
          <label className="activation-section-label">mode</label>
          <div className="activation-chips" role="group" aria-label="training or inference mode">
            {(['training', 'inference'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`gd-chip${state.showMode === mode ? ' active' : ''}`}
                onClick={() => setState((p) => ({ ...p, showMode: mode }))}
                aria-pressed={state.showMode === mode}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Drop rate */}
        <div className="activation-section">
          <label className="activation-section-label" htmlFor="dropout-rate">
            drop rate p
            <span className="gd-param-val">{state.dropRate.toFixed(2)}</span>
          </label>
          <input
            id="dropout-rate"
            type="range"
            className="gd-slider"
            min={0}
            max={0.9}
            step={0.05}
            value={state.dropRate}
            onChange={(e) => setState((p) => ({ ...p, dropRate: Number(e.target.value) }))}
            disabled={state.showMode === 'inference'}
            aria-label={`Drop rate: ${state.dropRate.toFixed(2)}`}
          />
          <div className="gd-slider-range"><span>0</span><span>0.9</span></div>
        </div>

        {/* Formula card */}
        <div className="activation-formula-card">
          <div className="activation-formula-label">inverted dropout</div>
          <div className="activation-formula-text">
            y = (x / (1-p)) if kept, else 0
          </div>
        </div>

        {/* Info when in inference mode */}
        {state.showMode === 'inference' && (
          <div className="activation-formula-card" style={{ borderColor: 'var(--sage)', background: 'var(--sage-bg)' }}>
            <div className="activation-formula-label" style={{ color: 'var(--sage)' }}>inference mode</div>
            <div className="activation-formula-text" style={{ fontSize: 12 }}>
              Dropout disabled. All neurons active. No scaling needed.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
