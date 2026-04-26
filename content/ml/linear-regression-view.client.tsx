'use client';

import React, { useCallback } from 'react';
import ScatterCanvas from '@numlab/viz/ScatterCanvas';
import type { RenderContext } from '@numlab/playground';
import type { LRState, LRResult } from './linear-regression.playground';

function fmt(n: number, d = 4): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

export default function LinearRegressionView({
  ctx,
}: {
  ctx: RenderContext<LRState, LRResult>;
}) {
  const { state, result, setState } = ctx;

  const handleAddPoint = useCallback((pt: { x: number; y: number }) => {
    setState((prev) => ({ ...prev, points: [...prev.points, pt] }));
  }, [setState]);

  const handleDragPoint = useCallback((index: number, pt: { x: number; y: number }) => {
    setState((prev) => {
      const pts = [...prev.points];
      pts[index] = pt;
      return { ...prev, points: pts };
    });
  }, [setState]);

  const handleClear = useCallback(() => {
    setState((prev) => ({ ...prev, points: [] }));
  }, [setState]);

  // Render best-fit line as overlay
  const { slope, intercept } = result;

  function renderLine(
    toSvgX: (x: number) => number,
    toSvgY: (y: number) => number,
  ) {
    if (state.points.length < 2) return null;
    const x1 = 0;
    const x2 = 10;
    const y1 = slope * x1 + intercept;
    const y2 = slope * x2 + intercept;
    return (
      <line
        x1={toSvgX(x1)}
        y1={toSvgY(y1)}
        x2={toSvgX(x2)}
        y2={toSvgY(y2)}
        stroke="var(--sky)"
        strokeWidth={2}
      />
    );
  }

  // Residual lines
  function renderResiduals(
    toSvgX: (x: number) => number,
    toSvgY: (y: number) => number,
  ) {
    if (state.points.length < 2) return null;
    return (
      <>
        {state.points.map((pt, i) => {
          const yHat = slope * pt.x + intercept;
          return (
            <line
              key={i}
              x1={toSvgX(pt.x)}
              y1={toSvgY(pt.y)}
              x2={toSvgX(pt.x)}
              y2={toSvgY(yHat)}
              stroke="var(--peach)"
              strokeWidth={1}
              strokeDasharray="3 2"
              opacity={0.7}
            />
          );
        })}
      </>
    );
  }

  const scatterPoints = state.points.map((pt) => ({
    x: pt.x,
    y: pt.y,
    class: 0,
  }));

  return (
    <div className="lr-layout">
      {/* ── LEFT: Canvas ─────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot sky" />
          output · best-fit line
        </div>
        <ScatterCanvas
          points={scatterPoints}
          width={460}
          height={360}
          xDomain={[0, 10]}
          yDomain={[0, 10]}
          onAddPoint={handleAddPoint}
          onDragPoint={handleDragPoint}
          renderOverlaySvg={(toSvgX, toSvgY) => (
            <>
              {renderResiduals(toSvgX, toSvgY)}
              {renderLine(toSvgX, toSvgY)}
            </>
          )}
          ariaLabel={`Linear regression scatter plot. ${state.points.length} data points.`}
        />
        <div className="ml-canvas-hint">
          {state.points.length < 2
            ? 'click to add points, drag to move'
            : 'drag points · click to add more'}
        </div>
      </div>

      {/* ── RIGHT: Stats ──────────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot sky" />
          output · fit statistics
        </div>

        <div className="ml-stats" aria-label="regression statistics">
          <div className="ml-stat-row">
            <span className="ml-stat-label">slope (β₁)</span>
            <span className="ml-stat-val">{fmt(result.slope)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">intercept (β₀)</span>
            <span className="ml-stat-val">{fmt(result.intercept)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">R²</span>
            <span className="ml-stat-val">{fmt(result.rSquared)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">MSE</span>
            <span className="ml-stat-val">{fmt(result.mse)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">points</span>
            <span className="ml-stat-val">{state.points.length}</span>
          </div>
        </div>

        <div className="ml-section">
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: 'var(--text-secondary)',
              background: 'var(--surface-2)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              lineHeight: 1.6,
            }}
          >
            y = {fmt(result.slope, 3)}x + {fmt(result.intercept, 3)}
          </div>
        </div>

        <div className="ml-legend">
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--sky)' }} />
            best-fit line
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--peach)' }} />
            residuals
          </span>
        </div>

        <button
          type="button"
          className="ml-action-btn"
          onClick={handleClear}
          style={{ color: 'var(--text-tertiary)' }}
        >
          clear points
        </button>
      </div>
    </div>
  );
}
