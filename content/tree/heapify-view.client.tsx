'use client';

import React, { useState } from 'react';
import TreeViz from '@numlab/viz/TreeViz';
import type { RenderContext } from '@numlab/playground';
import type { HeapifyState, HeapifyResult, HeapType } from './heapify.playground';
import type { TreeNode } from '@numlab/viz/TreeViz';

type HeapPushFn = (heap: number[], val: number, type: HeapType) => { heap: number[]; newIdx: number; log: string[] };
type HeapPopFn  = (heap: number[], type: HeapType) => { heap: number[]; popped: number | null; log: string[] };

export default function HeapifyView({
  ctx,
  heapPush,
  heapPop,
}: {
  ctx: RenderContext<HeapifyState, HeapifyResult>;
  heapPush: HeapPushFn;
  heapPop: HeapPopFn;
}) {
  const { state, setState } = ctx;
  const [pushVal, setPushVal] = useState<string>('');
  const [actionLog, setActionLog] = useState<string[]>([]);
  const [lastPopped, setLastPopped] = useState<number | null>(null);
  const [highlightIndices, setHighlightIndices] = useState<number[]>([]);
  const [newIdx, setNewIdx] = useState<number>(-1);

  const treeNodes: TreeNode[] = state.heap.map((val, i) => ({
    value: val,
    index: i,
    state: highlightIndices.includes(i) ? 'swapping' : i === newIdx ? 'new' : i === 0 ? 'root' : 'default',
  }));

  const handlePush = () => {
    const val = parseInt(pushVal, 10);
    if (isNaN(val) || val < 1 || val > 999) return;
    const { heap: newHeap, newIdx: ni, log } = heapPush(state.heap, val, state.heapType);
    setState({ ...state, heap: newHeap });
    setNewIdx(ni);
    setActionLog((prev) => [...log, ...prev].slice(0, 12));
    setPushVal('');
    // Flash highlight
    setHighlightIndices([ni]);
    setTimeout(() => setHighlightIndices([]), 600);
  };

  const handlePop = () => {
    const { heap: newHeap, popped, log } = heapPop(state.heap, state.heapType);
    setState({ ...state, heap: newHeap });
    setLastPopped(popped);
    setActionLog((prev) => [...log, ...prev].slice(0, 12));
    setNewIdx(-1);
  };

  const handleHeapType = (type: HeapType) => {
    setState({ ...state, heapType: type });
    setActionLog([]);
    setLastPopped(null);
    setNewIdx(-1);
  };

  const handleReset = () => {
    setState({ heap: [1, 3, 5, 8, 12, 7, 10], heapType: state.heapType });
    setActionLog([]);
    setLastPopped(null);
    setNewIdx(-1);
  };

  return (
    <div className="heap-layout">
      {/* ── Tree viz ─────────────────────────────── */}
      <div className="heap-main">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · {state.heapType === 'min' ? 'min-heap' : 'max-heap'} tree · {state.heap.length} nodes
          </div>
          <div className="bubble-stat-pills">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">root</span>
              <span className="bubble-stat-pill-val">{state.heap[0] ?? '—'}</span>
            </span>
          </div>
        </div>

        <TreeViz nodes={treeNodes} width={480} height={280} nodeRadius={22} />

        {/* Array representation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">heap array [index mapping]</span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {state.heap.map((val, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <div
                  style={{
                    minWidth: 36,
                    width: 'auto',
                    padding: '0 6px',
                    height: 32,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: i === newIdx ? 'var(--gold-bg)' : highlightIndices.includes(i) ? 'var(--peach-bg)' : 'var(--surface-2)',
                    border: `1px solid ${i === newIdx ? 'var(--gold)' : highlightIndices.includes(i) ? 'var(--peach)' : 'var(--border)'}`,
                    borderRadius: 6,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    fontWeight: '600',
                    color: 'var(--text)',
                    fontVariantNumeric: 'tabular-nums',
                    transition: 'background 200ms ease',
                  }}
                >
                  {val}
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-tertiary)', fontVariantNumeric: 'tabular-nums' }}>
                  {i}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="bubble-legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sky)' }} />
            root
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--gold)' }} />
            new node
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--peach)' }} />
            swapping
          </span>
        </div>
      </div>

      {/* ── Sidebar ──────────────────────────────── */}
      <div className="heap-sidebar">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · controls
        </div>

        {/* Heap type */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">heap type</span>
          <div className="gd-preset-chips">
            {(['min', 'max'] as HeapType[]).map((t) => (
              <button
                key={t}
                type="button"
                className={`gd-chip${state.heapType === t ? ' active heap-chip-active' : ''}`}
                onClick={() => handleHeapType(t)}
                aria-pressed={state.heapType === t}
              >
                {t}-heap
              </button>
            ))}
          </div>
        </div>

        {/* Push */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label className="stat-label" htmlFor="heap-push-val">push value</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              id="heap-push-val"
              type="number"
              className="bubble-cell-input"
              style={{ width: 64, fontSize: '16px' }}
              value={pushVal}
              min={1}
              max={999}
              placeholder="val"
              aria-label="value to push"
              onFocus={(e) => e.target.select()}
              onChange={(e) => setPushVal(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handlePush(); }}
            />
            <button
              type="button"
              className="step-btn"
              onClick={handlePush}
              disabled={state.heap.length >= 15}
            >
              push
            </button>
          </div>
        </div>

        {/* Pop */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">pop {state.heapType === 'min' ? 'minimum' : 'maximum'}</span>
          <button
            type="button"
            className="step-btn"
            onClick={handlePop}
            disabled={state.heap.length === 0}
          >
            pop {state.heapType === 'min' ? 'min' : 'max'}
          </button>
          {lastPopped !== null && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--sage)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              popped: {lastPopped}
            </div>
          )}
        </div>

        <button type="button" className="step-btn step-btn-reset" onClick={handleReset}>
          reset heap
        </button>

        {/* Log */}
        {actionLog.length > 0 && (
          <div className="heap-log" aria-label="operation log" aria-live="polite">
            <span className="stat-label">operation log</span>
            {actionLog.map((entry, i) => (
              <div key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                {entry}
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .heap-layout {
          display: flex;
          gap: 40px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .heap-main {
          flex: 1;
          min-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .heap-sidebar {
          width: 220px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .heap-chip-active {
          background: var(--peach-bg);
          border-color: var(--peach);
          color: var(--text);
        }
        .heap-log {
          border: 1px solid var(--border);
          border-radius: var(--radius);
          background: var(--surface-2);
          padding: 10px 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-height: 180px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
}
