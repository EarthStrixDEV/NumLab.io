'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TraceEntry {
  row: number;
  col: number;
}

export interface MatrixDisplayProps {
  /** Label displayed above the matrix (e.g. "A×B", "result · output") */
  label: string;
  /** 2D array of numbers — rows × cols */
  value: number[][];
  /**
   * Named trace positions. Keys are arbitrary identifiers; values are {row, col}.
   * Used to drive hover-synchronized highlighting from parent state.
   */
  trace?: Record<string, TraceEntry>;
  /** Fires when the cursor enters or leaves a cell. `null` on leave. */
  onHoverCell?: (cell: { r: number; c: number } | null) => void;
  /** Cell to highlight with sage-bg + sage outline (controlled from parent) */
  highlighted?: { r: number; c: number };
  /** Optional CSS class added to root element */
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function formatCell(v: number): string {
  if (!isFinite(v)) return String(v);
  const abs = Math.abs(v);
  if (abs === 0) return '0';
  if (abs >= 1000 || (abs < 0.001 && abs > 0)) return v.toPrecision(3);
  const s = v.toFixed(2);
  return s.replace(/\.?0+$/, '');
}

// ─── Flash hook — tracks which cells changed value ────────────────────────────

function useChangedCells(value: number[][]): Set<string> {
  const prevRef = useRef<number[][] | null>(null);
  const [flashing, setFlashing] = useState<Set<string>>(new Set());

  useEffect(() => {
    const prev = prevRef.current;
    if (prev === null) {
      prevRef.current = value;
      return;
    }

    const changed = new Set<string>();
    for (let r = 0; r < value.length; r++) {
      for (let c = 0; c < (value[r]?.length ?? 0); c++) {
        if (prev[r]?.[c] !== value[r]?.[c]) {
          changed.add(`${r}-${c}`);
        }
      }
    }

    prevRef.current = value;

    if (changed.size === 0) return;

    setFlashing(changed);
    const timer = setTimeout(() => setFlashing(new Set()), 220);
    return () => clearTimeout(timer);
  }, [value]);

  return flashing;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function MatrixDisplay({
  label,
  value,
  onHoverCell,
  highlighted,
  className = '',
}: MatrixDisplayProps) {
  const rows = value.length;
  const cols = rows > 0 ? value[0].length : 0;
  const flashing = useChangedCells(value);

  const handleMouseEnter = useCallback(
    (r: number, c: number) => {
      onHoverCell?.({ r, c });
    },
    [onHoverCell]
  );

  const handleMouseLeave = useCallback(() => {
    onHoverCell?.(null);
  }, [onHoverCell]);

  const cellsClass = `matrix-cells cols-${clamp(cols, 1, 5)}`;

  return (
    <div className={`matrix-block ${className}`}>
      {/* Above label */}
      {label && (
        <span className="matrix-label" aria-hidden="true">
          {label}
        </span>
      )}

      {/* Left bracket */}
      <span className="matrix-bracket" aria-hidden="true">[</span>

      {/* Cells grid */}
      <div
        className={cellsClass}
        role="img"
        aria-label={`Matrix ${label}, ${rows} by ${cols}`}
      >
        {value.map((row, r) =>
          row.map((cell, c) => {
            const key = `${r}-${c}`;
            const isHighlighted =
              highlighted !== undefined &&
              highlighted.r === r &&
              highlighted.c === c;
            const isFlashing = flashing.has(key);

            return (
              <div
                key={key}
                className={[
                  'mcell-out',
                  isHighlighted ? 'highlighted' : '',
                  isFlashing ? 'flashing' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                data-clickable={onHoverCell ? 'true' : 'false'}
                aria-label={`Row ${r + 1}, column ${c + 1}: ${cell}`}
                onMouseEnter={onHoverCell ? () => handleMouseEnter(r, c) : undefined}
                onMouseLeave={onHoverCell ? handleMouseLeave : undefined}
              >
                {formatCell(cell)}
              </div>
            );
          })
        )}
      </div>

      {/* Right bracket */}
      <span className="matrix-bracket" aria-hidden="true">]</span>

      {/* Below dims */}
      <span className="matrix-dims" aria-hidden="true">
        {rows}&times;{cols}
      </span>
    </div>
  );
}
