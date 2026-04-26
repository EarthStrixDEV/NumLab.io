// ThumbActivation — static activation function curve (ReLU / Sigmoid / Tanh)
// for ML/DL playground card thumbnails

type ActivationType = 'relu' | 'sigmoid' | 'tanh' | 'leaky-relu';

interface ThumbActivationProps {
  fn?: ActivationType;
}

// Map activation type → SVG path in 100×64 canvas
// x: 0..100 maps to input -3..+3
// y: 0..64 maps to output flipped (high y = low value in SVG coords)

function buildPath(fn: ActivationType): string {
  const points: [number, number][] = [];
  const N = 40;
  const X_MIN = -3, X_MAX = 3;
  const Y_MIN = -0.2, Y_MAX = 1.1;

  function activate(x: number): number {
    switch (fn) {
      case 'relu':       return Math.max(0, x);
      case 'leaky-relu': return x >= 0 ? x : 0.1 * x;
      case 'sigmoid':    return 1 / (1 + Math.exp(-x));
      case 'tanh':       return Math.tanh(x);
    }
  }

  // Normalize to SVG coords
  function toSVG(x: number, y: number): [number, number] {
    const svgX = ((x - X_MIN) / (X_MAX - X_MIN)) * 96 + 2;
    // Flip Y axis: high value = low SVG y
    const yMin = fn === 'tanh' ? -1.2 : Y_MIN;
    const yMax = fn === 'tanh' ?  1.2 : Y_MAX;
    const svgY = 60 - ((y - yMin) / (yMax - yMin)) * 54;
    return [svgX, svgY];
  }

  for (let i = 0; i <= N; i++) {
    const x = X_MIN + (i / N) * (X_MAX - X_MIN);
    const y = activate(x);
    points.push(toSVG(x, y));
  }

  return points.map(([sx, sy], i) => `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`).join(' ');
}

const FN_LABELS: Record<ActivationType, string> = {
  'relu':       'ReLU',
  'sigmoid':    'sigmoid',
  'tanh':       'tanh',
  'leaky-relu': 'Leaky ReLU',
};

export default function ThumbActivation({ fn = 'relu' }: ThumbActivationProps) {
  const path = buildPath(fn);

  // Zero lines
  const zeroX = 2 + ((-0 - (-3)) / 6) * 96; // x=0 maps to center-ish
  const zeroY = fn === 'tanh' ? 60 - ((0 - (-1.2)) / 2.4) * 54 : 60 - ((0 - (-0.2)) / 1.3) * 54;

  return (
    <svg
      width={100}
      height={64}
      viewBox="0 0 100 64"
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Axes */}
      <line x1={2} y1={zeroY} x2={98} y2={zeroY} stroke="var(--border)" strokeWidth={0.8} />
      <line x1={zeroX} y1={4} x2={zeroX} y2={62} stroke="var(--border)" strokeWidth={0.8} />

      {/* Activation curve */}
      <path
        d={path}
        fill="none"
        stroke="var(--lilac)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Label */}
      <text
        x={4} y={10}
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 7,
          fill: 'var(--text-tertiary)',
        }}
      >
        {FN_LABELS[fn]}
      </text>
    </svg>
  );
}
