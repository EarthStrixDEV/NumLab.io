// ThumbGraph — static graph SVG for playground card thumbnails
// Matches home-v2.html .thumb-graph pattern

export default function ThumbGraph() {
  // A small fixed graph: 5 nodes, 5 edges — hand-tuned positions
  const nodes = [
    { id: 'A', x: 18,  y: 30 },
    { id: 'B', x: 55,  y: 10 },
    { id: 'C', x: 82,  y: 35 },
    { id: 'D', x: 65,  y: 54 },
    { id: 'E', x: 30,  y: 54 },
  ];

  const edges: [string, string][] = [
    ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'A'], ['B', 'D'],
  ];

  const R = 7; // node radius

  function getNode(id: string) {
    return nodes.find((n) => n.id === id)!;
  }

  return (
    <svg
      width={100}
      height={64}
      viewBox="0 0 100 64"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Edges */}
      {edges.map(([a, b], i) => {
        const na = getNode(a);
        const nb = getNode(b);
        return (
          <line
            key={i}
            x1={na.x} y1={na.y}
            x2={nb.x} y2={nb.y}
            stroke="var(--border-strong)"
            strokeWidth={1.2}
          />
        );
      })}

      {/* Nodes */}
      {nodes.map((n, i) => (
        <g key={n.id}>
          <circle
            cx={n.x} cy={n.y} r={R}
            fill={i === 0 ? 'var(--sky-bg)' : 'var(--surface-2)'}
            stroke={i === 0 ? 'var(--sky)' : 'var(--border-strong)'}
            strokeWidth={1.5}
          />
          <text
            x={n.x} y={n.y}
            dominantBaseline="central"
            textAnchor="middle"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 7,
              fontWeight: 600,
              fill: 'var(--text-secondary)',
              pointerEvents: 'none',
            }}
          >
            {n.id}
          </text>
        </g>
      ))}
    </svg>
  );
}
