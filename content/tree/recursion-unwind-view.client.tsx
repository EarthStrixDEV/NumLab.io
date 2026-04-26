'use client';

import React, { useState } from 'react';
import CallStack from '@numlab/viz/CallStack';
import type { RenderContext } from '@numlab/playground';
import type { RecursionState, RecursionResult, FunctionName, FrameStatus } from './recursion-unwind.playground';
import type { StackFrame } from '@numlab/viz/CallStack';

type Speed = 'slow' | 'normal' | 'fast';

const FN_LABELS: Record<FunctionName, string> = {
  factorial: 'factorial(n)',
  fibonacci: 'fibonacci(n)',
  'binary-search': 'bsearch(lo, hi)',
};

const N_LIMITS: Record<FunctionName, [number, number]> = {
  factorial: [1, 8],
  fibonacci: [1, 6],
  'binary-search': [4, 10],
};

function frameStatusToStackState(s: FrameStatus): StackFrame['state'] {
  if (s === 'active') return 'active';
  if (s === 'returned') return 'returned';
  return 'pending';
}

export default function RecursionUnwindView({
  ctx,
}: {
  ctx: RenderContext<RecursionState, RecursionResult>;
}) {
  const { state, result, setState, stepForward, stepBack, isPlaying, play, pause, reset } = ctx;
  const [speed, setSpeed] = useState<Speed>('normal');

  const stackFrames: StackFrame[] = result.frames.map((f) => ({
    id: f.id,
    label: f.label,
    args: f.args,
    returnVal: f.returnVal,
    state: frameStatusToStackState(f.status),
  }));

  const [nMin, nMax] = N_LIMITS[state.fnName];

  return (
    <div className="rec-layout">
      {/* ── Call stack viz ─────────────────────────── */}
      <div className="rec-main">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · call stack · {result.frames.length} frame{result.frames.length !== 1 ? 's' : ''}
          </div>
          <div className="bubble-stat-pills">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">step</span>
              <span className="bubble-stat-pill-val">{result.step}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">total</span>
              <span className="bubble-stat-pill-val">{result.totalSteps}</span>
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <CallStack frames={stackFrames} maxVisible={8} width={300} />

          {/* Return value flow */}
          {result.finalResult !== null && (
            <div
              style={{
                padding: '16px 20px',
                background: 'var(--sage-bg)',
                border: '1.5px solid var(--sage)',
                borderRadius: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                alignSelf: 'center',
              }}
              aria-live="polite"
              aria-label={`Final result: ${result.finalResult}`}
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-tertiary)' }}>
                {FN_LABELS[state.fnName].replace('n', String(state.n))} =
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: '700', color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>
                {result.finalResult}
              </span>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="bubble-legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--gold)' }} />
            active frame
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sky)' }} />
            pending frame
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sage)' }} />
            returned
          </span>
        </div>
      </div>

      {/* ── Sidebar ──────────────────────────────── */}
      <div className="rec-sidebar">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · function
        </div>

        {/* Function selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">function</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {(['factorial', 'fibonacci', 'binary-search'] as FunctionName[]).map((fn) => (
              <button
                key={fn}
                type="button"
                className={`gd-chip${state.fnName === fn ? ' active rec-chip-active' : ''}`}
                style={{ textAlign: 'left' }}
                onClick={() => setState({ fnName: fn, n: Math.min(state.n, N_LIMITS[fn][1]) })}
                aria-pressed={state.fnName === fn}
              >
                {FN_LABELS[fn]}
              </button>
            ))}
          </div>
        </div>

        {/* n slider */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">n =</span>
            <span className="stat-val">{state.n}</span>
          </div>
          <input
            type="range"
            min={nMin}
            max={nMax}
            value={state.n}
            className="gd-slider"
            style={{ accentColor: 'var(--peach)' }}
            onChange={(e) => setState({ ...state, n: parseInt(e.target.value, 10) })}
            aria-label={`n value, current: ${state.n}`}
          />
          <div className="gd-slider-range">
            <span>{nMin}</span>
            <span>{nMax}</span>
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

        {/* Progress */}
        <div className="bubble-stats">
          <div className="stat-row">
            <span className="stat-label">frame depth</span>
            <span className="stat-val">{result.frames.length}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">status</span>
            <span className={`stat-val${result.done ? ' done' : ''}`}>
              {result.done ? (result.finalResult ? 'complete' : 'unwound') : 'running'}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .rec-layout {
          display: flex;
          gap: 40px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .rec-main {
          flex: 1;
          min-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .rec-sidebar {
          width: 240px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .rec-chip-active {
          background: var(--peach-bg);
          border-color: var(--peach);
          color: var(--text);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
