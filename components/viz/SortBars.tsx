'use client';

import { motion, AnimatePresence } from 'framer-motion';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SortBarsProps {
  /** The array of positive numbers to visualize */
  array: number[];
  /** Zero-based indices of elements currently being compared / highlighted */
  highlightIndices?: number[];
  /** Zero-based indices of elements that are in their final sorted position */
  sortedIndices?: number[];
  /** Zero-based index of the pivot element */
  pivotIndex?: number;
  /** Total SVG / container width in px. Default 480. */
  width?: number;
  /** Total container height in px (bars scale to fill). Default 200. */
  height?: number;
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function barState(
  idx: number,
  pivotIndex?: number,
  highlightIndices?: number[],
  sortedIndices?: number[]
): 'pivot' | 'highlighted' | 'sorted' | 'default' {
  if (idx === pivotIndex) return 'pivot';
  if (highlightIndices?.includes(idx)) return 'highlighted';
  if (sortedIndices?.includes(idx)) return 'sorted';
  return 'default';
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function SortBars({
  array,
  highlightIndices,
  sortedIndices,
  pivotIndex,
  width = 480,
  height = 200,
  className = '',
}: SortBarsProps) {
  const max = Math.max(...array, 1);
  const n = array.length;

  // ── Responsive bar sizing — fits any container width / array length ─────────
  const MAX_BAR_W = 48;
  const MIN_BAR_W = 4;
  const MAX_GAP = 8;
  const MIN_GAP = 1;
  const idealGap = Math.max(MIN_GAP, Math.min(MAX_GAP, Math.floor(width / n / 8)));
  const barWidth = Math.max(
    MIN_BAR_W,
    Math.min(MAX_BAR_W, Math.floor((width - idealGap * Math.max(0, n - 1)) / n))
  );
  const gap = idealGap;

  // Hide value/index labels if bars get too narrow
  const showValue = barWidth >= 18;
  const showIndex = barWidth >= 12;
  // Reserve space below bar for value label (if shown) + index label
  const bottomReserve = (showIndex ? 14 : 0);
  const fillHeight = height - bottomReserve;

  return (
    <div
      className={`sort-bars-root ${className}`}
      style={{ width, height, gap }}
      role="img"
      aria-label={`Bar chart of array: ${array.join(', ')}`}
    >
      <AnimatePresence initial={false}>
        {array.map((val, idx) => {
          const state = barState(idx, pivotIndex, highlightIndices, sortedIndices);
          const barH = Math.max(4, Math.round((val / max) * fillHeight));

          return (
            <motion.div
              key={idx}
              className="sort-bar-col"
              layout
              transition={{
                layout: {
                  duration: 0.55,
                  ease: [0.34, 1.4, 0.64, 1],
                },
              }}
              style={{
                alignSelf: 'flex-end',
                width: barWidth,
              }}
              aria-label={`Value ${val}${state !== 'default' ? `, ${state}` : ''}`}
            >
              <motion.div
                className={`sort-bar-rect state-${state}`}
                style={{ height: barH, width: barWidth }}
                layout
                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              >
                {showValue && <span className="sort-bar-value">{val}</span>}
              </motion.div>

              {showIndex && <span className="sort-bar-index">{idx}</span>}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
