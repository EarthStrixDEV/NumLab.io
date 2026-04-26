// ─── Types ───────────────────────────────────────────────────────────────────

export type SlotState = 'empty' | 'occupied' | 'colliding' | 'active' | 'probed';

export interface HashSlot {
  index: number;
  keys: string[]; // chaining: multiple keys; probing: 0 or 1 key
  state: SlotState;
}

export interface HashTableProps {
  slots: HashSlot[];
  /** Width of container. Default 520. */
  width?: number;
  className?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const ROW_H = 36;
const INDEX_W = 36;
const SLOT_GAP = 6;

function slotStyle(state: SlotState): { bg: string; border: string; text: string } {
  switch (state) {
    case 'active':    return { bg: 'var(--gold-bg)',   border: 'var(--gold)',   text: 'var(--text)' };
    case 'colliding': return { bg: 'var(--peach-bg)',  border: 'var(--peach)', text: 'var(--text)' };
    case 'probed':    return { bg: 'var(--sky-bg)',    border: 'var(--sky)',   text: 'var(--text-secondary)' };
    case 'occupied':  return { bg: 'var(--surface-2)', border: 'var(--border-strong)', text: 'var(--text)' };
    default:          return { bg: 'var(--surface)',   border: 'var(--border)', text: 'var(--text-tertiary)' };
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function HashTable({ slots, width = 520, className = '' }: HashTableProps) {
  const totalH = slots.length * (ROW_H + SLOT_GAP);

  return (
    <div
      className={`hash-table-root ${className}`}
      style={{ width, display: 'flex', flexDirection: 'column', gap: SLOT_GAP }}
      role="table"
      aria-label={`Hash table with ${slots.length} slots`}
    >
      {slots.map((slot) => {
        const { bg, border, text } = slotStyle(slot.state);
        return (
          <div
            key={slot.index}
            role="row"
            style={{
              display: 'flex',
              alignItems: 'stretch',
              gap: 0,
              height: ROW_H,
              borderRadius: 8,
              overflow: 'hidden',
              border: `1.5px solid ${border}`,
              transition: 'border-color 200ms ease',
            }}
          >
            {/* Index label */}
            <div
              role="cell"
              aria-label={`Slot ${slot.index}`}
              style={{
                width: INDEX_W,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--surface-2)',
                borderRight: `1px solid ${border}`,
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: '600',
                color: 'var(--text-tertiary)',
                fontVariantNumeric: 'tabular-nums',
                transition: 'border-color 200ms ease',
              }}
            >
              {slot.index}
            </div>

            {/* Slot content */}
            <div
              role="cell"
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '0 12px',
                background: bg,
                transition: 'background 200ms ease',
                flexWrap: 'wrap',
                overflow: 'hidden',
              }}
            >
              {slot.keys.length === 0 ? (
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    color: 'var(--text-tertiary)',
                    fontStyle: 'italic',
                  }}
                >
                  empty
                </span>
              ) : (
                slot.keys.map((key, ki) => (
                  <span
                    key={ki}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '13px',
                      fontWeight: '600',
                      color: text,
                      background: ki > 0 ? 'var(--peach-bg)' : 'transparent',
                      padding: ki > 0 ? '1px 6px' : '0',
                      borderRadius: 4,
                      transition: 'color 200ms ease',
                    }}
                  >
                    {key}
                    {ki < slot.keys.length - 1 && (
                      <span style={{ color: 'var(--text-tertiary)', marginLeft: 4 }}>&#8594;</span>
                    )}
                  </span>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
