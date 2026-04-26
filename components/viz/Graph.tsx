// ─── Types ───────────────────────────────────────────────────────────────────

export type NodeState = 'default' | 'visiting' | 'visited' | 'start' | 'end';
export type EdgeState = 'default' | 'active' | 'path';

export interface GraphNode {
  id: string;
  x: number;
  y: number;
  state?: NodeState;
}

export interface GraphEdge {
  from: string;
  to: string;
  directed?: boolean;
  state?: EdgeState;
}

export interface GraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** If provided, component becomes 'use client' — but we keep it server-compatible
   *  by accepting it as an optional prop and only attaching if defined. */
  onNodeClick?: (id: string) => void;
  width?: number;
  height?: number;
  /** Node circle radius in px. Default 14. */
  nodeRadius?: number;
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getNode(nodes: GraphNode[], id: string): GraphNode | undefined {
  return nodes.find((n) => n.id === id);
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Graph({
  nodes,
  edges,
  onNodeClick,
  width = 320,
  height = 240,
  nodeRadius = 14,
  className = '',
}: GraphProps) {
  const isInteractive = typeof onNodeClick === 'function';

  return (
    <svg
      className={`graph-root graph-svg ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-label={`Graph with ${nodes.length} nodes and ${edges.length} edges`}
      role={isInteractive ? 'group' : 'img'}
    >
      {/* Edges rendered first (behind nodes) */}
      <g aria-hidden="true">
        {edges.map((edge, ei) => {
          const fromNode = getNode(nodes, edge.from);
          const toNode = getNode(nodes, edge.to);
          if (!fromNode || !toNode) return null;

          const stateClass = `state-${edge.state ?? 'default'}`;

          // Shorten line so it doesn't overlap node circles
          const dx = toNode.x - fromNode.x;
          const dy = toNode.y - fromNode.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const ox = (dx / dist) * nodeRadius;
          const oy = (dy / dist) * nodeRadius;

          return (
            <line
              key={`edge-${ei}`}
              className={`graph-edge ${stateClass}`}
              x1={fromNode.x + ox}
              y1={fromNode.y + oy}
              x2={toNode.x - ox}
              y2={toNode.y - oy}
            />
          );
        })}
      </g>

      {/* Nodes */}
      <g>
        {nodes.map((node) => {
          const stateClass = `state-${node.state ?? 'default'}`;
          return (
            <g key={node.id}>
              <circle
                className={`graph-node ${stateClass}${isInteractive ? ' clickable' : ''}`}
                cx={node.x}
                cy={node.y}
                r={nodeRadius}
                role={isInteractive ? 'button' : undefined}
                aria-label={`Node ${node.id}${node.state && node.state !== 'default' ? `, state: ${node.state}` : ''}`}
                tabIndex={isInteractive ? 0 : undefined}
                onClick={isInteractive ? () => onNodeClick(node.id) : undefined}
                onKeyDown={
                  isInteractive
                    ? (e) => { if (e.key === 'Enter' || e.key === ' ') onNodeClick(node.id); }
                    : undefined
                }
              />
              <text
                className="graph-node-label"
                x={node.x}
                y={node.y}
                aria-hidden="true"
              >
                {node.id}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
