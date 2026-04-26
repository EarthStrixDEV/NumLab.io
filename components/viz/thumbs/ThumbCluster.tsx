// ThumbCluster — static k-means cluster preview for playground card thumbnail

interface ThumbClusterProps {
  /** Number of clusters. Default 3. */
  k?: number;
}

// Pre-computed cluster data (points + centroids) for k=2, 3, 4
// Positions in 0..100 × 0..64 space

type ClusterDef = {
  color: string;
  centroid: [number, number];
  points: [number, number][];
};

const CLUSTER_CONFIGS: Record<number, ClusterDef[]> = {
  2: [
    {
      color: 'var(--sky)',
      centroid: [30, 28],
      points: [[22, 20], [35, 18], [25, 35], [38, 30], [20, 28]],
    },
    {
      color: 'var(--peach)',
      centroid: [70, 40],
      points: [[62, 32], [75, 26], [68, 48], [78, 44], [64, 42]],
    },
  ],
  3: [
    {
      color: 'var(--sky)',
      centroid: [22, 20],
      points: [[14, 14], [28, 12], [18, 28], [30, 24]],
    },
    {
      color: 'var(--peach)',
      centroid: [72, 18],
      points: [[65, 12], [80, 14], [70, 28], [82, 22]],
    },
    {
      color: 'var(--sage)',
      centroid: [48, 50],
      points: [[40, 44], [55, 42], [44, 56], [56, 58]],
    },
  ],
  4: [
    {
      color: 'var(--sky)',
      centroid: [18, 16],
      points: [[10, 10], [24, 12], [16, 24]],
    },
    {
      color: 'var(--peach)',
      centroid: [75, 16],
      points: [[68, 10], [82, 12], [74, 24]],
    },
    {
      color: 'var(--sage)',
      centroid: [18, 50],
      points: [[10, 44], [26, 46], [14, 56]],
    },
    {
      color: 'var(--lilac)',
      centroid: [75, 50],
      points: [[68, 44], [82, 46], [74, 58]],
    },
  ],
};

export default function ThumbCluster({ k = 3 }: ThumbClusterProps) {
  const clusters = CLUSTER_CONFIGS[k] ?? CLUSTER_CONFIGS[3];

  return (
    <svg
      width={100}
      height={64}
      viewBox="0 0 100 64"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {clusters.map((cl, ci) => (
        <g key={ci}>
          {/* Data points */}
          {cl.points.map(([x, y], pi) => (
            <circle
              key={pi}
              cx={x} cy={y} r={3}
              fill={cl.color}
              opacity={0.6}
            />
          ))}

          {/* Centroid (larger, solid) */}
          <circle
            cx={cl.centroid[0]}
            cy={cl.centroid[1]}
            r={5}
            fill={cl.color}
          />
          <circle
            cx={cl.centroid[0]}
            cy={cl.centroid[1]}
            r={5}
            fill="none"
            stroke="var(--surface)"
            strokeWidth={1.5}
          />

          {/* Lines from centroid to each point */}
          {cl.points.map(([x, y], pi) => (
            <line
              key={pi}
              x1={cl.centroid[0]} y1={cl.centroid[1]}
              x2={x} y2={y}
              stroke={cl.color}
              strokeWidth={0.6}
              opacity={0.3}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
