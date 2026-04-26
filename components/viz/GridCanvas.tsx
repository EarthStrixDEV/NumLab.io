'use client';

import React, { useCallback, useRef } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export type CellState = 'empty' | 'wall' | 'start' | 'end' | 'open' | 'closed' | 'path';

export interface GridCell {
  row: number;
  col: number;
  state: CellState;
  /** g cost for A* display */
  g?: number;
  /** h cost for A* display */
  h?: number;
  /** f = g + h */
  f?: number;
}

export interface GridCanvasProps {
  rows: number;
  cols: number;
  cells: GridCell[][];
  /** Called when a cell is toggled (clicked or dragged). */
  onCellToggle?: (row: number, col: number, type: 'wall' | 'start' | 'end') => void;
  /** Current paint mode */
  paintMode?: 'wall' | 'start' | 'end';
  /** Cell size in px. Default 24. */
  cellSize?: number;
  /** Show g/h/f values on hover (A*). Default false. */
  showCosts?: boolean;
  className?: string;
}

// ─── Color mapping ────────────────────────────────────────────────────────────

function cellFill(state: CellState): string {
  switch (state) {
    case 'wall':   return 'var(--text)';
    case 'start':  return 'var(--sky)';
    case 'end':    return 'var(--gold)';
    case 'open':   return 'var(--sky-bg)';
    case 'closed': return 'var(--sage-bg)';
    case 'path':   return 'var(--gold-bg)';
    default:       return 'var(--surface)';
  }
}

function cellStroke(state: CellState): string {
  switch (state) {
    case 'wall':   return 'transparent';
    case 'start':  return 'var(--sky)';
    case 'end':    return 'var(--gold)';
    case 'open':   return 'var(--sky)';
    case 'closed': return 'var(--sage)';
    case 'path':   return 'var(--gold)';
    default:       return 'var(--border)';
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function GridCanvas({
  rows,
  cols,
  cells,
  onCellToggle,
  paintMode = 'wall',
  cellSize = 24,
  showCosts = false,
  className = '',
}: GridCanvasProps) {
  const isDragging = useRef(false);
  const svgW = cols * cellSize;
  const svgH = rows * cellSize;

  const handleCellEvent = useCallback(
    (row: number, col: number) => {
      if (onCellToggle) onCellToggle(row, col, paintMode);
    },
    [onCellToggle, paintMode]
  );

  const onMouseDown = useCallback(
    (e: React.MouseEvent<SVGElement>) => {
      isDragging.current = true;
      const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
      const col = Math.floor((e.clientX - rect.left) / cellSize);
      const row = Math.floor((e.clientY - rect.top) / cellSize);
      if (row >= 0 && row < rows && col >= 0 && col < cols) handleCellEvent(row, col);
    },
    [cellSize, rows, cols, handleCellEvent]
  );

  const onMouseMove = useCallback(
    (e: React.MouseEvent<SVGElement>) => {
      if (!isDragging.current) return;
      const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
      const col = Math.floor((e.clientX - rect.left) / cellSize);
      const row = Math.floor((e.clientY - rect.top) / cellSize);
      if (row >= 0 && row < rows && col >= 0 && col < cols) handleCellEvent(row, col);
    },
    [cellSize, rows, cols, handleCellEvent]
  );

  const onMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  return (
    <svg
      className={`grid-canvas-root ${className}`}
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      aria-label={`${rows}x${cols} grid canvas`}
      role="application"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      style={{ cursor: paintMode === 'wall' ? 'crosshair' : 'pointer', userSelect: 'none' }}
    >
      {cells.map((rowArr, r) =>
        rowArr.map((cell, c) => {
          const x = c * cellSize;
          const y = r * cellSize;
          const fill = cellFill(cell.state);
          const stroke = cellStroke(cell.state);

          return (
            <g key={`${r}-${c}`}>
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                style={{
                  fill,
                  stroke,
                  strokeWidth: 0.5,
                  transition: 'fill 120ms ease',
                }}
              />
              {/* Start/End labels */}
              {cell.state === 'start' && (
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2}
                  dominantBaseline="central"
                  textAnchor="middle"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', fill: 'var(--surface)', pointerEvents: 'none' }}
                >
                  S
                </text>
              )}
              {cell.state === 'end' && (
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2}
                  dominantBaseline="central"
                  textAnchor="middle"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', fill: 'var(--text)', pointerEvents: 'none' }}
                >
                  E
                </text>
              )}
              {/* f cost label for A* */}
              {showCosts && cell.f !== undefined && cell.state !== 'wall' && cell.state !== 'start' && cell.state !== 'end' && (
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2}
                  dominantBaseline="central"
                  textAnchor="middle"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '7px', fill: 'var(--text-secondary)', pointerEvents: 'none', fontVariantNumeric: 'tabular-nums' }}
                >
                  {cell.f}
                </text>
              )}
            </g>
          );
        })
      )}
    </svg>
  );
}
