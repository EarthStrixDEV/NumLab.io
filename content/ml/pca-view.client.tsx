'use client';

import React, { useCallback } from 'react';
import ScatterCanvas from '@numlab/viz/ScatterCanvas';
import type { RenderContext } from '@numlab/playground';
import type { PCAState, PCAResult } from './pca.playground';
import { makePreset } from './pca.playground';

function fmt(n: number, d = 3): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

export default function PCAView({ ctx }: { ctx: RenderContext<PCAState, PCAResult> }) {
  const { state, result, setState } = ctx;

  const handleAddPoint = useCallback((pt: { x: number; y: number }) => {
    setState((prev) => ({
      ...prev,
      points: [...prev.points, pt],
      preset: 'custom',
    }));
  }, [setState]);

  const handleDragPoint = useCallback((index: number, pt: { x: number; y: number }) => {
    setState((prev) => {
      const pts = [...prev.points];
      pts[index] = pt;
      return { ...prev, points: pts, preset: 'custom' };
    });
  }, [setState]);

  const scatterPoints = state.points.map((p) => ({ x: p.x, y: p.y, class: 0 }));

  // Eigenvector arrows + projection lines
  function renderPCAOverlay(
    toSvgX: (x: number) => number,
    toSvgY: (y: number) => number,
  ) {
    const [mx, my] = result.mean;
    const pc1 = result.pc1;
    const pc2 = result.pc2;
    const scale1 = Math.sqrt(result.eigenvalue1) * 1.5;
    const scale2 = Math.sqrt(result.eigenvalue2) * 1.5;

    const cx = toSvgX(mx);
    const cy = toSvgY(my);

    // Projection lines from points to PC1
    const projLines = state.points.map((pt, i) => {
      const proj = result.projections[i];
      if (!proj) return null;
      return (
        <line
          key={i}
          x1={toSvgX(pt.x)}
          y1={toSvgY(pt.y)}
          x2={toSvgX(proj.x)}
          y2={toSvgY(proj.y)}
          stroke="var(--sky)"
          strokeWidth={1}
          strokeDasharray="3 2"
          opacity={0.4}
        />
      );
    });

    return (
      <>
        {projLines}

        {/* PC1 arrow */}
        {result.eigenvalue1 > 0.001 && (
          <line
            x1={cx - pc1[0] * toSvgX(scale1) + toSvgX(0)}
            y1={cy + pc1[1] * (toSvgY(scale1) - toSvgY(0))}
            x2={cx + pc1[0] * (toSvgX(scale1) - toSvgX(0))}
            y2={cy - pc1[1] * (toSvgY(scale1) - toSvgY(0))}
            stroke="var(--lilac)"
            strokeWidth={2.5}
            markerEnd="url(#arrow-lilac)"
          />
        )}

        {/* PC2 arrow */}
        {result.eigenvalue2 > 0.001 && (
          <line
            x1={cx - pc2[0] * (toSvgX(scale2) - toSvgX(0))}
            y1={cy + pc2[1] * (toSvgY(scale2) - toSvgY(0))}
            x2={cx + pc2[0] * (toSvgX(scale2) - toSvgX(0))}
            y2={cy - pc2[1] * (toSvgY(scale2) - toSvgY(0))}
            stroke="var(--peach)"
            strokeWidth={2}
            markerEnd="url(#arrow-peach)"
            strokeDasharray="5 3"
          />
        )}

        {/* Centroid */}
        <circle cx={cx} cy={cy} r={4} fill="var(--text)" opacity={0.4} />

        {/* Arrow markers */}
        <defs>
          <marker id="arrow-lilac" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--lilac)" />
          </marker>
          <marker id="arrow-peach" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
        </defs>
      </>
    );
  }

  return (
    <div className="pca-layout">
      {/* ── LEFT: Canvas ─────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · principal components
        </div>
        <ScatterCanvas
          points={scatterPoints}
          width={460}
          height={360}
          xDomain={[0, 10]}
          yDomain={[0, 10]}
          onAddPoint={handleAddPoint}
          onDragPoint={handleDragPoint}
          renderOverlaySvg={renderPCAOverlay}
          ariaLabel={`PCA scatter plot. ${state.points.length} data points.`}
        />
        <div className="ml-canvas-hint">
          click to add points · drag to reshape cloud
        </div>
      </div>

      {/* ── RIGHT: Controls ──────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · analysis
        </div>

        {/* Preset selector */}
        <div className="ml-section">
          <span className="ml-section-label">preset shape</span>
          <div className="ml-chips" role="group" aria-label="data preset">
            {(['diagonal', 'horizontal', 'circular'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={`ml-chip${state.preset === p ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, points: makePreset(p), preset: p }))}
                aria-pressed={state.preset === p}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Variance bars */}
        <div className="ml-section">
          <span className="ml-section-label">explained variance</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* PC1 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--lilac)' }}>PC1</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-tertiary)', fontVariantNumeric: 'tabular-nums' }}>
                  {(result.varianceRatio1 * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${result.varianceRatio1 * 100}%`,
                  background: 'var(--lilac)',
                  borderRadius: 999,
                  transition: 'width var(--duration-base) var(--ease-out)',
                }} />
              </div>
            </div>
            {/* PC2 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--peach)' }}>PC2</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-tertiary)', fontVariantNumeric: 'tabular-nums' }}>
                  {(result.varianceRatio2 * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${result.varianceRatio2 * 100}%`,
                  background: 'var(--peach)',
                  borderRadius: 999,
                  transition: 'width var(--duration-base) var(--ease-out)',
                }} />
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="ml-stats" aria-label="PCA statistics">
          <div className="ml-stat-row">
            <span className="ml-stat-label">λ₁ (PC1)</span>
            <span className="ml-stat-val">{fmt(result.eigenvalue1)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">λ₂ (PC2)</span>
            <span className="ml-stat-val">{fmt(result.eigenvalue2)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">PC1 direction</span>
            <span className="ml-stat-val">({fmt(result.pc1[0], 2)}, {fmt(result.pc1[1], 2)})</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">points</span>
            <span className="ml-stat-val">{state.points.length}</span>
          </div>
        </div>

        <div className="ml-legend">
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--lilac)' }} />
            PC1 (max variance)
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--peach)' }} />
            PC2
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--sky)', borderRadius: 0, height: 2, width: 12 }} />
            projections
          </span>
        </div>

        <button
          type="button"
          className="ml-action-btn"
          onClick={() => setState((prev) => ({ ...prev, points: [], preset: 'custom' }))}
          style={{ color: 'var(--text-tertiary)' }}
        >
          clear points
        </button>
      </div>
    </div>
  );
}
