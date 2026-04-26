'use client';

import { useCallback, useRef } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export type MatrixTint = 'i' | 'j' | 'neutral';

export interface MatrixProps {
  /** Label displayed above the matrix (e.g. "A", "matrix · input") */
  label: string;
  /** 2D array of numbers — rows × cols */
  value: number[][];
  /** If provided, cells become editable inputs */
  onChange?: (newValue: number[][]) => void;
  /** Zero-based row index to highlight with peach stripe */
  highlightRow?: number;
  /** Zero-based column index to highlight with sky stripe */
  highlightCol?: number;
  /** Column tint applied to all cells: 'i' = peach-dark, 'j' = sky-dark */
  tint?: MatrixTint;
  /** Optional CSS class added to root element */
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function formatCell(v: number): string {
  // Show up to 4 sig digits, strip unnecessary trailing zeros
  if (!isFinite(v)) return String(v);
  const abs = Math.abs(v);
  if (abs === 0) return '0';
  if (abs >= 1000 || (abs < 0.001 && abs > 0)) return v.toPrecision(3);
  // Keep at most 2 decimal places for display
  const s = v.toFixed(2);
  return s.replace(/\.?0+$/, '');
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Matrix({
  label,
  value,
  onChange,
  highlightRow,
  highlightCol,
  tint = 'neutral',
  className = '',
}: MatrixProps) {
  const rows = value.length;
  const cols = rows > 0 ? value[0].length : 0;
  const isEditable = typeof onChange === 'function';

  // Track raw string values for each cell to allow intermediate states (empty, "-", "1.")
  const rawRef = useRef<Record<string, string>>({});

  const getCellKey = (r: number, c: number) => `${r}-${c}`;

  const handleChange = useCallback(
    (r: number, c: number, raw: string) => {
      if (!onChange) return;
      // Store raw string for display during editing
      rawRef.current[getCellKey(r, c)] = raw;
      // Parse for compute — empty or just "-" → treat as 0
      const parsed = parseFloat(raw);
      const next = value.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c ? (isNaN(parsed) ? 0 : parsed) : cell
        )
      );
      onChange(next);
    },
    [onChange, value]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
      if (!onChange) return;

      const step = e.shiftKey ? 0.1 : 1;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const next = value.map((row, ri) =>
          row.map((cell, ci) =>
            ri === r && ci === c ? parseFloat((cell + step).toFixed(10)) : cell
          )
        );
        // Clear raw cache so formatted value shows
        delete rawRef.current[getCellKey(r, c)];
        onChange(next);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = value.map((row, ri) =>
          row.map((cell, ci) =>
            ri === r && ci === c ? parseFloat((cell - step).toFixed(10)) : cell
          )
        );
        delete rawRef.current[getCellKey(r, c)];
        onChange(next);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        // Navigate to next cell (row-major order)
        e.preventDefault();
        const flatIdx = r * cols + c;
        const totalCells = rows * cols;
        const nextFlat = e.shiftKey && e.key === 'Tab'
          ? (flatIdx - 1 + totalCells) % totalCells
          : (flatIdx + 1) % totalCells;
        const nextR = Math.floor(nextFlat / cols);
        const nextC = nextFlat % cols;
        // Find sibling input by data-cell attribute
        const container = (e.currentTarget as HTMLInputElement).closest('.matrix-cells');
        const target = container?.querySelector<HTMLInputElement>(
          `[data-cell="${nextR}-${nextC}"]`
        );
        if (target) {
          target.focus();
          target.select();
        }
      }
    },
    [onChange, value, rows, cols]
  );

  // Build flat cell list in row-major order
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
        role={isEditable ? 'group' : 'img'}
        aria-label={`Matrix ${label}, ${rows} by ${cols}`}
      >
        {value.map((row, r) =>
          row.map((cell, c) => {
            const isHlRow = highlightRow === r;
            const isHlCol = highlightCol === c;
            const tintClass =
              tint === 'i' ? 'tint-i' : tint === 'j' ? 'tint-j' : '';
            const hlClass = isHlRow ? 'hl-row' : isHlCol ? 'hl-col' : '';
            const key = getCellKey(r, c);

            if (isEditable) {
              // Use raw value if being edited, otherwise format the number
              const raw = rawRef.current[key];
              const displayVal =
                raw !== undefined ? raw : formatCell(cell);

              return (
                <input
                  key={key}
                  type="text"
                  inputMode="decimal"
                  data-cell={key}
                  className={`mcell-input ${tintClass} ${hlClass}`}
                  value={displayVal}
                  aria-label={`Row ${r + 1}, column ${c + 1}`}
                  onChange={(e) => handleChange(r, c, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, r, c)}
                  onFocus={(e) => {
                    e.target.select();
                    // Seed raw with current formatted value so user sees it selected
                    rawRef.current[key] = e.target.value;
                  }}
                  onBlur={() => {
                    // Clear raw cache on blur — show formatted value
                    delete rawRef.current[key];
                  }}
                  tabIndex={0}
                />
              );
            }

            return (
              <div
                key={key}
                className={`mcell-input ${tintClass} ${hlClass}`}
                role="cell"
                aria-label={`Row ${r + 1}, column ${c + 1}: ${cell}`}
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
