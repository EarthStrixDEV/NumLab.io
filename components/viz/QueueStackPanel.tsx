'use client';

import { motion, AnimatePresence } from 'framer-motion';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface QueueStackPanelProps {
  /** Items in the structure (in display order — first item = next to process) */
  items: string[];
  /** 'queue' = FIFO (BFS), 'stack' = LIFO (DFS) */
  mode: 'queue' | 'stack';
  /** Accent color token name. 'sky' | 'peach' */
  color?: 'sky' | 'peach';
  /** Label shown at top */
  label?: string;
  width?: number;
  className?: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

const ITEM_H = 32;
const ITEM_GAP = 4;
const MAX_VISIBLE = 8;

export default function QueueStackPanel({
  items,
  mode,
  color = 'sky',
  label,
  width = 160,
  className = '',
}: QueueStackPanelProps) {
  const accentBg = color === 'sky' ? 'var(--sky-bg)' : 'var(--peach-bg)';
  const accentBorder = color === 'sky' ? 'var(--sky)' : 'var(--peach)';
  const accentText = color === 'sky' ? 'var(--sky)' : 'var(--peach)';

  // For queue: first item is "next" (front). For stack: first item is "top".
  const visible = items.slice(0, MAX_VISIBLE);

  return (
    <div
      className={`qs-panel-root ${className}`}
      style={{ width, display: 'flex', flexDirection: 'column', gap: 8 }}
      role="region"
      aria-label={`${mode === 'queue' ? 'Queue (BFS)' : 'Stack (DFS)'}`}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            fontWeight: '600',
            color: accentText,
            letterSpacing: '0.04em',
          }}
        >
          {label ?? (mode === 'queue' ? 'Queue' : 'Stack')}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: 'var(--text-tertiary)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {mode === 'queue' ? 'FIFO' : 'LIFO'}
        </span>
      </div>

      {/* Arrow label */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          color: 'var(--text-tertiary)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
        aria-hidden="true"
      >
        {mode === 'queue' ? '← dequeue next' : '↑ pop next'}
      </div>

      {/* Items */}
      <div
        style={{ display: 'flex', flexDirection: 'column', gap: ITEM_GAP, minHeight: ITEM_H }}
        role="list"
      >
        <AnimatePresence initial={false}>
          {visible.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                height: ITEM_H,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px dashed var(--border)',
                borderRadius: 6,
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--text-tertiary)',
                fontStyle: 'italic',
              }}
            >
              empty
            </motion.div>
          ) : (
            visible.map((item, i) => (
              <motion.div
                key={item + i}
                role="listitem"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: ITEM_H }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: ITEM_H,
                  borderRadius: 6,
                  border: `1.5px solid ${i === 0 ? accentBorder : 'var(--border)'}`,
                  background: i === 0 ? accentBg : 'var(--surface-2)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  fontWeight: i === 0 ? '700' : '500',
                  color: i === 0 ? 'var(--text)' : 'var(--text-secondary)',
                  transition: 'border-color 150ms ease, background 150ms ease',
                  overflow: 'hidden',
                }}
                aria-label={`${i === 0 ? 'Next: ' : ''}${item}`}
              >
                {item}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {items.length > MAX_VISIBLE && (
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: 'var(--text-tertiary)',
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          +{items.length - MAX_VISIBLE} more
        </div>
      )}

      {/* Enqueue arrow */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          color: 'var(--text-tertiary)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          textAlign: 'right',
        }}
        aria-hidden="true"
      >
        {mode === 'queue' ? 'enqueue →' : 'push ↓'}
      </div>
    </div>
  );
}
