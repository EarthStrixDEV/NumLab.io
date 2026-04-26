'use client';

import React, { useCallback } from 'react';
import ScatterCanvas, { CLASS_COLORS } from '@numlab/viz/ScatterCanvas';
import type { RenderContext } from '@numlab/playground';
import type { KMeansState, KMeansResult } from './kmeans.playground';
import {
  generateBlobs,
  generateUniform,
  initKMeansPP,
  initRandom,
  assignStep,
  computeInertia,
} from './kmeans.playground';

// ─── Centroid colors per cluster ─────────────────────────────────────────────

const CENTROID_COLORS = [
  'var(--sky)',
  'var(--peach)',
  'var(--sage)',
  'var(--lilac)',
  'var(--gold)',
  'var(--text)',
];

const REGION_COLORS_RAW = [
  'var(--sky)',
  'var(--peach)',
  'var(--sage)',
  'var(--lilac)',
  'var(--gold)',
  '#888',
];

export default function KMeansView({ ctx }: { ctx: RenderContext<KMeansState, KMeansResult> }) {
  const { state, result, setState } = ctx;

  // ─── Add point on click ─────────────────────────────────────────────────

  const handleAddPoint = useCallback((pt: { x: number; y: number }) => {
    setState((prev) => ({
      ...prev,
      points: [...prev.points, { x: pt.x, y: pt.y, cluster: 0 }],
    }));
  }, [setState]);

  // ─── Preset loaders ──────────────────────────────────────────────────────

  const loadPreset = useCallback((preset: KMeansState['preset']) => {
    const pts = preset === 'uniform'
      ? generateUniform(60)
      : generateBlobs(state.k, 60);
    setState((prev) => ({ ...prev, preset, points: pts }));
  }, [setState, state.k]);

  // ─── Reset (re-init centroids) ───────────────────────────────────────────

  const handleReset = useCallback(() => {
    setState((prev) => {
      const pts = prev.points.map((p) => ({ ...p, cluster: 0 }));
      return { ...prev, points: pts };
    });
    // Force step re-init by toggling k briefly — actually just reset points
    // The step.init will re-run when state changes
  }, [setState]);

  // ─── K selector ──────────────────────────────────────────────────────────

  const handleKChange = useCallback((k: number) => {
    setState((prev) => {
      const newPts = prev.points.map((p) => ({ ...p, cluster: 0 }));
      return { ...prev, k, points: newPts };
    });
  }, [setState]);

  // ─── Derived data ────────────────────────────────────────────────────────

  const scatterPoints = result.points.map((pt) => ({
    x: pt.x,
    y: pt.y,
    class: pt.cluster,
  }));

  const centroids = result.centroids.map((c, i) => ({
    x: c.x,
    y: c.y,
    color: CENTROID_COLORS[i % CENTROID_COLORS.length],
  }));

  const regions = result.centroids.map((c, i) => ({
    cx: c.x,
    cy: c.y,
    color: REGION_COLORS_RAW[i % REGION_COLORS_RAW.length],
  }));

  const phaseLabel = result.phase === 'assign' ? 'assign' : result.phase === 'update' ? 'update centroids' : 'converged';

  return (
    <div className="km-layout">
      {/* ── LEFT: Canvas ─────────────────────────────────────────────── */}
      <div>
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · cluster assignments
        </div>
        <ScatterCanvas
          points={scatterPoints}
          width={460}
          height={360}
          xDomain={[0, 10]}
          yDomain={[0, 10]}
          onAddPoint={handleAddPoint}
          regions={regions}
          centroids={centroids}
          ariaLabel={`K-Means scatter plot. ${result.points.length} points, ${state.k} clusters.`}
        />
        <div className="ml-canvas-hint" aria-live="polite">
          {result.points.length === 0
            ? 'click to add points'
            : result.phase === 'done'
            ? `converged — ${result.step} steps · inertia ${result.inertia.toFixed(2)}`
            : `step ${result.step} · ${phaseLabel}`}
        </div>
      </div>

      {/* ── RIGHT: Controls ──────────────────────────────────────────── */}
      <div className="ml-controls">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* K selector */}
        <div className="ml-section">
          <span className="ml-section-label">clusters (K)</span>
          <div className="ml-chips" role="group" aria-label="number of clusters">
            {[2, 3, 4, 5, 6].map((k) => (
              <button
                key={k}
                type="button"
                className={`ml-chip${state.k === k ? ' active' : ''}`}
                onClick={() => handleKChange(k)}
                aria-pressed={state.k === k}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {/* Init strategy */}
        <div className="ml-section">
          <span className="ml-section-label">initialization</span>
          <div className="ml-chips" role="group" aria-label="initialization strategy">
            {(['kmeanspp', 'random'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`ml-chip${state.initStrategy === s ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, initStrategy: s }))}
                aria-pressed={state.initStrategy === s}
              >
                {s === 'kmeanspp' ? 'k-means++' : 'random'}
              </button>
            ))}
          </div>
        </div>

        {/* Dataset presets */}
        <div className="ml-section">
          <span className="ml-section-label">dataset</span>
          <div className="ml-chips" role="group" aria-label="dataset preset">
            {(['blobs', 'uniform'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={`ml-chip${state.preset === p ? ' active' : ''}`}
                onClick={() => loadPreset(p)}
                aria-pressed={state.preset === p}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="ml-section">
          <div className="ml-stats" aria-label="clustering statistics">
            <div className="ml-stat-row">
              <span className="ml-stat-label">step</span>
              <span className="ml-stat-val">{result.step}</span>
            </div>
            <div className="ml-stat-row">
              <span className="ml-stat-label">phase</span>
              <span className="ml-stat-val">{phaseLabel}</span>
            </div>
            <div className="ml-stat-row">
              <span className="ml-stat-label">inertia</span>
              <span className="ml-stat-val">{result.inertia.toFixed(3)}</span>
            </div>
            <div className="ml-stat-row">
              <span className="ml-stat-label">points</span>
              <span className="ml-stat-val">{result.points.length}</span>
            </div>
          </div>
        </div>

        {/* Centroid legend */}
        <div className="ml-section">
          <div className="ml-legend" aria-label="cluster colors">
            {result.centroids.map((c, i) => (
              <span key={i} className="ml-legend-item">
                <span
                  className="ml-legend-swatch"
                  style={{ background: CENTROID_COLORS[i % CENTROID_COLORS.length] }}
                />
                cluster {i + 1}
              </span>
            ))}
          </div>
        </div>

        {/* Clear */}
        <button
          type="button"
          className="ml-action-btn"
          style={{ color: 'var(--text-tertiary)' }}
          onClick={() => setState((prev) => ({ ...prev, points: [] }))}
        >
          clear all points
        </button>
      </div>
    </div>
  );
}
