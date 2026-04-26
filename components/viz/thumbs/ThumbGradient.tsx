// ThumbGradient — static gradient descent loss curve for playground card thumbnail

export default function ThumbGradient() {
  const W = 100;
  const H = 64;

  // A smooth exponential-decay-like curve: high on left, low on right
  // Points hand-tuned to look like a loss curve descending with slight S-shape
  const points: [number, number][] = [
    [2, 58], [10, 50], [18, 40], [26, 32], [34, 26],
    [42, 22], [50, 19], [58, 17], [66, 15.5], [74, 14.5],
    [82, 14], [90, 13.5], [98, 13.2],
  ];

  // Build SVG polyline path
  const d = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`)
    .join(' ');

  // Gradient ball: current position marker ~⅓ of the way
  const markerIdx = 4;
  const [mx, my] = points[markerIdx];

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Axis lines */}
      <line x1={2} y1={H - 4} x2={W - 2} y2={H - 4} stroke="var(--border)" strokeWidth={0.8} />
      <line x1={2} y1={2} x2={2} y2={H - 4} stroke="var(--border)" strokeWidth={0.8} />

      {/* Loss curve */}
      <path
        d={d}
        fill="none"
        stroke="var(--lilac)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Current step marker */}
      <circle cx={mx} cy={my} r={4} fill="var(--lilac)" />

      {/* Dashed drop line to x-axis */}
      <line
        x1={mx} y1={my}
        x2={mx} y2={H - 4}
        stroke="var(--lilac)"
        strokeWidth={1}
        strokeDasharray="2 2"
        opacity={0.5}
      />

      {/* Labels */}
      <text
        x={3} y={10}
        style={{ fontFamily: 'var(--font-mono)', fontSize: 7, fill: 'var(--text-tertiary)' }}
      >
        loss
      </text>
      <text
        x={W - 18} y={H - 6}
        style={{ fontFamily: 'var(--font-mono)', fontSize: 7, fill: 'var(--text-tertiary)' }}
      >
        iter
      </text>
    </svg>
  );
}
