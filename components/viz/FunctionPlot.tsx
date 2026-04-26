// FunctionPlot — generic f(x) plotter with axes, grid, optional markers and crosshair
// Pure SVG, no 'use client' needed

export interface FunctionPlotProps {
  fn: (x: number) => number;
  domain: [number, number];
  range?: [number, number];
  samples?: number;
  width?: number;
  height?: number;
  strokeColor?: string;
  fill?: boolean;
  markers?: { x: number; label?: string; color?: string }[];
  crosshair?: { x: number; y: number } | null;
  gridSpacing?: number;
  xLabel?: string;
  yLabel?: string;
  ariaLabel?: string;
  // Optional secondary curve (derivative, etc.)
  fnSecondary?: (x: number) => number;
  secondaryColor?: string;
  secondaryDash?: string;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function fmtAxis(n: number): string {
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 100) return n.toFixed(0);
  if (abs >= 10) return n.toFixed(1);
  return n.toFixed(2).replace(/\.?0+$/, '');
}

export default function FunctionPlot({
  fn,
  domain,
  range,
  samples = 200,
  width = 480,
  height = 280,
  strokeColor = 'var(--sky)',
  fill = false,
  markers = [],
  crosshair = null,
  gridSpacing = 1,
  xLabel,
  yLabel,
  ariaLabel = 'Function plot',
  fnSecondary,
  secondaryColor = 'var(--lilac)',
  secondaryDash = '5 3',
}: FunctionPlotProps) {
  const PAD = { top: 20, right: 20, bottom: 28, left: 32 };
  const W = width - PAD.left - PAD.right;
  const H = height - PAD.top - PAD.bottom;

  const [xMin, xMax] = domain;
  const xRange = xMax - xMin;

  // Sample primary function to determine y range
  const xs = Array.from({ length: samples }, (_, i) => xMin + (i / (samples - 1)) * xRange);
  const ys = xs.map((x) => {
    try { const v = fn(x); return isFinite(v) ? v : null; } catch { return null; }
  });

  const validYs = ys.filter((y): y is number => y !== null);
  let yMin: number;
  let yMax: number;

  if (range) {
    [yMin, yMax] = range;
  } else {
    if (validYs.length === 0) { yMin = -1; yMax = 1; }
    else {
      yMin = Math.min(...validYs);
      yMax = Math.max(...validYs);
      if (yMin === yMax) { yMin -= 1; yMax += 1; }
      // Add 10% padding
      const pad = (yMax - yMin) * 0.1;
      yMin -= pad;
      yMax += pad;
    }
  }

  const yRange = yMax - yMin;

  // Coordinate mappers
  function toSvgX(x: number): number {
    return PAD.left + ((x - xMin) / xRange) * W;
  }
  function toSvgY(y: number): number {
    return PAD.top + H - ((y - yMin) / yRange) * H;
  }

  // Build SVG path for a function
  function buildPath(f: (x: number) => number): string {
    let d = '';
    let penDown = false;
    for (let i = 0; i < samples; i++) {
      const x = xMin + (i / (samples - 1)) * xRange;
      let y: number | null = null;
      try {
        const v = f(x);
        if (isFinite(v)) y = v;
      } catch { /* skip */ }

      if (y === null || y < yMin - yRange || y > yMax + yRange) {
        penDown = false;
        continue;
      }

      const sx = toSvgX(x);
      const sy = clamp(toSvgY(y), PAD.top - 2, PAD.top + H + 2);

      if (!penDown) {
        d += `M${sx.toFixed(1)},${sy.toFixed(1)}`;
        penDown = true;
      } else {
        d += `L${sx.toFixed(1)},${sy.toFixed(1)}`;
      }
    }
    return d;
  }

  const primaryPath = buildPath(fn);
  const secondaryPath = fnSecondary ? buildPath(fnSecondary) : '';

  // Fill path (close to x-axis or bottom)
  const zeroY = clamp(toSvgY(0), PAD.top, PAD.top + H);
  const fillPath = fill && primaryPath
    ? `${primaryPath} L${toSvgX(xMax).toFixed(1)},${zeroY.toFixed(1)} L${toSvgX(xMin).toFixed(1)},${zeroY.toFixed(1)} Z`
    : '';

  // Grid lines
  const gridLinesX: number[] = [];
  const startX = Math.ceil(xMin / gridSpacing) * gridSpacing;
  for (let gx = startX; gx <= xMax + 0.001; gx += gridSpacing) {
    if (Math.abs(gx) > 0.0001 || gx === 0) gridLinesX.push(gx);
  }

  const gridLinesY: number[] = [];
  const startY = Math.ceil(yMin / gridSpacing) * gridSpacing;
  for (let gy = startY; gy <= yMax + 0.001; gy += gridSpacing) {
    gridLinesY.push(gy);
  }

  // Axis positions
  const axisYpx = clamp(toSvgY(0), PAD.top, PAD.top + H);
  const axisXpx = clamp(toSvgX(0), PAD.left, PAD.left + W);

  // Crosshair readout position
  const chReadoutX = crosshair ? (crosshair.x > (xMin + xMax) / 2 ? PAD.left + 4 : PAD.left + W - 60) : 0;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className="function-plot-svg"
    >
      <defs>
        <clipPath id="fp-clip">
          <rect x={PAD.left} y={PAD.top} width={W} height={H} />
        </clipPath>
      </defs>

      {/* Background */}
      <rect
        x={PAD.left} y={PAD.top} width={W} height={H}
        className="fp-bg"
        aria-hidden="true"
      />

      {/* Grid lines — vertical (x) */}
      {gridLinesX.map((gx) => (
        <line
          key={`gx-${gx}`}
          x1={toSvgX(gx).toFixed(1)} y1={PAD.top}
          x2={toSvgX(gx).toFixed(1)} y2={PAD.top + H}
          className="fp-grid"
          aria-hidden="true"
        />
      ))}

      {/* Grid lines — horizontal (y) */}
      {gridLinesY.map((gy) => (
        <line
          key={`gy-${gy}`}
          x1={PAD.left} y1={toSvgY(gy).toFixed(1)}
          x2={PAD.left + W} y2={toSvgY(gy).toFixed(1)}
          className="fp-grid"
          aria-hidden="true"
        />
      ))}

      {/* X axis */}
      <line
        x1={PAD.left} y1={axisYpx}
        x2={PAD.left + W} y2={axisYpx}
        className="fp-axis"
        aria-hidden="true"
      />
      {/* Y axis */}
      <line
        x1={axisXpx} y1={PAD.top}
        x2={axisXpx} y2={PAD.top + H}
        className="fp-axis"
        aria-hidden="true"
      />

      {/* X axis tick labels */}
      {gridLinesX.filter((_, i) => i % Math.max(1, Math.floor(gridLinesX.length / 8)) === 0).map((gx) => (
        <text
          key={`lx-${gx}`}
          x={toSvgX(gx)}
          y={axisYpx + 14}
          className="fp-axis-label"
          textAnchor="middle"
          aria-hidden="true"
        >
          {fmtAxis(gx)}
        </text>
      ))}

      {/* Y axis tick labels */}
      {gridLinesY.filter((_, i) => i % Math.max(1, Math.floor(gridLinesY.length / 6)) === 0).map((gy) => (
        <text
          key={`ly-${gy}`}
          x={axisXpx - 4}
          y={toSvgY(gy) + 4}
          className="fp-axis-label"
          textAnchor="end"
          aria-hidden="true"
        >
          {fmtAxis(gy)}
        </text>
      ))}

      {/* xLabel (bottom-right) */}
      {xLabel && (
        <text
          x={PAD.left + W}
          y={PAD.top + H + 24}
          className="fp-domain-label"
          textAnchor="end"
          aria-hidden="true"
        >
          {xLabel}
        </text>
      )}

      {/* yLabel (top-left) */}
      {yLabel && (
        <text
          x={PAD.left - 4}
          y={PAD.top - 4}
          className="fp-domain-label"
          textAnchor="start"
          aria-hidden="true"
        >
          {yLabel}
        </text>
      )}

      {/* Fill under primary curve */}
      {fill && fillPath && (
        <path
          d={fillPath}
          className="fp-fill"
          clipPath="url(#fp-clip)"
          aria-hidden="true"
          style={{ fill: strokeColor, opacity: 0.12 }}
        />
      )}

      {/* Secondary curve (e.g. derivative) */}
      {fnSecondary && secondaryPath && (
        <path
          d={secondaryPath}
          className="fp-curve-secondary"
          clipPath="url(#fp-clip)"
          aria-hidden="true"
          style={{ stroke: secondaryColor, strokeDasharray: secondaryDash }}
        />
      )}

      {/* Primary curve */}
      {primaryPath && (
        <path
          d={primaryPath}
          className="fp-curve"
          clipPath="url(#fp-clip)"
          aria-hidden="true"
          style={{ stroke: strokeColor }}
        />
      )}

      {/* Markers */}
      {markers.map((m, idx) => {
        let my: number;
        try { my = fn(m.x); } catch { return null; }
        if (!isFinite(my)) return null;
        const mx = toSvgX(m.x);
        const msy = clamp(toSvgY(my), PAD.top, PAD.top + H);
        const markerColor = m.color || 'var(--peach)';
        return (
          <g key={idx} aria-label={m.label ? `marker at x=${m.x}: ${m.label}` : `marker at x=${m.x}`}>
            <circle
              cx={mx} cy={msy} r={4}
              className="fp-marker"
              style={{ fill: markerColor, stroke: markerColor }}
            />
            {m.label && (
              <text
                x={mx + 6} y={msy - 6}
                className="fp-marker-label"
                style={{ fill: markerColor }}
                aria-hidden="true"
              >
                {m.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Crosshair */}
      {crosshair && (() => {
        const cx = clamp(toSvgX(crosshair.x), PAD.left, PAD.left + W);
        const cy2 = clamp(toSvgY(crosshair.y), PAD.top, PAD.top + H);
        return (
          <g aria-label={`crosshair at x=${fmtAxis(crosshair.x)}, y=${fmtAxis(crosshair.y)}`}>
            <line x1={cx} y1={PAD.top} x2={cx} y2={PAD.top + H} className="fp-crosshair" aria-hidden="true" />
            <line x1={PAD.left} y1={cy2} x2={PAD.left + W} y2={cy2} className="fp-crosshair" aria-hidden="true" />
            <circle cx={cx} cy={cy2} r={4} className="fp-crosshair-dot" aria-hidden="true" />
            <text
              x={chReadoutX + 4} y={PAD.top + 14}
              className="fp-crosshair-readout"
              aria-hidden="true"
            >
              ({fmtAxis(crosshair.x)}, {fmtAxis(crosshair.y)})
            </text>
          </g>
        );
      })()}
    </svg>
  );
}
