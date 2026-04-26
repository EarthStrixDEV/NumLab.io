'use client';

import React, { useCallback } from 'react';
import ScatterCanvas from '@numlab/viz/ScatterCanvas';
import type { RenderContext } from '@numlab/playground';
import type { LBState, LBResult, LBPoint } from './logistic-boundary.playground';
import { sigmoid } from './logistic-boundary.playground';

function fmt(n: number, d = 4): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

export default function LogisticBoundaryView({
  ctx,
}: {
  ctx: RenderContext<LBState, LBResult>;
}) {
  const { state, result, setState } = ctx;

  const handleAddPoint = useCallback((pt: { x: number; y: number }) => {
    setState((prev) => ({
      ...prev,
      points: [...prev.points, { x: pt.x, y: pt.y, label: prev.currentClass }],
    }));
  }, [setState]);

  const handleDragPoint = useCallback((index: number, pt: { x: number; y: number }) => {
    setState((prev) => {
      const pts = [...prev.points];
      const existing = pts[index];
      if (existing) pts[index] = { ...existing, ...pt };
      return { ...prev, points: pts };
    });
  }, [setState]);

  // Convert points to scatter format
  const scatterPoints = state.points.map((pt) => ({
    x: pt.x,
    y: pt.y,
    class: pt.label,  // 0=sky, 1=peach
  }));

  // Decision boundary line: w1*x + w2*y + b = 0  →  y = -(w1*x + b)/w2
  const [w1, w2] = result.w;
  const b = result.b;

  function renderDecisionBoundary(
    toSvgX: (x: number) => number,
    toSvgY: (y: number) => number,
  ) {
    if (!result.converged || state.points.length < 2) return null;

    if (Math.abs(w2) < 1e-6) {
      // Vertical line: x = -b/w1
      const xBound = -b / (w1 || 1);
      return (
        <line
          x1={toSvgX(xBound)}
          y1={toSvgY(0)}
          x2={toSvgX(xBound)}
          y2={toSvgY(10)}
          stroke="var(--lilac)"
          strokeWidth={2}
        />
      );
    }

    const yAtX0 = -(w1 * 0 + b) / w2;
    const yAtX10 = -(w1 * 10 + b) / w2;
    return (
      <line
        x1={toSvgX(0)}
        y1={toSvgY(yAtX0)}
        x2={toSvgX(10)}
        y2={toSvgY(yAtX10)}
        stroke="var(--lilac)"
        strokeWidth={2}
      />
    );
  }

  // Probability heatmap overlay (coarse grid, opacity layer)
  function renderProbGrid(
    toSvgX: (x: number) => number,
    toSvgY: (y: number) => number,
  ) {
    if (!result.converged || state.points.length < 2) return null;
    const COLS = 30;
    const ROWS = 25;
    const dx = 10 / COLS;
    const dy = 10 / ROWS;
    const rects: React.ReactElement[] = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const xVal = col * dx;
        const yVal = row * dy;
        const z = w1 * xVal + w2 * yVal + b;
        const p = sigmoid(z);
        // class 0 = sky (p low), class 1 = peach (p high)
        const color = p < 0.5 ? 'var(--sky)' : 'var(--peach)';
        const alpha = Math.abs(p - 0.5) * 0.5;
        rects.push(
          <rect
            key={`${row}-${col}`}
            x={toSvgX(xVal)}
            y={toSvgY(yVal + dy)}
            width={toSvgX(xVal + dx) - toSvgX(xVal) + 1}
            height={toSvgY(yVal) - toSvgY(yVal + dy) + 1}
            fill={color}
            opacity={alpha}
          />
        );
      }
    }
    return <>{rects}</>;
  }

  return (
    <div className="lb-layout">
      {/* ── LEFT: Canvas ─────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · decision boundary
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
              {renderProbGrid(toSvgX, toSvgY)}
              {renderDecisionBoundary(toSvgX, toSvgY)}
            </>
          )}
          ariaLabel={`Logistic boundary scatter. ${state.points.length} points.`}
        />
        <div className="ml-canvas-hint">
          placing class {state.currentClass} points — click to add, drag to move
        </div>
      </div>

      {/* ── RIGHT: Controls ──────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Class selector */}
        <div className="ml-section">
          <span className="ml-section-label">add class</span>
          <div className="ml-chips" role="group" aria-label="active class for new points">
            {([0, 1] as const).map((c) => (
              <button
                key={c}
                type="button"
                className={`ml-chip${state.currentClass === c ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, currentClass: c }))}
                aria-pressed={state.currentClass === c}
                style={state.currentClass === c ? {
                  background: c === 0 ? 'var(--sky-bg)' : 'var(--peach-bg)',
                  borderColor: c === 0 ? 'var(--sky)' : 'var(--peach)',
                } : {}}
              >
                class {c}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="ml-stats" aria-label="model statistics">
          <div className="ml-stat-row">
            <span className="ml-stat-label">accuracy</span>
            <span className="ml-stat-val">{(result.accuracy * 100).toFixed(1)}%</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">w₁</span>
            <span className="ml-stat-val">{fmt(w1, 3)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">w₂</span>
            <span className="ml-stat-val">{fmt(w2, 3)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">bias b</span>
            <span className="ml-stat-val">{fmt(b, 3)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">points</span>
            <span className="ml-stat-val">{state.points.length}</span>
          </div>
        </div>

        <div className="ml-legend">
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--sky)' }} />
            class 0
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--peach)' }} />
            class 1
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--lilac)', borderRadius: 0 }} />
            boundary
          </span>
        </div>

        <button
          type="button"
          className="ml-action-btn"
          onClick={() => setState((prev) => ({ ...prev, points: [] }))}
          style={{ color: 'var(--text-tertiary)' }}
        >
          clear points
        </button>
      </div>
    </div>
  );
}
