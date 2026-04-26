'use client';

import React, { useState, useEffect, useRef } from 'react';
import SortBars from '@numlab/viz/SortBars';
import type { RenderContext } from '@numlab/playground';
import type { QuicksortState, QuicksortResult, PivotStrategy } from './quicksort-step.playground';

const SPEED_MS = { slow: 400, normal: 150, fast: 40 } as const;
type Speed = keyof typeof SPEED_MS;

const STRATEGY_LABELS: Record<PivotStrategy, string> = {
  last: 'Last',
  first: 'First',
  median3: 'Median-of-3',
  random: 'Random',
};

export default function QuicksortStepView({
  ctx,
}: {
  ctx: RenderContext<QuicksortState, QuicksortResult>;
}) {
  const { state, result, setState, stepForward, stepBack, isPlaying, play, pause, reset } = ctx;
  const [speed, setSpeed] = useState<Speed>('normal');
  const speedRef = useRef<Speed>('normal');

  useEffect(() => { speedRef.current = speed; }, [speed]);

  // Mini recursion tree: group by depth
  const maxDepth = result.treeNodes.length > 0
    ? Math.max(...result.treeNodes.map((n) => n.depth))
    : 0;

  // Derive bar states
  const pivotBarIdx = result.pivotIndex >= 0
    ? result.array.indexOf(result.pivotIndex) // find by value (approximate for display)
    : -1;

  const leftSet = new Set(result.leftIndices);
  const rightSet = new Set(result.rightIndices);
  const sortedSet = new Set(result.sortedIndices);

  return (
    <div className="qs-layout">
      {/* ── Output zone ──────────────────────────────── */}
      <div className="qs-main">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · partition state
          </div>
          <div className="bubble-stat-pills" aria-label="statistics">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">depth</span>
              <span className="bubble-stat-pill-val">{result.depth}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">compares</span>
              <span className="bubble-stat-pill-val">{result.compares}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">swaps</span>
              <span className="bubble-stat-pill-val">{result.swaps}</span>
            </span>
          </div>
        </div>

        <SortBars
          array={result.array}
          pivotIndex={result.sortedIndices.includes(pivotBarIdx) ? undefined : pivotBarIdx >= 0 ? pivotBarIdx : undefined}
          highlightIndices={result.leftIndices}
          sortedIndices={result.sortedIndices}
          width={480}
          height={200}
        />

        {/* Legend */}
        <div className="bubble-legend" aria-label="color legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--gold)' }} />
            pivot
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--peach)' }} />
            left partition
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sage)' }} />
            sorted
          </span>
        </div>

        {/* Recursion tree mini-viz */}
        {result.treeNodes.length > 0 && (
          <div className="qs-tree" aria-label="recursion tree">
            <div className="zone-label" style={{ marginBottom: 8 }}>
              <span className="zone-dot peach" />
              recursion tree
            </div>
            <div className="qs-tree-levels">
              {Array.from({ length: maxDepth + 1 }, (_, d) => (
                <div key={d} className="qs-tree-level">
                  {result.treeNodes
                    .filter((n) => n.depth === d)
                    .map((n, i) => (
                      <span
                        key={i}
                        className={`qs-tree-node${n.active ? ' active' : ''}`}
                        aria-label={`[${n.lo}..${n.hi}]`}
                      >
                        [{n.lo}..{n.hi}]
                      </span>
                    ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Input + controls sidebar ──────────────── */}
      <div className="qs-sidebar">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · array values
        </div>
        <div className="bubble-input-row">
          {state.array.map((val, idx) => (
            <input
              key={idx}
              type="number"
              className="bubble-cell-input"
              value={val}
              min={1}
              max={99}
              aria-label={`element ${idx}`}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                const next = [...state.array];
                const parsed = parseInt(e.target.value, 10);
                next[idx] = isNaN(parsed) ? val : Math.max(1, Math.min(99, parsed));
                setState({ ...state, array: next });
              }}
            />
          ))}
        </div>

        {/* Pivot strategy */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">pivot strategy</span>
          <div className="gd-preset-chips">
            {(['last', 'first', 'median3', 'random'] as PivotStrategy[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`gd-chip${state.pivotStrategy === s ? ' active' : ''}`}
                style={{ '--active-bg': 'var(--peach-bg)', '--active-border': 'var(--peach)' } as React.CSSProperties}
                onClick={() => setState({ ...state, pivotStrategy: s })}
                aria-pressed={state.pivotStrategy === s}
              >
                {STRATEGY_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Step controls */}
        <div className="race-controls" aria-label="step controls">
          <button
            type="button"
            className="step-btn"
            onClick={isPlaying ? pause : play}
            aria-label={isPlaying ? 'pause' : result.done ? 'restart' : 'play'}
          >
            {isPlaying ? (
              <svg width={12} height={12} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <rect x={6} y={4} width={4} height={16} rx={1} />
                <rect x={14} y={4} width={4} height={16} rx={1} />
              </svg>
            ) : (
              <svg width={12} height={12} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
            {isPlaying ? 'pause' : result.done ? 'restart' : 'play'}
          </button>

          <button
            type="button"
            className="step-btn"
            onClick={stepForward}
            disabled={result.done || isPlaying}
            aria-label="step forward"
          >
            step
          </button>

          <button
            type="button"
            className="step-btn"
            onClick={stepBack}
            disabled={isPlaying}
            aria-label="step back"
          >
            back
          </button>

          <button
            type="button"
            className="step-btn step-btn-reset"
            onClick={reset}
            aria-label="reset"
          >
            reset
          </button>

          <div className="step-speed-group" aria-label="playback speed">
            {(['slow', 'normal', 'fast'] as Speed[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`step-speed-btn${speed === s ? ' active' : ''}`}
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {result.done && (
          <div className="stat-row">
            <span className="stat-label">status</span>
            <span className="stat-val" style={{ color: 'var(--sage)' }}>sorted</span>
          </div>
        )}
      </div>

      <style>{`
        .qs-layout {
          display: flex;
          gap: 40px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .qs-main {
          flex: 1;
          min-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .qs-sidebar {
          width: 240px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .qs-tree {
          border: 1px solid var(--border);
          border-radius: var(--radius);
          background: var(--surface-2);
          padding: 12px 16px;
        }
        .qs-tree-levels {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .qs-tree-level {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .qs-tree-node {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-tertiary);
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 4px 6px;
          font-variant-numeric: tabular-nums;
        }
        .qs-tree-node.active {
          color: var(--text);
          border-color: var(--peach);
          background: var(--peach-bg);
          font-weight: 600;
        }
        .gd-chip.active {
          background: var(--peach-bg);
          border-color: var(--peach);
          color: var(--text);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
