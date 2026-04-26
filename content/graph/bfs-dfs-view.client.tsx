'use client';

import React, { useState } from 'react';
import Graph from '@numlab/viz/Graph';
import QueueStackPanel from '@numlab/viz/QueueStackPanel';
import type { RenderContext } from '@numlab/playground';
import type { BfsDfsState, BfsDfsResult } from './bfs-dfs.playground';
import { PRESETS } from './bfs-dfs.playground';
import type { NodeState } from '@numlab/viz/Graph';

type Speed = 'slow' | 'normal' | 'fast';

function traversalStateToNodeState(s: 'unvisited' | 'frontier' | 'visited'): NodeState {
  if (s === 'frontier') return 'visiting';
  if (s === 'visited') return 'visited';
  return 'default';
}

export default function BfsDfsView({
  ctx,
}: {
  ctx: RenderContext<BfsDfsState, BfsDfsResult>;
}) {
  const { state, result, setState, stepForward, stepBack, isPlaying, play, pause, reset } = ctx;
  const [speed, setSpeed] = useState<Speed>('normal');

  const preset = PRESETS[state.preset];
  const presets = ['tree', 'grid', 'random'] as BfsDfsState['preset'][];

  const bfsNodes = preset.nodes.map((n) => ({
    ...n,
    state: traversalStateToNodeState(result.bfsStates[n.id] ?? 'unvisited'),
  }));

  const dfsNodes = preset.nodes.map((n) => ({
    ...n,
    state: traversalStateToNodeState(result.dfsStates[n.id] ?? 'unvisited'),
  }));

  const edges = preset.edges.map(([from, to]) => ({ from, to }));

  return (
    <div className="bfsdfs-layout">
      {/* ── Controls row ───────────────────────────── */}
      <div className="bfsdfs-controls-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">graph preset</span>
          <div className="gd-preset-chips">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                className={`gd-chip${state.preset === p ? ' active bfsdfs-chip-active' : ''}`}
                onClick={() => setState({ preset: p, startNode: PRESETS[p].nodes[0].id })}
                aria-pressed={state.preset === p}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">start node</span>
          <div className="gd-preset-chips">
            {preset.nodes.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`gd-chip${state.startNode === n.id ? ' active bfsdfs-chip-active' : ''}`}
                onClick={() => setState({ ...state, startNode: n.id })}
                aria-pressed={state.startNode === n.id}
              >
                {n.id}
              </button>
            ))}
          </div>
        </div>

        <div className="race-controls" style={{ marginLeft: 'auto' }}>
          <button type="button" className="step-btn" onClick={isPlaying ? pause : play} aria-label={isPlaying ? 'pause' : 'play'}>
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
          <button type="button" className="step-btn" onClick={stepForward} disabled={isPlaying || (result.bfsDone && result.dfsDone)}>step</button>
          <button type="button" className="step-btn" onClick={stepBack} disabled={isPlaying}>back</button>
          <button type="button" className="step-btn step-btn-reset" onClick={reset}>reset</button>

          <div className="step-speed-group">
            {(['slow', 'normal', 'fast'] as Speed[]).map((s) => (
              <button key={s} type="button" className={`step-speed-btn${speed === s ? ' active' : ''}`} onClick={() => setSpeed(s)} aria-pressed={speed === s}>{s}</button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Side-by-side graphs ─────────────────────── */}
      <div className="bfsdfs-graphs-row">
        {/* BFS */}
        <div className="bfsdfs-panel">
          <div className="bfsdfs-panel-head">
            <span className="bfsdfs-algo-label sky">BFS</span>
            <span className="bfsdfs-algo-sub">Breadth-First Search · Queue</span>
            {result.bfsDone && <span className="bfsdfs-done-badge">done</span>}
          </div>
          <Graph nodes={bfsNodes} edges={edges} width={400} height={280} />
          <div className="bfsdfs-visit-order">
            <span className="stat-label">visit order</span>
            <span className="bfsdfs-order-list">
              {result.bfsVisitOrder.map((id, i) => (
                <span key={i} className="bfsdfs-order-item sky">{id}</span>
              ))}
            </span>
          </div>
          <QueueStackPanel
            items={result.bfsQueue}
            mode="queue"
            color="sky"
            label="Queue (BFS)"
            width={200}
          />
        </div>

        {/* DFS */}
        <div className="bfsdfs-panel">
          <div className="bfsdfs-panel-head">
            <span className="bfsdfs-algo-label peach">DFS</span>
            <span className="bfsdfs-algo-sub">Depth-First Search · Stack</span>
            {result.dfsDone && <span className="bfsdfs-done-badge">done</span>}
          </div>
          <Graph nodes={dfsNodes} edges={edges} width={400} height={280} />
          <div className="bfsdfs-visit-order">
            <span className="stat-label">visit order</span>
            <span className="bfsdfs-order-list">
              {result.dfsVisitOrder.map((id, i) => (
                <span key={i} className="bfsdfs-order-item peach">{id}</span>
              ))}
            </span>
          </div>
          <QueueStackPanel
            items={result.dfsStack}
            mode="stack"
            color="peach"
            label="Stack (DFS)"
            width={200}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="bubble-legend">
        <span className="bubble-legend-item">
          <span className="bubble-legend-swatch" style={{ background: 'var(--peach)' }} />
          frontier
        </span>
        <span className="bubble-legend-item">
          <span className="bubble-legend-swatch" style={{ background: 'var(--sage)' }} />
          visited
        </span>
      </div>

      <style>{`
        .bfsdfs-layout {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .bfsdfs-controls-row {
          display: flex;
          gap: 24px;
          align-items: flex-end;
          flex-wrap: wrap;
        }
        .bfsdfs-graphs-row {
          display: flex;
          gap: 24px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .bfsdfs-panel {
          flex: 1;
          min-width: 280px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 16px;
        }
        .bfsdfs-panel-head {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .bfsdfs-algo-label {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 700;
        }
        .bfsdfs-algo-label.sky   { color: var(--sky); }
        .bfsdfs-algo-label.peach { color: var(--peach); }
        .bfsdfs-algo-sub {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-tertiary);
        }
        .bfsdfs-done-badge {
          margin-left: auto;
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 600;
          color: var(--sage);
          background: var(--sage-bg);
          border: 1px solid var(--sage);
          border-radius: 999px;
          padding: 2px 8px;
        }
        .bfsdfs-visit-order {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .bfsdfs-order-list {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }
        .bfsdfs-order-item {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 4px;
        }
        .bfsdfs-order-item.sky   { color: var(--text); background: var(--sky-bg); border: 1px solid var(--sky); }
        .bfsdfs-order-item.peach { color: var(--text); background: var(--peach-bg); border: 1px solid var(--peach); }
        .bfsdfs-chip-active {
          background: var(--peach-bg);
          border-color: var(--peach);
          color: var(--text);
        }
      `}</style>
    </div>
  );
}
