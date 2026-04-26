// ─── Types ───────────────────────────────────────────────────────────────────

export type TreeNodeState = 'default' | 'new' | 'swapping' | 'settled' | 'root';

export interface TreeNode {
  value: number;
  index: number; // 0-based heap array index
  state?: TreeNodeState;
}

export interface TreeVizProps {
  /** Heap array (index 0 = root). Length determines tree shape. */
  nodes: TreeNode[];
  /** Max nodes shown. Default 15 (4 levels). */
  maxNodes?: number;
  width?: number;
  height?: number;
  nodeRadius?: number;
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function treeLayout(
  count: number,
  width: number,
  height: number,
  nodeRadius: number
): Array<{ x: number; y: number }> {
  const positions: Array<{ x: number; y: number }> = [];
  const levels = Math.ceil(Math.log2(count + 1));
  const levelH = (height - nodeRadius * 2) / Math.max(levels - 1, 1);

  for (let i = 0; i < count; i++) {
    const level = Math.floor(Math.log2(i + 1));
    const levelStart = Math.pow(2, level) - 1;
    const posInLevel = i - levelStart;
    const nodesInLevel = Math.pow(2, level);
    const x = (width / (nodesInLevel + 1)) * (posInLevel + 1);
    const y = nodeRadius + level * levelH;
    positions.push({ x, y });
  }

  return positions;
}

function nodeColor(state: TreeNodeState = 'default'): { fill: string; stroke: string } {
  switch (state) {
    case 'new':      return { fill: 'var(--gold-bg)',  stroke: 'var(--gold)' };
    case 'swapping': return { fill: 'var(--peach-bg)', stroke: 'var(--peach)' };
    case 'settled':  return { fill: 'var(--sage-bg)',  stroke: 'var(--sage)' };
    case 'root':     return { fill: 'var(--sky-bg)',   stroke: 'var(--sky)' };
    default:         return { fill: 'var(--surface-2)', stroke: 'var(--border-strong)' };
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function TreeViz({
  nodes,
  maxNodes = 15,
  width = 480,
  height = 280,
  nodeRadius = 20,
  className = '',
}: TreeVizProps) {
  const visible = nodes.slice(0, maxNodes);
  const count = visible.length;
  const positions = treeLayout(count, width, height, nodeRadius);

  return (
    <svg
      className={`tree-viz-root ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-label={`Binary tree with ${count} nodes`}
      role="img"
    >
      {/* Edges */}
      <g aria-hidden="true">
        {visible.map((node, i) => {
          if (i === 0) return null;
          const parentIdx = Math.floor((i - 1) / 2);
          const from = positions[parentIdx];
          const to = positions[i];
          if (!from || !to) return null;
          // Shorten line by nodeRadius at each end
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const ox = (dx / dist) * nodeRadius;
          const oy = (dy / dist) * nodeRadius;
          return (
            <line
              key={`edge-${i}`}
              x1={from.x + ox}
              y1={from.y + oy}
              x2={to.x - ox}
              y2={to.y - oy}
              style={{ stroke: 'var(--border-strong)', strokeWidth: 1.5 }}
            />
          );
        })}
      </g>

      {/* Nodes */}
      <g>
        {visible.map((node, i) => {
          const pos = positions[i];
          if (!pos) return null;
          const { fill, stroke } = nodeColor(node.state);
          const isSwapping = node.state === 'swapping';

          return (
            <g key={node.index} aria-label={`Node ${node.value}${node.state ? `, ${node.state}` : ''}`}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r={nodeRadius}
                style={{
                  fill,
                  stroke,
                  strokeWidth: isSwapping ? 2.5 : 1.5,
                  transition: 'fill 200ms ease, stroke 200ms ease',
                }}
              />
              <text
                x={pos.x}
                y={pos.y}
                dominantBaseline="central"
                textAnchor="middle"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  fontWeight: '600',
                  fill: 'var(--text)',
                  fontVariantNumeric: 'tabular-nums',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              >
                {node.value}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
