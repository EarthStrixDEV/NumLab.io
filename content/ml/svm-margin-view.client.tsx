'use client';

import React, { useCallback } from 'react';
import ScatterCanvas from '@numlab/viz/ScatterCanvas';
import type { RenderContext } from '@numlab/playground';
import type { SVMState, SVMResult, SVMPoint } from './svm-margin.playground';

function fmt(n: number, d = 3): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

// Log scale for C: 0.01–100
function cToSlider(c: number): number {
  return Math.round(((Math.log10(c) - Math.log10(0.01)) / (Math.log10(100) - Math.log10(0.01))) * 100);
}
function sliderToC(v: number): number {
  return Math.pow(10, (v / 100) * (Math.log10(100) - Math.log10(0.01)) + Math.log10(0.01));
}

export default function SVMMarginView({
  ctx,
}: {
  ctx: RenderContext<SVMState, SVMResult>;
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

  // Points: class -1 = sky, class 1 = peach
  const scatterPoints = state.points.map((pt, i) => ({
    x: pt.x,
    y: pt.y,
    class: pt.label === -1 ? 0 : 1,
    // Support vectors get larger radius via special marker
    id: i,
  }));

  const [w1, w2] = result.w;
  const b = result.b;
  const wNorm = Math.sqrt(w1 * w1 + w2 * w2) || 1;

  // Decision boundary: w1*x + w2*y + b = 0  →  y = -(w1*x + b)/w2
  // Margin planes: ±1
  function evalY(x: number, offset: number): number {
    if (Math.abs(w2) < 1e-6) return 5;
    return -(w1 * x + b - offset) / w2;
  }

  function renderSVMOverlay(
    toSvgX: (x: number) => number,
    toSvgY: (y: number) => number,
  ) {
    if (!result.converged || state.points.length < 2) return null;
    const x1 = 0;
    const x2 = 10;

    // Margin fill between the two margin planes
    const yTop1 = evalY(x1, 1);
    const yTop2 = evalY(x2, 1);
    const yBot1 = evalY(x1, -1);
    const yBot2 = evalY(x2, -1);

    const marginPath = `M ${toSvgX(x1)} ${toSvgY(yTop1)} L ${toSvgX(x2)} ${toSvgY(yTop2)} L ${toSvgX(x2)} ${toSvgY(yBot2)} L ${toSvgX(x1)} ${toSvgY(yBot1)} Z`;

    // Support vector circles (highlight)
    const svCircles = result.supportVectors.map((idx) => {
      const pt = state.points[idx];
      if (!pt) return null;
      return (
        <circle
          key={idx}
          cx={toSvgX(pt.x)}
          cy={toSvgY(pt.y)}
          r={9}
          fill="none"
          stroke={pt.label === -1 ? 'var(--sky)' : 'var(--peach)'}
          strokeWidth={2}
          strokeDasharray="3 2"
        />
      );
    });

    return (
      <>
        {/* Margin band */}
        <path d={marginPath} fill="var(--lilac)" opacity={0.1} />

        {/* Margin planes (dashed) */}
        <line
          x1={toSvgX(x1)} y1={toSvgY(yTop1)}
          x2={toSvgX(x2)} y2={toSvgY(yTop2)}
          stroke="var(--lilac)" strokeWidth={1} strokeDasharray="5 3"
        />
        <line
          x1={toSvgX(x1)} y1={toSvgY(yBot1)}
          x2={toSvgX(x2)} y2={toSvgY(yBot2)}
          stroke="var(--lilac)" strokeWidth={1} strokeDasharray="5 3"
        />

        {/* Decision boundary */}
        <line
          x1={toSvgX(x1)} y1={toSvgY(evalY(x1, 0))}
          x2={toSvgX(x2)} y2={toSvgY(evalY(x2, 0))}
          stroke="var(--lilac)" strokeWidth={2.5}
        />

        {/* Support vectors */}
        {svCircles}
      </>
    );
  }

  return (
    <div className="svm-layout">
      {/* ── LEFT: Canvas ─────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · decision boundary + margin
        </div>
        <ScatterCanvas
          points={scatterPoints}
          width={460}
          height={360}
          xDomain={[0, 10]}
          yDomain={[0, 10]}
          onAddPoint={handleAddPoint}
          onDragPoint={handleDragPoint}
          renderOverlaySvg={renderSVMOverlay}
          ariaLabel={`SVM margin visualization. ${state.points.length} points.`}
        />
        <div className="ml-canvas-hint">
          placing class {state.currentClass === -1 ? '−1' : '+1'} — drag to move
        </div>
      </div>

      {/* ── RIGHT: Controls ──────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Margin display */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 4 }}>
            margin width
          </div>
          <div className="svm-margin-info">{fmt(result.margin)}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-tertiary)' }}>
            = 2 / ||w||
          </div>
        </div>

        {/* Class selector */}
        <div className="ml-section">
          <span className="ml-section-label">add class</span>
          <div className="ml-chips" role="group" aria-label="active class">
            {([-1, 1] as const).map((c) => (
              <button
                key={c}
                type="button"
                className={`ml-chip${state.currentClass === c ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, currentClass: c }))}
                aria-pressed={state.currentClass === c}
                style={state.currentClass === c ? {
                  background: c === -1 ? 'var(--sky-bg)' : 'var(--peach-bg)',
                  borderColor: c === -1 ? 'var(--sky)' : 'var(--peach)',
                } : {}}
              >
                {c === -1 ? 'class −1' : 'class +1'}
              </button>
            ))}
          </div>
        </div>

        {/* C parameter */}
        <div className="ml-section">
          <label className="ml-section-label" htmlFor="svm-c">
            soft-margin C
            <span className="ml-param-val">{state.C.toFixed(2)}</span>
          </label>
          <input
            id="svm-c"
            type="range"
            className="ml-slider"
            min={0}
            max={100}
            step={1}
            value={cToSlider(state.C)}
            onChange={(e) => setState((prev) => ({ ...prev, C: sliderToC(Number(e.target.value)) }))}
            aria-label={`C parameter: ${state.C.toFixed(2)}`}
          />
          <div className="ml-slider-range">
            <span>0.01</span>
            <span>100</span>
          </div>
        </div>

        {/* Stats */}
        <div className="ml-stats">
          <div className="ml-stat-row">
            <span className="ml-stat-label">accuracy</span>
            <span className="ml-stat-val">{(result.accuracy * 100).toFixed(1)}%</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">margin</span>
            <span className="ml-stat-val">{fmt(result.margin)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">support vecs</span>
            <span className="ml-stat-val">{result.supportVectors.length}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">||w||</span>
            <span className="ml-stat-val">{fmt(wNorm)}</span>
          </div>
        </div>

        <div className="ml-legend">
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--sky)' }} />
            class −1
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--peach)' }} />
            class +1
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--lilac)' }} />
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
