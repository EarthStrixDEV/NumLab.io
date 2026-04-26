'use client';

import React, { useState, useCallback } from 'react';
import GridCanvas from '@numlab/viz/GridCanvas';
import type { RenderContext } from '@numlab/playground';
import type { AstarState, AstarResult, HeuristicType } from './astar.playground';
import { initAstarResult } from './astar.playground';
import type { CellState } from '@numlab/viz/GridCanvas';

type Speed = 'slow' | 'normal' | 'fast';
type PaintMode = 'wall' | 'start' | 'end';

function rcToIdx(r: number, c: number, cols: number) { return r * cols + c; }
function idxToRC(idx: number, cols: number): [number, number] { return [Math.floor(idx / cols), idx % cols]; }

function generateMaze(rows: number, cols: number): number[] {
  // Simple random walls — 25% density
  const walls: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() < 0.25) {
        walls.push(rcToIdx(r, c, cols));
      }
    }
  }
  return walls;
}

const HEURISTIC_LABELS: Record<HeuristicType, string> = {
  manhattan: 'Manhattan',
  euclidean: 'Euclidean',
  zero: 'Zero (Dijkstra)',
};

export default function AstarView({
  ctx,
}: {
  ctx: RenderContext<AstarState, AstarResult>;
}) {
  const { state, result, setState, stepForward, stepBack, isPlaying, play, pause, reset } = ctx;
  const [speed, setSpeed] = useState<Speed>('normal');
  const [paintMode, setPaintMode] = useState<PaintMode>('wall');

  const { rows, cols } = state;
  const wallSet = new Set(state.walls);
  const openSet = new Set(result.open);
  const closedSet = new Set(result.closed);
  const pathSet = new Set(result.path);

  // Build cell grid
  const cells = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      const idx = rcToIdx(r, c, cols);
      let cellState: CellState = 'empty';
      if (idx === state.startIdx) cellState = 'start';
      else if (idx === state.endIdx) cellState = 'end';
      else if (wallSet.has(idx)) cellState = 'wall';
      else if (pathSet.has(idx)) cellState = 'path';
      else if (closedSet.has(idx)) cellState = 'closed';
      else if (openSet.has(idx)) cellState = 'open';

      const cost = result.costs[idx];
      return {
        row: r,
        col: c,
        state: cellState,
        g: cost?.g,
        h: cost?.h,
        f: cost?.f,
      };
    })
  );

  const handleCellToggle = useCallback(
    (r: number, c: number, mode: 'wall' | 'start' | 'end') => {
      const idx = rcToIdx(r, c, cols);
      if (mode === 'wall') {
        const newWalls = wallSet.has(idx)
          ? state.walls.filter((w) => w !== idx)
          : [...state.walls, idx];
        setState({ ...state, walls: newWalls });
      } else if (mode === 'start') {
        if (idx !== state.endIdx && !wallSet.has(idx)) setState({ ...state, startIdx: idx });
      } else {
        if (idx !== state.startIdx && !wallSet.has(idx)) setState({ ...state, endIdx: idx });
      }
    },
    [state, setState, cols, wallSet]
  );

  const [hoverCell, setHoverCell] = useState<number | null>(null);
  const hoveredCost = hoverCell !== null ? result.costs[hoverCell] : null;

  return (
    <div className="astar-layout">
      {/* ── Grid canvas ────────────────────────────── */}
      <div className="astar-main">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · pathfinding grid
          </div>
          <div className="bubble-stat-pills">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">open</span>
              <span className="bubble-stat-pill-val">{result.open.length}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">closed</span>
              <span className="bubble-stat-pill-val">{result.closed.length}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">steps</span>
              <span className="bubble-stat-pill-val">{result.step}</span>
            </span>
          </div>
        </div>

        <GridCanvas
          rows={rows}
          cols={cols}
          cells={cells}
          onCellToggle={handleCellToggle}
          paintMode={paintMode}
          cellSize={24}
          showCosts={false}
        />

        {/* Legend */}
        <div className="bubble-legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sky)' }} />
            open set
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sage)' }} />
            closed set
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--gold)' }} />
            path
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--text)' }} />
            wall
          </span>
        </div>

        {result.done && (
          <div
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${result.found ? 'var(--sage)' : 'var(--peach)'}`,
              background: result.found ? 'var(--sage-bg)' : 'var(--peach-bg)',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              color: 'var(--text)',
              fontWeight: 600,
            }}
          >
            {result.found
              ? `Path found — ${result.path.length - 1} steps`
              : 'No path found'}
          </div>
        )}
      </div>

      {/* ── Sidebar ──────────────────────────────────── */}
      <div className="astar-sidebar">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · controls
        </div>

        {/* Paint mode */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">paint mode</span>
          <div className="gd-preset-chips">
            {(['wall', 'start', 'end'] as PaintMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`gd-chip${paintMode === m ? ' active astar-chip-active' : ''}`}
                onClick={() => setPaintMode(m)}
                aria-pressed={paintMode === m}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Heuristic */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">heuristic</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {(['manhattan', 'euclidean', 'zero'] as HeuristicType[]).map((h) => (
              <button
                key={h}
                type="button"
                className={`gd-chip${state.heuristic === h ? ' active astar-chip-active' : ''}`}
                onClick={() => setState({ ...state, heuristic: h })}
                aria-pressed={state.heuristic === h}
                style={{ textAlign: 'left' }}
              >
                {HEURISTIC_LABELS[h]}
              </button>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">grid</span>
          <button
            type="button"
            className="step-btn"
            onClick={() => setState({ ...state, walls: [] })}
          >
            clear walls
          </button>
          <button
            type="button"
            className="step-btn"
            onClick={() => setState({ ...state, walls: generateMaze(rows, cols) })}
          >
            random walls
          </button>
        </div>

        {/* f = g + h panel */}
        <div className="astar-cost-panel" aria-live="polite" aria-label="hovered cell costs">
          <span className="stat-label">f = g + h</span>
          {hoveredCost ? (
            <div className="astar-cost-row">
              <span className="astar-cost-f">{hoveredCost.f.toFixed(1)}</span>
              <span className="astar-cost-eq">=</span>
              <span className="astar-cost-g">{hoveredCost.g}</span>
              <span className="astar-cost-plus">+</span>
              <span className="astar-cost-h">{hoveredCost.h.toFixed(1)}</span>
            </div>
          ) : (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-tertiary)' }}>
              hover a cell
            </span>
          )}
        </div>

        {/* Step controls */}
        <div className="race-controls" aria-label="step controls">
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
          <button type="button" className="step-btn step-btn-reset" onClick={reset}>reset</button>
        </div>

        <div className="step-speed-group" style={{ alignSelf: 'flex-start' }}>
          {(['slow', 'normal', 'fast'] as Speed[]).map((s) => (
            <button key={s} type="button" className={`step-speed-btn${speed === s ? ' active' : ''}`} onClick={() => setSpeed(s)} aria-pressed={speed === s}>{s}</button>
          ))}
        </div>
      </div>

      <style>{`
        .astar-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .astar-main {
          flex: 1;
          min-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .astar-sidebar {
          width: 220px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .astar-chip-active {
          background: var(--peach-bg);
          border-color: var(--peach);
          color: var(--text);
        }
        .astar-cost-panel {
          border: 1px solid var(--border);
          border-radius: var(--radius);
          background: var(--surface-2);
          padding: 10px 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .astar-cost-row {
          display: flex;
          align-items: baseline;
          gap: 6px;
          font-family: var(--font-mono);
          font-variant-numeric: tabular-nums;
        }
        .astar-cost-f { font-size: 20px; font-weight: 700; color: var(--text); }
        .astar-cost-g { font-size: 16px; font-weight: 600; color: var(--sky); }
        .astar-cost-h { font-size: 16px; font-weight: 600; color: var(--peach); }
        .astar-cost-eq, .astar-cost-plus { font-size: 13px; color: var(--text-tertiary); }
      `}</style>
    </div>
  );
}
