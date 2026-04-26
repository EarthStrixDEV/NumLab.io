'use client';

import React, { useCallback } from 'react';
import ScatterCanvas from '@numlab/viz/ScatterCanvas';
import type { RenderContext } from '@numlab/playground';
import type { DTState, DTResult } from './decision-tree.playground';
import { gini, findBestSplit } from './decision-tree.playground';

function fmt(n: number, d = 4): string {
  return isFinite(n) ? n.toFixed(d) : '—';
}

export default function DecisionTreeView({
  ctx,
}: {
  ctx: RenderContext<DTState, DTResult>;
}) {
  const { state, result, setState } = ctx;

  const handleAddPoint = useCallback((pt: { x: number; y: number }) => {
    setState((prev) => ({
      ...prev,
      points: [...prev.points, { x: pt.x, y: pt.y, label: prev.currentClass }],
    }));
  }, [setState]);

  const scatterPoints = state.points.map((p) => ({
    x: p.x,
    y: p.y,
    class: p.label,
  }));

  // Render split lines
  function renderSplits(
    toSvgX: (x: number) => number,
    toSvgY: (y: number) => number,
  ) {
    const colors = ['var(--lilac)', 'var(--gold)', 'var(--sage)', 'var(--peach)'];
    return (
      <>
        {result.splits.map((s, i) => {
          const color = colors[i % colors.length] ?? 'var(--text)';
          if (s.feature === 'x') {
            const sx = toSvgX(s.threshold);
            return (
              <line
                key={i}
                x1={sx} y1={toSvgY(0)}
                x2={sx} y2={toSvgY(10)}
                stroke={color}
                strokeWidth={1.5}
                strokeDasharray={i === 0 ? undefined : '5 3'}
              />
            );
          } else {
            const sy = toSvgY(s.threshold);
            return (
              <line
                key={i}
                x1={toSvgX(0)} y1={sy}
                x2={toSvgX(10)} y2={sy}
                stroke={color}
                strokeWidth={1.5}
                strokeDasharray={i === 0 ? undefined : '5 3'}
              />
            );
          }
        })}

        {/* Best split preview (dashed) */}
        {result.bestSplit && result.splits.length < result.maxDepth && (
          <>
            {result.bestSplit.feature === 'x' ? (
              <line
                x1={toSvgX(result.bestSplit.threshold)}
                y1={toSvgY(0)}
                x2={toSvgX(result.bestSplit.threshold)}
                y2={toSvgY(10)}
                stroke="var(--sky)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                opacity={0.6}
              />
            ) : (
              <line
                x1={toSvgX(0)}
                y1={toSvgY(result.bestSplit.threshold)}
                x2={toSvgX(10)}
                y2={toSvgY(result.bestSplit.threshold)}
                stroke="var(--sky)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                opacity={0.6}
              />
            )}
          </>
        )}
      </>
    );
  }

  const overallGini = gini(state.points);
  const isDone = result.splits.length >= result.maxDepth || !result.bestSplit;

  return (
    <div className="dt-layout">
      {/* ── LEFT: Canvas ─────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · decision regions
        </div>
        <ScatterCanvas
          points={scatterPoints}
          width={460}
          height={360}
          xDomain={[0, 10]}
          yDomain={[0, 10]}
          onAddPoint={handleAddPoint}
          renderOverlaySvg={renderSplits}
          ariaLabel={`Decision tree scatter. ${state.points.length} points, ${result.splits.length} splits.`}
        />
        <div className="ml-canvas-hint" aria-live="polite">
          {isDone
            ? `done — ${result.splits.length} splits`
            : `step ${result.step} · next: split on ${result.bestSplit?.feature ?? '?'} at ${fmt(result.bestSplit?.threshold ?? 0, 2)}`}
        </div>
      </div>

      {/* ── RIGHT: Controls ──────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · class selection
        </div>

        <div className="ml-section">
          <span className="ml-section-label">add class</span>
          <div className="ml-chips" role="group" aria-label="active class">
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

        {/* Gini stats */}
        <div className="ml-stats" aria-label="Gini impurity statistics">
          <div className="ml-stat-row">
            <span className="ml-stat-label">overall Gini</span>
            <span className="ml-stat-val">{fmt(overallGini)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">after split</span>
            <span className="ml-stat-val">{fmt(result.bestGini)}</span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">gain</span>
            <span className="ml-stat-val"
              style={{ color: overallGini - result.bestGini > 0 ? 'var(--sage)' : 'var(--text-tertiary)' }}
            >
              {fmt(overallGini - result.bestGini)}
            </span>
          </div>
          <div className="ml-stat-row">
            <span className="ml-stat-label">splits applied</span>
            <span className="ml-stat-val">{result.splits.length} / {result.maxDepth}</span>
          </div>
        </div>

        {/* Best split info */}
        {result.bestSplit && (
          <div className="ml-section">
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: 'var(--text-secondary)',
              background: 'var(--sky-bg)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              border: '1px solid var(--sky)',
            }}>
              best split: {result.bestSplit.feature} &lt;= {fmt(result.bestSplit.threshold, 2)}
            </div>
          </div>
        )}

        <div className="ml-legend">
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--sky)', borderRadius: 0, height: 2, width: 12 }} />
            next split
          </span>
          <span className="ml-legend-item">
            <span className="ml-legend-swatch" style={{ background: 'var(--lilac)', borderRadius: 0, height: 2, width: 12 }} />
            applied splits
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
