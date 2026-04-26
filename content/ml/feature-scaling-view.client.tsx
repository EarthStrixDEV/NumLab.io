'use client';

import React from 'react';
import ScatterCanvas from '@numlab/viz/ScatterCanvas';
import Histogram from '@numlab/viz/Histogram';
import type { RenderContext } from '@numlab/playground';
import type { FSState, FSResult } from './feature-scaling.playground';

function fmt(n: number, d = 3): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

const METHOD_LABELS: Record<FSState['method'], string> = {
  none: 'original',
  minmax: 'min-max [0,1]',
  zscore: 'z-score',
  robust: 'robust',
};

export default function FeatureScalingView({
  ctx,
}: {
  ctx: RenderContext<FSState, FSResult>;
}) {
  const { state, result, setState } = ctx;

  const displayPoints = state.method === 'none' ? result.original : result.scaled;

  // Compute domain for scatter
  const xs = displayPoints.map((p) => p.x);
  const ys = displayPoints.map((p) => p.y);
  const xPad = (Math.max(...xs) - Math.min(...xs)) * 0.1 || 1;
  const yPad = (Math.max(...ys) - Math.min(...ys)) * 0.1 || 1;
  const xDomain: [number, number] = [Math.min(...xs) - xPad, Math.max(...xs) + xPad];
  const yDomain: [number, number] = [Math.min(...ys) - yPad, Math.max(...ys) + yPad];

  const xLabel = state.preset === 'income-age'
    ? (state.method === 'none' ? 'income (k)' : `income (${state.method})`)
    : 'feature X';
  const yLabel = state.preset === 'income-age'
    ? (state.method === 'none' ? 'age' : `age (${state.method})`)
    : 'feature Y';

  return (
    <div className="fs-layout">
      {/* Method selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div className="zone-label" style={{ margin: 0 }}>
          <span className="zone-dot lilac" />
          input · scaling method
        </div>
        <div className="ml-chips" role="group" aria-label="scaling method">
          {(['none', 'minmax', 'zscore', 'robust'] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={`ml-chip${state.method === m ? ' active' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, method: m }))}
              aria-pressed={state.method === m}
            >
              {METHOD_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Scatter pair */}
      <div className="fs-scatter-row">
        {/* Before */}
        <div>
          <div className="fs-panel-label">before — original scale</div>
          <ScatterCanvas
            points={result.original.map((p) => ({ x: p.x, y: p.y, class: 0 }))}
            width={220}
            height={200}
            xDomain={[
              Math.min(...result.original.map(p => p.x)) * 0.9,
              Math.max(...result.original.map(p => p.x)) * 1.05,
            ]}
            yDomain={[
              Math.min(...result.original.map(p => p.y)) * 0.9,
              Math.max(...result.original.map(p => p.y)) * 1.05,
            ]}
            ariaLabel="original data scatter"
          />
        </div>

        {/* After */}
        <div>
          <div className="fs-panel-label">
            after — {METHOD_LABELS[state.method]}
          </div>
          <ScatterCanvas
            points={displayPoints.map((p) => ({ x: p.x, y: p.y, class: 2 /* sage */ }))}
            width={220}
            height={200}
            xDomain={xDomain}
            yDomain={yDomain}
            ariaLabel={`scaled data scatter using ${state.method}`}
          />
        </div>
      </div>

      {/* Histogram pair */}
      <div className="fs-hist-row">
        <div>
          <div className="fs-panel-label">x feature distribution</div>
          <Histogram
            data={xs}
            bins={12}
            color="var(--sky)"
            width={220}
            height={100}
            xLabel={xLabel}
            ariaLabel={`histogram of x feature after ${state.method}`}
          />
          <div className="ml-stats" style={{ marginTop: 8 }}>
            <div className="ml-stat-row">
              <span className="ml-stat-label">mean</span>
              <span className="ml-stat-val">{fmt(xs.reduce((a, b) => a + b, 0) / xs.length)}</span>
            </div>
            <div className="ml-stat-row">
              <span className="ml-stat-label">std</span>
              <span className="ml-stat-val">{fmt(Math.sqrt(xs.reduce((a, b, _, arr) => {
                const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
                return a + (b - mean) ** 2;
              }, 0) / xs.length))}</span>
            </div>
          </div>
        </div>

        <div>
          <div className="fs-panel-label">y feature distribution</div>
          <Histogram
            data={ys}
            bins={12}
            color="var(--sage)"
            width={220}
            height={100}
            xLabel={yLabel}
            ariaLabel={`histogram of y feature after ${state.method}`}
          />
        </div>
      </div>

      {/* Method note */}
      {state.method !== 'none' && (
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          color: 'var(--text-secondary)',
          background: 'var(--lilac-bg)',
          border: '1px solid var(--lilac)',
          borderRadius: 'var(--radius-sm)',
          padding: '10px 14px',
        }}>
          {state.method === 'minmax' && "x' = (x - min) / (max - min)  →  range [0, 1]"}
          {state.method === 'zscore' && "x' = (x - μ) / σ  →  mean=0, std=1"}
          {state.method === 'robust' && "x' = (x - median) / IQR  →  robust to outliers"}
        </div>
      )}
    </div>
  );
}
