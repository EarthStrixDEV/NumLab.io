'use client';

import { motion, AnimatePresence } from 'framer-motion';

// ─── Types ───────────────────────────────────────────────────────────────────

export type FrameState = 'active' | 'pending' | 'returned';

export interface StackFrame {
  id: string;
  label: string;       // e.g. "fact(5)"
  args: string;        // e.g. "n = 5"
  returnVal?: string;  // e.g. "120" — shown when returned
  state: FrameState;
}

export interface CallStackProps {
  frames: StackFrame[];
  /** Max frames visible before scrolling. Default 6. */
  maxVisible?: number;
  width?: number;
  className?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const FRAME_H = 56;
const FRAME_GAP = 6;

function frameStyle(state: FrameState): { bg: string; border: string; labelColor: string } {
  switch (state) {
    case 'active':   return { bg: 'var(--gold-bg)',   border: 'var(--gold)',   labelColor: 'var(--text)' };
    case 'returned': return { bg: 'var(--sage-bg)',   border: 'var(--sage)',   labelColor: 'var(--text-secondary)' };
    default:         return { bg: 'var(--sky-bg)',    border: 'var(--sky)',    labelColor: 'var(--text-secondary)' };
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function CallStack({
  frames,
  maxVisible = 6,
  width = 280,
  className = '',
}: CallStackProps) {
  // Stack grows upward — newest frame on top
  const visibleFrames = [...frames].slice(-maxVisible);
  const displayFrames = [...visibleFrames].reverse(); // top frame first visually

  return (
    <div
      className={`call-stack-root ${className}`}
      style={{ width, display: 'flex', flexDirection: 'column', gap: FRAME_GAP }}
      role="list"
      aria-label="Call stack"
    >
      {/* Stack top label */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.06em',
          color: 'var(--text-tertiary)',
          textTransform: 'lowercase',
          marginBottom: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>{'// call stack · top'}</span>
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{frames.length} frame{frames.length !== 1 ? 's' : ''}</span>
      </div>

      <AnimatePresence initial={false}>
        {displayFrames.map((frame) => {
          const { bg, border, labelColor } = frameStyle(frame.state);
          return (
            <motion.div
              key={frame.id}
              role="listitem"
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: FRAME_H }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderRadius: 8,
                border: `1.5px solid ${border}`,
                background: bg,
                padding: '8px 12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 4,
                overflow: 'hidden',
                transition: 'border-color 200ms ease, background 200ms ease',
              }}
              aria-label={`Frame ${frame.label}, state ${frame.state}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    fontWeight: '600',
                    color: labelColor,
                  }}
                >
                  {frame.label}
                </span>
                {frame.returnVal !== undefined && (
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      fontWeight: '700',
                      color: 'var(--sage)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    = {frame.returnVal}
                  </span>
                )}
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--text-tertiary)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {frame.args}
              </span>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Bottom label */}
      <div
        style={{
          borderTop: '1px dashed var(--border)',
          marginTop: 4,
          paddingTop: 6,
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'var(--text-tertiary)',
          textAlign: 'center',
          letterSpacing: '0.04em',
        }}
        aria-hidden="true"
      >
        bottom of stack
      </div>
    </div>
  );
}
