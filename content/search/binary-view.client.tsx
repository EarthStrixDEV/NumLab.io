'use client';

import React, { useState } from 'react';
import ArrayBlocks from '@numlab/viz/ArrayBlocks';
import type { RenderContext } from '@numlab/playground';
import type { BinaryState, BinaryResult } from './binary.playground';
import type { ArrayBlock } from '@numlab/viz/ArrayBlocks';

type Speed = 'slow' | 'normal' | 'fast';

export default function BinarySearchView({
  ctx,
}: {
  ctx: RenderContext<BinaryState, BinaryResult>;
}) {
  const { state, result, setState, stepForward, stepBack, isPlaying, play, pause, reset } = ctx;
  const [speed, setSpeed] = useState<Speed>('normal');

  // Build block states
  const blocks: ArrayBlock[] = result.array.map((val, idx) => {
    let blockState: ArrayBlock['state'] = 'default';
    if (result.done && result.foundAt === idx) {
      blockState = 'found';
    } else if (idx < result.lo || idx > result.hi) {
      blockState = 'eliminated';
    } else if (idx === result.mid && !result.done) {
      blockState = 'mid';
    } else if (idx >= result.lo && idx <= result.hi) {
      blockState = 'active';
    }
    return { value: val, index: idx, state: blockState };
  });

  const randomTarget = () => {
    const arr = [...result.array];
    const pick = arr[Math.floor(Math.random() * arr.length)];
    setState({ ...state, target: pick });
  };

  return (
    <div className="binary-layout">
      {/* ── Output zone ──────────────────────────── */}
      <div className="binary-main">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · search window [lo={result.lo} .. hi={result.hi}]
          </div>
          <div className="bubble-stat-pills">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">compares</span>
              <span className="bubble-stat-pill-val">{result.compares}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">max</span>
              <span className="bubble-stat-pill-val">log₂({result.array.length}) = {result.maxSteps}</span>
            </span>
          </div>
        </div>

        <ArrayBlocks blocks={blocks} width={560} />

        {/* Legend */}
        <div className="bubble-legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--gold)' }} />
            mid
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sky)' }} />
            active window
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }} />
            eliminated
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sage)' }} />
            found
          </span>
        </div>

        {/* Step log */}
        {result.log.length > 0 && (
          <div className="binary-log" aria-label="search log">
            <div className="zone-label" style={{ marginBottom: 8 }}>
              <span className="zone-dot peach" />
              search log
            </div>
            {result.log.map((entry, i) => (
              <div key={i} className="binary-log-entry">
                <span className="binary-log-step">#{i + 1}</span>
                <span className="binary-log-text">
                  mid[{entry.mid}]={entry.midVal} →{' '}
                  {entry.action === 'found' ? (
                    <span style={{ color: 'var(--sage)', fontWeight: 700 }}>found</span>
                  ) : entry.action === 'go-right' ? (
                    <span style={{ color: 'var(--sky)' }}>go right ({entry.midVal} &lt; {state.target})</span>
                  ) : (
                    <span style={{ color: 'var(--peach)' }}>go left ({entry.midVal} &gt; {state.target})</span>
                  )}
                </span>
              </div>
            ))}
            {result.done && result.foundAt === -1 && (
              <div className="binary-log-entry">
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--peach)', fontWeight: 600 }}>
                  {state.target} not in array
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Sidebar ──────────────────────────────── */}
      <div className="binary-sidebar">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · target
        </div>

        {/* Target input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label className="stat-label" htmlFor="binary-target">search target</label>
          <input
            id="binary-target"
            type="number"
            className="bubble-cell-input"
            style={{ width: 80, fontSize: '20px', fontWeight: '700' }}
            value={state.target}
            aria-label="search target"
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              if (!isNaN(parsed)) setState({ ...state, target: parsed });
            }}
          />
          <button type="button" className="step-btn" onClick={randomTarget}>
            random target
          </button>
        </div>

        {/* Array values */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">array values (sorted auto)</span>
          <div className="bubble-input-row">
            {state.array.map((val, idx) => (
              <input
                key={idx}
                type="number"
                className="bubble-cell-input"
                value={val}
                aria-label={`element ${idx}`}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const next = [...state.array];
                  const parsed = parseInt(e.target.value, 10);
                  next[idx] = isNaN(parsed) ? val : parsed;
                  setState({ ...state, array: next });
                }}
              />
            ))}
          </div>
        </div>

        {/* Step controls */}
        <div className="race-controls">
          <button type="button" className="step-btn" onClick={isPlaying ? pause : play}>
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
          <button type="button" className="step-btn" onClick={stepForward} disabled={result.done || isPlaying}>step</button>
          <button type="button" className="step-btn" onClick={stepBack} disabled={isPlaying}>back</button>
          <button type="button" className="step-btn step-btn-reset" onClick={reset}>reset</button>
        </div>

        <div className="step-speed-group">
          {(['slow', 'normal', 'fast'] as Speed[]).map((s) => (
            <button key={s} type="button" className={`step-speed-btn${speed === s ? ' active' : ''}`} onClick={() => setSpeed(s)} aria-pressed={speed === s}>{s}</button>
          ))}
        </div>

        <div className="bubble-stats">
          <div className="stat-row">
            <span className="stat-label">target</span>
            <span className="stat-val">{state.target}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">result</span>
            <span className={`stat-val${result.done ? (result.foundAt >= 0 ? ' done' : '') : ''}`}
              style={{ color: result.done ? (result.foundAt >= 0 ? 'var(--sage)' : 'var(--peach)') : undefined }}>
              {!result.done ? 'searching' : result.foundAt >= 0 ? `found @ [${result.foundAt}]` : 'not found'}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .binary-layout {
          display: flex;
          gap: 40px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .binary-main {
          flex: 1;
          min-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .binary-sidebar {
          width: 240px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .binary-log {
          border: 1px solid var(--border);
          border-radius: var(--radius);
          background: var(--surface-2);
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .binary-log-entry {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }
        .binary-log-step {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-tertiary);
          font-variant-numeric: tabular-nums;
          min-width: 20px;
        }
        .binary-log-text {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  );
}
