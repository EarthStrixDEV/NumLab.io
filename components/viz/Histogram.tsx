// Histogram — vertical bar chart for data distributions
// Pure SVG, no 'use client' needed

export interface HistogramProps {
  data: number[];
  bins?: number;
  color?: string;
  width?: number;
  height?: number;
  xLabel?: string;
  ariaLabel?: string;
}

function buildBins(data: number[], binCount: number): { lo: number; hi: number; count: number }[] {
  if (data.length === 0) return [];
  let min = data[0];
  let max = data[0];
  for (const v of data) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (min === max) { min -= 1; max += 1; }
  const step = (max - min) / binCount;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    lo: min + i * step,
    hi: min + (i + 1) * step,
    count: 0,
  }));
  for (const v of data) {
    const idx = Math.min(binCount - 1, Math.floor((v - min) / step));
    bins[idx].count++;
  }
  return bins;
}

function fmtTick(n: number): string {
  if (Math.abs(n) >= 1000) return (n / 1000).toFixed(1) + 'k';
  if (Math.abs(n) >= 100) return n.toFixed(0);
  if (Math.abs(n) >= 10) return n.toFixed(1);
  return n.toFixed(2).replace(/\.?0+$/, '');
}

export default function Histogram({
  data,
  bins: binCount = 20,
  color = 'var(--sky)',
  width = 200,
  height = 120,
  xLabel,
  ariaLabel = 'Histogram',
}: HistogramProps) {
  const PAD = { top: 8, right: 8, bottom: xLabel ? 36 : 24, left: 28 };
  const W = width - PAD.left - PAD.right;
  const H = height - PAD.top - PAD.bottom;

  const bins = buildBins(data, binCount);
  const maxCount = Math.max(1, ...bins.map((b) => b.count));
  const barW = W / (bins.length || 1);

  // X-axis ticks (every ~5 bins)
  const tickStep = Math.max(1, Math.round(bins.length / 4));
  const xTicks = bins.filter((_, i) => i % tickStep === 0 || i === bins.length - 1);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className="histogram-svg"
    >
      {/* Background */}
      <rect x={PAD.left} y={PAD.top} width={W} height={H} fill="var(--surface-2)" rx={4} />

      {/* Bars */}
      {bins.map((bin, i) => {
        const barH = (bin.count / maxCount) * H;
        const x = PAD.left + i * barW;
        const y = PAD.top + H - barH;
        return (
          <rect
            key={i}
            x={x + 0.5}
            y={y}
            width={Math.max(0, barW - 1)}
            height={barH}
            fill={color}
            opacity={0.8}
            aria-label={`${fmtTick(bin.lo)}–${fmtTick(bin.hi)}: ${bin.count}`}
          />
        );
      })}

      {/* Axis border */}
      <rect
        x={PAD.left}
        y={PAD.top}
        width={W}
        height={H}
        fill="none"
        stroke="var(--border)"
        strokeWidth={1}
        rx={4}
      />

      {/* X-axis ticks */}
      {xTicks.map((bin, i) => {
        const x = PAD.left + bins.indexOf(bin) * barW + barW / 2;
        return (
          <text
            key={i}
            x={x}
            y={PAD.top + H + 14}
            textAnchor="middle"
            fontSize={9}
            fontFamily="var(--font-mono)"
            fill="var(--text-tertiary)"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {fmtTick(bin.lo)}
          </text>
        );
      })}

      {/* Y-axis max count */}
      <text
        x={PAD.left - 4}
        y={PAD.top + 8}
        textAnchor="end"
        fontSize={9}
        fontFamily="var(--font-mono)"
        fill="var(--text-tertiary)"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {maxCount}
      </text>

      {/* X label */}
      {xLabel && (
        <text
          x={PAD.left + W / 2}
          y={height - 4}
          textAnchor="middle"
          fontSize={10}
          fontFamily="var(--font-inter)"
          fill="var(--text-tertiary)"
        >
          {xLabel}
        </text>
      )}
    </svg>
  );
}
