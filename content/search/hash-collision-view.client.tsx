'use client';

import React, { useState } from 'react';
import HashTable from '@numlab/viz/HashTable';
import type { RenderContext } from '@numlab/playground';
import type { HashState, HashResult, CollisionStrategy } from './hash-collision.playground';
import type { HashSlot } from '@numlab/viz/HashTable';

const PRESET_COLLIDERS = ['cat', 'dog', 'tac', 'god', 'act'];

export default function HashCollisionView({
  ctx,
  hashKey,
}: {
  ctx: RenderContext<HashState, HashResult>;
  hashKey: (key: string, size: number) => number;
}) {
  const { state, result, setState } = ctx;
  const [inputKey, setInputKey] = useState('');
  const [previewSlot, setPreviewSlot] = useState<number | null>(null);

  // Build HashTable slots from result
  const slots: HashSlot[] = result.slots.map((s) => ({
    index: s.index,
    keys: s.keys,
    state: s.state,
  }));

  // Preview on input change
  const handleInputChange = (val: string) => {
    setInputKey(val);
    if (val.trim()) {
      setPreviewSlot(hashKey(val.trim(), state.tableSize));
    } else {
      setPreviewSlot(null);
    }
  };

  // Add key
  const handleAddKey = () => {
    const key = inputKey.trim();
    if (!key || state.keys.includes(key) || state.keys.length >= 12) return;
    setState({ ...state, keys: [...state.keys, key] });
    setInputKey('');
    setPreviewSlot(null);
  };

  // Remove key
  const handleRemoveKey = (key: string) => {
    setState({ ...state, keys: state.keys.filter((k) => k !== key) });
  };

  // Load factor color
  const loadColor = result.loadFactor > 0.75 ? 'var(--peach)' : result.loadFactor > 0.5 ? 'var(--gold)' : 'var(--sage)';

  // Preview slots (with active state override)
  const previewSlots = slots.map((s) => ({
    ...s,
    state: s.index === previewSlot ? ('active' as const) : s.state,
  }));

  return (
    <div className="hash-layout">
      {/* ── Hash table ─────────────────────────────── */}
      <div className="hash-main">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · hash table · size {state.tableSize}
          </div>
          <div className="bubble-stat-pills">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">load</span>
              <span className="bubble-stat-pill-val" style={{ color: loadColor }}>
                {(result.loadFactor * 100).toFixed(0)}%
              </span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">collisions</span>
              <span className="bubble-stat-pill-val">{result.collisions}</span>
            </span>
          </div>
        </div>

        <HashTable slots={previewSlots} width={440} />

        {/* Load factor meter */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-tertiary)' }}>
            <span>load factor: {result.loadFactor.toFixed(2)}</span>
            <span style={{ color: result.loadFactor > 0.75 ? 'var(--peach)' : 'var(--text-tertiary)' }}>
              {result.loadFactor > 0.75 ? 'rehash recommended' : 'healthy'}
            </span>
          </div>
          <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 3, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div style={{
              height: '100%',
              width: `${Math.min(result.loadFactor * 100, 100)}%`,
              background: loadColor,
              borderRadius: 3,
              transition: 'width 300ms ease, background 300ms ease',
            }} />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-tertiary)', display: 'flex', justifyContent: 'flex-end' }}>
            <span>0.75 threshold</span>
          </div>
        </div>

        {/* Legend */}
        <div className="bubble-legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--gold)' }} />
            active (preview)
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--peach)' }} />
            collision
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--surface-2)' }} />
            occupied
          </span>
        </div>
      </div>

      {/* ── Sidebar ──────────────────────────────── */}
      <div className="hash-sidebar">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · keys
        </div>

        {/* Add key */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label className="stat-label" htmlFor="hash-key-input">type a key</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              id="hash-key-input"
              type="text"
              className="bubble-cell-input"
              style={{ width: 100, fontSize: '13px', textAlign: 'left', padding: '6px 8px' }}
              value={inputKey}
              maxLength={12}
              placeholder="key"
              aria-label="key to insert"
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddKey(); }}
            />
            <button type="button" className="step-btn" onClick={handleAddKey} disabled={!inputKey.trim() || state.keys.length >= 12}>
              add
            </button>
          </div>
          {previewSlot !== null && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
              hash("{inputKey}") = slot {previewSlot}
            </div>
          )}
        </div>

        {/* Current keys */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">current keys</span>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {state.keys.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => handleRemoveKey(k)}
                title={`Remove "${k}"`}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: '500',
                  color: 'var(--text)',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  padding: '4px 8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'border-color 150ms ease',
                }}
                aria-label={`Remove key ${k}`}
              >
                {k}
                <span style={{ color: 'var(--text-tertiary)', fontSize: '10px' }}>x</span>
              </button>
            ))}
          </div>
        </div>

        {/* Preset colliders */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">preset colliders</span>
          <button
            type="button"
            className="step-btn"
            onClick={() => setState({ ...state, keys: PRESET_COLLIDERS })}
          >
            load collision set
          </button>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-tertiary)' }}>
            {PRESET_COLLIDERS.join(', ')}
          </div>
        </div>

        {/* Collision strategy */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="stat-label">collision strategy</span>
          <div className="gd-preset-chips">
            {(['chaining', 'probing'] as CollisionStrategy[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`gd-chip${state.strategy === s ? ' active hash-chip-active' : ''}`}
                onClick={() => setState({ ...state, strategy: s })}
                aria-pressed={state.strategy === s}
              >
                {s === 'chaining' ? 'chaining' : 'linear probing'}
              </button>
            ))}
          </div>
        </div>

        {/* Table size */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">table size</span>
            <span className="stat-val">{state.tableSize}</span>
          </div>
          <input
            type="range"
            min={4}
            max={16}
            value={state.tableSize}
            className="gd-slider"
            style={{ accentColor: 'var(--peach)' }}
            onChange={(e) => setState({ ...state, tableSize: parseInt(e.target.value, 10) })}
            aria-label="table size"
          />
          <div className="gd-slider-range">
            <span>4</span>
            <span>16</span>
          </div>
        </div>
      </div>

      <style>{`
        .hash-layout {
          display: flex;
          gap: 40px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .hash-main {
          flex: 1;
          min-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .hash-sidebar {
          width: 240px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .hash-chip-active {
          background: var(--peach-bg);
          border-color: var(--peach);
          color: var(--text);
        }
      `}</style>
    </div>
  );
}
