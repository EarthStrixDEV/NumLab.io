'use client';

import React, { useState } from 'react';
import SortBars from '@numlab/viz/SortBars';
import type { RenderContext } from '@numlab/playground';
import type { MergeState, MergeResult } from './merge-step.playground';

type Speed = 'slow' | 'normal' | 'fast';

export default function MergeStepView({
  ctx,
}: {
  ctx: RenderContext<MergeState, MergeResult>;
}) {
  const { state, result, setState, stepForward, stepBack, isPlaying, play, pause, reset } = ctx;
  const [speed, setSpeed] = useState<Speed>('normal');

  // Color segments: left=sky, right=peach, merged=sage
  const segColors = result.segments.map((seg) => {
    if (seg.side === 'left') return 'var(--sky-bg)';
    if (seg.side === 'right') return 'var(--peach-bg)';
    return 'var(--sage-bg)';
  });

  // Derive sorted indices: if done, all. Otherwise last segment range.
  const sortedIndices = result.done
    ? result.array.map((_, i) => i)
    : [];

  // Highlight current merge segments
  const highlightIndices: number[] = [];
  if (!result.done) {
    result.segments.forEach((seg) => {
      for (let i = seg.lo; i <= seg.hi; i++) highlightIndices.push(i);
    });
  }

  return (
    <div className="merge-layout">
      {/* ── Output zone ──────────────────────────── */}
      <div className="merge-main">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · merge pass {Math.ceil(Math.log2(result.width))} of {Math.ceil(Math.log2(state.array.length))}
          </div>
          <div className="bubble-stat-pills" aria-label="statistics">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">window</span>
              <span className="bubble-stat-pill-val">{result.width}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">compares</span>
              <span className="bubble-stat-pill-val">{result.compares}</span>
            </span>
          </div>
        </div>

        <SortBars
          array={result.array}
          sortedIndices={sortedIndices}
          width={480}
          height={200}
        />

        {/* Segment bands */}
        {!result.done && (
          <div className="merge-segments" aria-label="current segments">
            {result.segments.map((seg, i) => (
              <div
                key={i}
                className="merge-segment"
                style={{ background: segColors[i] }}
                aria-label={`Segment [${seg.values.join(', ')}]`}
              >
                <span className="merge-segment-vals">
                  {seg.values.join(' ')}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Legend */}
        <div className="bubble-legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sky)' }} />
            left half
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--peach)' }} />
            right half
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sage)' }} />
            merged
          </span>
        </div>
      </div>

      {/* ── Sidebar ──────────────────────────────── */}
      <div className="merge-sidebar">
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
                setState({ array: next });
              }}
            />
          ))}
        </div>

        <div className="race-controls" aria-label="step controls">
          <button
            type="button"
            className="step-btn"
            onClick={isPlaying ? pause : play}
            aria-label={isPlaying ? 'pause' : 'play'}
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
            {isPlaying ? 'pause' : 'play'}
          </button>

          <button type="button" className="step-btn" onClick={stepForward} disabled={result.done || isPlaying}>
            step
          </button>

          <button type="button" className="step-btn" onClick={stepBack} disabled={isPlaying}>
            back
          </button>

          <button type="button" className="step-btn step-btn-reset" onClick={reset}>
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

        <div className="bubble-stats">
          <div className="stat-row">
            <span className="stat-label">merge width</span>
            <span className="stat-val">{result.width}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">passes done</span>
            <span className="stat-val">{Math.ceil(Math.log2(result.width))}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">status</span>
            <span className={`stat-val ${result.done ? 'done' : ''}`}>
              {result.done ? 'sorted' : 'merging'}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .merge-layout {
          display: flex;
          gap: 40px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .merge-main {
          flex: 1;
          min-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .merge-sidebar {
          width: 240px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .merge-segments {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }
        .merge-segment {
          border-radius: 6px;
          padding: 4px 10px;
          border: 1px solid var(--border);
          transition: background 200ms ease;
        }
        .merge-segment-vals {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text);
          font-variant-numeric: tabular-nums;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}
