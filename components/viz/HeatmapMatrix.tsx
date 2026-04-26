'use client';

import { useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface HeatmapMatrixProps {
  matrix: number[][];
  rowLabels?: string[];
  colLabels?: string[];
  /** Color scheme — sky = cool blue, lilac = purple, peach = warm */
  colorScale?: 'sky' | 'lilac' | 'peach';
  /** Called when user hovers a cell */
  onHoverCell?: (row: number, col: number, value: number) => void;
  /** If true, highlight this row */
  highlightRow?: number;
  /** If true, highlight this column */
  highlightCol?: number;
  cellSize?: number;
  showValues?: boolean;
  ariaLabel?: string;
}

// ─── Color helpers ────────────────────────────────────────────────────────────

function bgColorForScale(scale: 'sky' | 'lilac' | 'peach'): string {
  if (scale === 'sky') return 'var(--sky-bg)';
  if (scale === 'peach') return 'var(--peach-bg)';
  return 'var(--lilac-bg)';
}

function accentColorForScale(scale: 'sky' | 'lilac' | 'peach'): string {
  if (scale === 'sky') return 'var(--sky)';
  if (scale === 'peach') return 'var(--peach)';
  return 'var(--lilac)';
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function HeatmapMatrix({
  matrix,
  rowLabels,
  colLabels,
  colorScale = 'lilac',
  onHoverCell,
  highlightRow,
  highlightCol,
  cellSize = 40,
  showValues = false,
  ariaLabel = 'Heatmap matrix',
}: HeatmapMatrixProps) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);

  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;

  // Normalize values to [0, 1] range
  let minVal = Infinity;
  let maxVal = -Infinity;
  for (const row of matrix) {
    for (const v of row) {
      if (v < minVal) minVal = v;
      if (v > maxVal) maxVal = v;
    }
  }
  const valRange = maxVal - minVal || 1;
  const normalize = (v: number) => (v - minVal) / valRange;

  const LABEL_W = rowLabels ? 56 : 8;
  const LABEL_H = colLabels ? 32 : 8;
  const CELL = cellSize;
  const svgW = LABEL_W + cols * CELL + 8;
  const svgH = LABEL_H + rows * CELL + 8;

  const accent = accentColorForScale(colorScale);
  const bg = bgColorForScale(colorScale);

  return (
    <svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      role="img"
      aria-label={ariaLabel}
      className="heatmap-svg"
      style={{ overflow: 'visible', maxWidth: '100%' }}
    >
      {/* Column labels */}
      {colLabels && colLabels.map((label, ci) => (
        <text
          key={`cl-${ci}`}
          x={LABEL_W + ci * CELL + CELL / 2}
          y={LABEL_H - 8}
          textAnchor="middle"
          className="heatmap-label"
          fill={
            highlightCol === ci || hoveredCol === ci
              ? accent
              : 'var(--text-tertiary)'
          }
        >
          {label}
        </text>
      ))}

      {/* Row labels */}
      {rowLabels && rowLabels.map((label, ri) => (
        <text
          key={`rl-${ri}`}
          x={LABEL_W - 8}
          y={LABEL_H + ri * CELL + CELL / 2 + 4}
          textAnchor="end"
          className="heatmap-label"
          fill={
            highlightRow === ri || hoveredRow === ri
              ? accent
              : 'var(--text-tertiary)'
          }
        >
          {label}
        </text>
      ))}

      {/* Cells */}
      {matrix.map((row, ri) =>
        row.map((val, ci) => {
          const norm = normalize(val);
          const isHighlighted =
            highlightRow === ri || highlightCol === ci ||
            hoveredRow === ri || hoveredCol === ci;
          const cx = LABEL_W + ci * CELL;
          const cy = LABEL_H + ri * CELL;

          return (
            <g key={`${ri}-${ci}`}>
              {/* Background tile */}
              <rect
                x={cx + 1}
                y={cy + 1}
                width={CELL - 2}
                height={CELL - 2}
                rx={4}
                fill={bg}
                aria-hidden="true"
              />
              {/* Colored overlay proportional to value */}
              <rect
                x={cx + 1}
                y={cy + 1}
                width={CELL - 2}
                height={CELL - 2}
                rx={4}
                fill={accent}
                opacity={0.1 + norm * 0.85}
                className="heatmap-cell"
                aria-label={`Row ${ri + 1}, Column ${ci + 1}: ${val.toFixed(3)}`}
                style={{ cursor: onHoverCell ? 'pointer' : 'default' }}
                onMouseEnter={() => {
                  setHoveredRow(ri);
                  setHoveredCol(ci);
                  onHoverCell?.(ri, ci, val);
                }}
                onMouseLeave={() => {
                  setHoveredRow(null);
                  setHoveredCol(null);
                }}
              />
              {/* Highlight border */}
              {isHighlighted && (
                <rect
                  x={cx + 1}
                  y={cy + 1}
                  width={CELL - 2}
                  height={CELL - 2}
                  rx={4}
                  fill="none"
                  stroke={accent}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              )}
              {/* Value text */}
              {showValues && (
                <text
                  x={cx + CELL / 2}
                  y={cy + CELL / 2 + 4}
                  textAnchor="middle"
                  className="heatmap-cell-val"
                  fill={norm > 0.6 ? 'var(--surface)' : 'var(--text)'}
                  aria-hidden="true"
                >
                  {val.toFixed(2)}
                </text>
              )}
            </g>
          );
        })
      )}
    </svg>
  );
}
