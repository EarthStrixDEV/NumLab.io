'use client';

import { useState } from 'react';
import type { EmbeddingState, EmbeddingResult } from './embedding.playground';

// ─── Cluster colors ───────────────────────────────────────────────────────────

const CLUSTER_COLORS = [
  'var(--sky)',
  'var(--peach)',
  'var(--sage)',
] as const;

const CLUSTER_BG = [
  'var(--sky-bg)',
  'var(--peach-bg)',
  'var(--sage-bg)',
] as const;

// ─── Scatter plot ─────────────────────────────────────────────────────────────

function EmbeddingScatter({
  result,
  highlightIdx,
  onHover,
  width = 380,
  height = 320,
}: {
  result: EmbeddingResult;
  highlightIdx: number;
  onHover: (idx: number) => void;
  width?: number;
  height?: number;
}) {
  const PAD = 32;
  const W = width - PAD * 2;
  const H = height - PAD * 2;

  // Map from -1..1 domain to SVG
  function toSvgX(x: number) { return PAD + ((x + 1) / 2) * W; }
  function toSvgY(y: number) { return PAD + ((1 - (y + 1) / 2)) * H; }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Word embedding scatter plot — 2D PCA projection"
      style={{ display: 'block' }}
    >
      {/* Grid */}
      <line x1={PAD} y1={PAD + H / 2} x2={PAD + W} y2={PAD + H / 2}
        stroke="var(--border)" strokeWidth={1} />
      <line x1={PAD + W / 2} y1={PAD} x2={PAD + W / 2} y2={PAD + H}
        stroke="var(--border)" strokeWidth={1} />

      {/* Analogy arrow lines */}
      {result.analogyLines.map(([fromIdx, toIdx, label], li) => {
        const a = result.points[fromIdx];
        const b = result.points[toIdx];
        if (!a || !b) return null;
        return (
          <g key={li} aria-hidden="true">
            <line
              x1={toSvgX(a.x)} y1={toSvgY(a.y)}
              x2={toSvgX(b.x)} y2={toSvgY(b.y)}
              stroke="var(--gold)"
              strokeWidth={1.5}
              strokeDasharray="4 2"
              opacity={0.7}
            />
            {label && (
              <text
                x={(toSvgX(a.x) + toSvgX(b.x)) / 2 + 6}
                y={(toSvgY(a.y) + toSvgY(b.y)) / 2}
                fontSize={9}
                fill="var(--gold)"
                fontFamily="var(--font-mono)"
              >
                {label}
              </text>
            )}
          </g>
        );
      })}

      {/* Points */}
      {result.points.map((pt, i) => {
        const cx = toSvgX(pt.x);
        const cy = toSvgY(pt.y);
        const isHighlighted = highlightIdx === i;
        const color = CLUSTER_COLORS[pt.cluster];
        const bgColor = CLUSTER_BG[pt.cluster];

        return (
          <g
            key={i}
            aria-label={`Word: ${pt.word}`}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => onHover(i)}
            onMouseLeave={() => onHover(-1)}
          >
            <circle
              cx={cx}
              cy={cy}
              r={isHighlighted ? 9 : 6}
              fill={isHighlighted ? color : bgColor}
              stroke={color}
              strokeWidth={isHighlighted ? 2 : 1.5}
            />
            <text
              x={cx}
              y={cy - 10}
              textAnchor="middle"
              fontSize={isHighlighted ? 11 : 9}
              fill={isHighlighted ? color : 'var(--text-secondary)'}
              fontFamily="var(--font-mono)"
              fontWeight={isHighlighted ? '600' : '400'}
            >
              {pt.word}
            </text>
          </g>
        );
      })}

      {/* Axis labels */}
      <text x={PAD + W / 2} y={height - 6} textAnchor="middle"
        fontSize={9} fill="var(--text-tertiary)"
        fontFamily="var(--font-mono)">
        PC1
      </text>
      <text x={8} y={PAD + H / 2} textAnchor="middle"
        fontSize={9} fill="var(--text-tertiary)"
        fontFamily="var(--font-mono)"
        transform={`rotate(-90, 8, ${PAD + H / 2})`}>
        PC2
      </text>
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

interface EmbeddingViewProps {
  state: EmbeddingState;
  result: EmbeddingResult;
  setState: (s: EmbeddingState | ((p: EmbeddingState) => EmbeddingState)) => void;
}

const PRESET_OPTIONS = [
  { key: 'analogies' as const, label: 'king–queen analogy' },
  { key: 'sentiment' as const, label: 'sentiment clusters' },
  { key: 'semantic' as const, label: 'semantic groups' },
];

export function EmbeddingView({ state, result, setState }: EmbeddingViewProps) {
  const [localHighlight, setLocalHighlight] = useState(-1);
  const highlighted = result.points[localHighlight];

  return (
    <div className="embedding-layout">
      {/* Left: scatter plot */}
      <div className="embedding-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · 2D embedding space (PCA projection)
        </div>
        <EmbeddingScatter
          result={result}
          highlightIdx={localHighlight}
          onHover={setLocalHighlight}
        />
        {highlighted && (
          <div className="embedding-tooltip" aria-live="polite">
            <span className="embedding-tooltip-word">{highlighted.word}</span>
            <span className="embedding-tooltip-coord">
              ({highlighted.x.toFixed(2)}, {highlighted.y.toFixed(2)})
            </span>
          </div>
        )}
      </div>

      {/* Right: controls */}
      <div className="embedding-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · word set preset
        </div>

        <div className="activation-section">
          <label className="activation-section-label">word set</label>
          <div className="activation-chips" role="group" aria-label="word set preset">
            {PRESET_OPTIONS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`gd-chip${state.preset === key ? ' active' : ''}`}
                onClick={() => setState((p) => ({ ...p, preset: key, highlightIdx: -1 }))}
                aria-pressed={state.preset === key}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="activation-section">
          <label className="activation-section-label">clusters</label>
          <div className="embedding-legend">
            {Array.from(new Set(result.points.map((p) => p.cluster)))
              .sort()
              .map((cls) => {
                const firstWord = result.points.find((p) => p.cluster === cls);
                return (
                  <div key={cls} className="embedding-legend-item">
                    <span
                      className="embedding-legend-dot"
                      style={{ background: CLUSTER_COLORS[cls] }}
                      aria-hidden="true"
                    />
                    <span className="embedding-legend-label">
                      cluster {cls + 1}
                      {firstWord && ` (e.g. ${firstWord.word})`}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Info card */}
        {state.preset === 'analogies' && (
          <div className="activation-formula-card" aria-label="Analogy pattern">
            <div className="activation-formula-label">vector analogy</div>
            <div className="activation-formula-text">
              king - man + woman ≈ queen
            </div>
          </div>
        )}

        <div className="activation-readout">
          <div className="stat-row">
            <span className="stat-label">words shown</span>
            <span className="stat-val">{result.points.length}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">projection</span>
            <span className="stat-val">PCA 2D</span>
          </div>
        </div>
      </div>
    </div>
  );
}
