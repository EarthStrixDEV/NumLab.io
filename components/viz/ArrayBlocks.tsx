// ─── Types ───────────────────────────────────────────────────────────────────

export type BlockState = 'default' | 'active' | 'eliminated' | 'found' | 'mid' | 'lo' | 'hi';

export interface ArrayBlock {
  value: number;
  index: number;
  state: BlockState;
}

export interface ArrayBlocksProps {
  blocks: ArrayBlock[];
  /** Width of entire container. Default 560. */
  width?: number;
  /** Height of entire SVG. Default 80. */
  height?: number;
  className?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const BLOCK_W = 44;
const BLOCK_H = 44;
const GAP = 6;
const LABEL_H = 16;
const TOTAL_H = BLOCK_H + LABEL_H + 8;

function stateColor(s: BlockState): { fill: string; stroke: string; text: string } {
  switch (s) {
    case 'mid':      return { fill: 'var(--gold-bg)',   stroke: 'var(--gold)',   text: 'var(--text)' };
    case 'active':   return { fill: 'var(--sky-bg)',    stroke: 'var(--sky)',    text: 'var(--text)' };
    case 'found':    return { fill: 'var(--sage-bg)',   stroke: 'var(--sage)',   text: 'var(--text)' };
    case 'eliminated': return { fill: 'var(--surface-2)', stroke: 'var(--border)', text: 'var(--text-tertiary)' };
    default:         return { fill: 'var(--surface)',   stroke: 'var(--border-strong)', text: 'var(--text)' };
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function ArrayBlocks({
  blocks,
  width = 560,
  height = TOTAL_H,
  className = '',
}: ArrayBlocksProps) {
  const totalW = blocks.length * (BLOCK_W + GAP) - GAP;
  const startX = Math.max(0, (width - totalW) / 2);

  return (
    <svg
      className={`array-blocks-root ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-label={`Array of ${blocks.length} elements`}
      role="img"
    >
      {blocks.map((block, i) => {
        const x = startX + i * (BLOCK_W + GAP);
        const { fill, stroke, text } = stateColor(block.state);

        return (
          <g key={block.index} aria-label={`Index ${block.index}, value ${block.value}, state ${block.state}`}>
            {/* Block rect */}
            <rect
              x={x}
              y={0}
              width={BLOCK_W}
              height={BLOCK_H}
              rx={8}
              style={{ fill, stroke, strokeWidth: block.state === 'mid' ? 2 : 1.5, transition: 'fill 200ms ease, stroke 200ms ease' }}
            />
            {/* Value */}
            <text
              x={x + BLOCK_W / 2}
              y={BLOCK_H / 2}
              dominantBaseline="central"
              textAnchor="middle"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '14px',
                fontWeight: block.state === 'mid' || block.state === 'found' ? '700' : '500',
                fill: text,
                fontVariantNumeric: 'tabular-nums',
                transition: 'fill 200ms ease',
              }}
            >
              {block.value}
            </text>
            {/* Index label */}
            <text
              x={x + BLOCK_W / 2}
              y={BLOCK_H + 10}
              dominantBaseline="hanging"
              textAnchor="middle"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                fill: 'var(--text-tertiary)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {block.index}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
