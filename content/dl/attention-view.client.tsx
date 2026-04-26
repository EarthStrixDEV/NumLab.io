'use client';

import { useState } from 'react';
import HeatmapMatrix from '@numlab/viz/HeatmapMatrix';
import type { AttentionState, AttentionResult } from './attention.playground';

// ─── View component ───────────────────────────────────────────────────────────

interface AttentionViewProps {
  state: AttentionState;
  result: AttentionResult;
  setState: (s: AttentionState | ((p: AttentionState) => AttentionState)) => void;
}

const PRESET_SENTENCES = [
  'The cat sat on the mat',
  'She said he was wrong',
  'The model learns from data',
];

const HEAD_LABELS = [
  'head 1 — positional',
  'head 2 — self-attention',
  'head 3 — content',
  'head 4 — global',
];

export function AttentionView({ state, result, setState }: AttentionViewProps) {
  const [hoveredCell, setHoveredCell] = useState<{
    row: number; col: number; val: number;
  } | null>(null);

  const { tokens, headMatrix } = result;
  const n = tokens.length;

  // Cell size: fit within ~320px
  const CELL = Math.min(40, Math.floor(320 / Math.max(n, 1)));

  const highlightRow =
    state.selectedToken >= 0 ? state.selectedToken : (hoveredCell?.row ?? -1);
  const highlightCol = hoveredCell?.col ?? -1;

  return (
    <div className="attention-layout">
      {/* Left: heatmap */}
      <div className="attention-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · attention matrix (query × key)
        </div>

        <div style={{ overflowX: 'auto' }}>
          <HeatmapMatrix
            matrix={headMatrix}
            rowLabels={tokens}
            colLabels={tokens}
            colorScale="lilac"
            highlightRow={highlightRow >= 0 ? highlightRow : undefined}
            highlightCol={highlightCol >= 0 ? highlightCol : undefined}
            cellSize={CELL}
            onHoverCell={(row, col, val) => {
              setHoveredCell({ row, col, val });
            }}
            ariaLabel={`Attention heatmap — ${HEAD_LABELS[state.headIdx]}`}
          />
        </div>

        {/* Cell tooltip */}
        <div className="attention-cell-tooltip" aria-live="polite" style={{ minHeight: 24 }}>
          {hoveredCell && (
            <span>
              <span className="attention-token">{tokens[hoveredCell.row]}</span>
              {' attends to '}
              <span className="attention-token">{tokens[hoveredCell.col]}</span>
              {': '}
              <span className="stat-val">{hoveredCell.val.toFixed(3)}</span>
            </span>
          )}
        </div>

        {/* Token row for selection */}
        <div className="attention-token-row" role="group" aria-label="select query token to highlight">
          {tokens.map((tok, i) => (
            <button
              key={i}
              type="button"
              className={`gd-chip${state.selectedToken === i ? ' active' : ''}`}
              style={{ fontSize: 11, padding: '4px 8px' }}
              onClick={() =>
                setState((p) => ({
                  ...p,
                  selectedToken: p.selectedToken === i ? -1 : i,
                }))
              }
              aria-pressed={state.selectedToken === i}
              aria-label={`Highlight row for token: ${tok}`}
            >
              {tok}
            </button>
          ))}
        </div>
      </div>

      {/* Right: controls */}
      <div className="attention-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · sentence &amp; head
        </div>

        {/* Sentence input */}
        <div className="activation-section">
          <label className="activation-section-label" htmlFor="attention-sentence">
            sentence (up to 12 tokens)
          </label>
          <input
            id="attention-sentence"
            type="text"
            className="attention-sentence-input"
            value={state.sentence}
            onChange={(e) =>
              setState((p) => ({ ...p, sentence: e.target.value, selectedToken: -1 }))
            }
            placeholder="Type a sentence..."
            aria-label="Input sentence for attention visualization"
            maxLength={100}
          />
        </div>

        {/* Preset sentences */}
        <div className="activation-section">
          <label className="activation-section-label">presets</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {PRESET_SENTENCES.map((s) => (
              <button
                key={s}
                type="button"
                className={`gd-chip${state.sentence === s ? ' active' : ''}`}
                style={{ fontSize: 11, justifyContent: 'flex-start', textAlign: 'left' }}
                onClick={() =>
                  setState((p) => ({ ...p, sentence: s, selectedToken: -1 }))
                }
                aria-pressed={state.sentence === s}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Head selector */}
        <div className="activation-section">
          <label className="activation-section-label">attention head</label>
          <div className="activation-chips" role="group" aria-label="attention head selector">
            {HEAD_LABELS.map((label, i) => (
              <button
                key={i}
                type="button"
                className={`gd-chip${state.headIdx === i ? ' active' : ''}`}
                style={{ fontSize: 11 }}
                onClick={() => setState((p) => ({ ...p, headIdx: i }))}
                aria-pressed={state.headIdx === i}
                aria-label={label}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="attention-head-desc">
            {HEAD_LABELS[state.headIdx]}
          </div>
        </div>

        {/* Stats */}
        <div className="activation-readout">
          <div className="stat-row">
            <span className="stat-label">tokens</span>
            <span className="stat-val">{result.tokens.length}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">heads</span>
            <span className="stat-val">4</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">d_k (key dim)</span>
            <span className="stat-val">8</span>
          </div>
        </div>

        {/* Formula card */}
        <div className="activation-formula-card">
          <div className="activation-formula-label">formula</div>
          <div className="activation-formula-text">
            softmax(QK&#7488; / &#8730;d&#8342;) · V
          </div>
        </div>
      </div>
    </div>
  );
}
