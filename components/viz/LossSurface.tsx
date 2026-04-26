'use client';

// LossSurface — 2D heatmap contour viz with draggable ball + trail
// Uses heatmap grid approach (simpler + more readable than marching squares)

import { useCallback, useRef } from 'react';

export interface LossSurfaceProps {
  lossFn: (x: number, y: number) => number;
  domain: { xMin: number; xMax: number; yMin: number; yMax: number };
  ball: { x: number; y: number };
  trail?: { x: number; y: number }[];
  onBallDrag?: (pos: { x: number; y: number }) => void;
  contourLevels?: number[];
  width?: number;
  height?: number;
  targetPoint?: { x: number; y: number };
  ariaLabel?: string;
}

// Grid resolution for heatmap sampling
const GRID_COLS = 80;
const GRID_ROWS = 60;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export default function LossSurface({
  lossFn,
  domain,
  ball,
  trail = [],
  onBallDrag,
  width = 420,
  height = 320,
  targetPoint,
  ariaLabel = 'Loss surface visualization',
}: LossSurfaceProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const PAD = { top: 20, right: 16, bottom: 28, left: 32 };
  const W = width - PAD.left - PAD.right;
  const H = height - PAD.top - PAD.bottom;

  const { xMin, xMax, yMin, yMax } = domain;
  const xRange = xMax - xMin;
  const yRange = yMax - yMin;

  // Map domain → SVG pixels
  function toSvgX(x: number): number {
    return PAD.left + ((x - xMin) / xRange) * W;
  }
  function toSvgY(y: number): number {
    // SVG y is flipped
    return PAD.top + (1 - (y - yMin) / yRange) * H;
  }

  // Map SVG pixels → domain
  function toDomainX(px: number): number {
    return xMin + ((px - PAD.left) / W) * xRange;
  }
  function toDomainY(py: number): number {
    return yMin + (1 - (py - PAD.top) / H) * yRange;
  }

  // Sample loss on a grid
  const cellW = W / GRID_COLS;
  const cellH = H / GRID_ROWS;

  // Pre-sample all values to normalize
  const gridValues: number[] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const gx = xMin + ((col + 0.5) / GRID_COLS) * xRange;
      const gy = yMin + (1 - (row + 0.5) / GRID_ROWS) * yRange;
      let v: number;
      try { v = lossFn(gx, gy); } catch { v = 0; }
      gridValues.push(isFinite(v) ? v : 0);
    }
  }

  const minVal = Math.min(...gridValues);
  const maxVal = Math.max(...gridValues);
  const valRange = maxVal - minVal || 1;

  // Interpolate between lilac-bg (low) and peach-bg (high)
  // We do this with inline opacity on two overlaid rects:
  // base = lilac-bg fill, overlay = peach-bg fill scaled by normalized value
  // Using a discrete set of opacity classes for CSS compliance
  function normalizedOpacity(val: number): number {
    return clamp((val - minVal) / valRange, 0, 1);
  }

  // Build heatmap cells as SVG rects
  const heatmapCells: React.JSX.Element[] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const idx = row * GRID_COLS + col;
      const t = normalizedOpacity(gridValues[idx]);
      const x = PAD.left + col * cellW;
      const y = PAD.top + row * cellH;

      // Blend lilac-bg → peach-bg via opacity trick
      // We render lilac-bg base + peach-bg overlay at opacity t
      heatmapCells.push(
        <rect
          key={idx}
          x={x.toFixed(1)}
          y={y.toFixed(1)}
          width={(cellW + 0.5).toFixed(1)}
          height={(cellH + 0.5).toFixed(1)}
          className="ls-cell"
          style={{ opacity: lerp(0.15, 0.85, t) }}
          aria-hidden="true"
        />
      );
    }
  }

  // Contour approximation via iso-value detection
  // We find cells that straddle a given level and draw a short line
  function buildContourLines(level: number): React.JSX.Element[] {
    const lines: React.JSX.Element[] = [];
    for (let row = 0; row < GRID_ROWS - 1; row++) {
      for (let col = 0; col < GRID_COLS - 1; col++) {
        const tl = gridValues[row * GRID_COLS + col];
        const tr = gridValues[row * GRID_COLS + col + 1];
        const bl = gridValues[(row + 1) * GRID_COLS + col];
        // Simple: if level crosses the top or left edge, draw a tiny mark
        const straddles =
          (tl <= level && tr >= level) ||
          (tl >= level && tr <= level) ||
          (tl <= level && bl >= level) ||
          (tl >= level && bl <= level);
        if (straddles) {
          const cx2 = PAD.left + (col + 0.5) * cellW;
          const cy2 = PAD.top + (row + 0.5) * cellH;
          lines.push(
            <circle
              key={`c${row}-${col}-${level}`}
              cx={cx2.toFixed(1)}
              cy={cy2.toFixed(1)}
              r={1.2}
              className="ls-contour-dot"
              aria-hidden="true"
            />
          );
        }
      }
    }
    return lines;
  }

  // Auto contour levels: log-spaced between min and max
  const autoLevels: number[] = [];
  const logMin = Math.log(Math.max(minVal + 0.001, 0.001));
  const logMax = Math.log(Math.max(maxVal, minVal + 0.01));
  const nLevels = 8;
  for (let i = 0; i <= nLevels; i++) {
    autoLevels.push(Math.exp(logMin + (i / nLevels) * (logMax - logMin)));
  }

  const allContourLines = autoLevels.flatMap(buildContourLines);

  // Ball SVG position
  const ballSx = toSvgX(ball.x);
  const ballSy = toSvgY(ball.y);

  // Trail points
  const trailPoints = trail.map((p) => ({ sx: toSvgX(p.x), sy: toSvgY(p.y) }));

  // Trail path
  let trailPath = '';
  if (trailPoints.length > 1) {
    trailPath = trailPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.sx.toFixed(1)},${p.sy.toFixed(1)}`)
      .join('');
  }

  // Click handler — map to domain coords
  const handleClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!onBallDrag || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const dx = clamp(toDomainX(px), xMin, xMax);
      const dy = clamp(toDomainY(py), yMin, yMax);
      onBallDrag({ x: dx, y: dy });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onBallDrag, xMin, xMax, yMin, yMax, W, H, PAD.left, PAD.top]
  );

  // Axis grid lines
  const gridStepX = xRange / 4;
  const gridStepY = yRange / 4;
  const axisLabelsX: number[] = [];
  for (let i = 0; i <= 4; i++) axisLabelsX.push(xMin + i * gridStepX);
  const axisLabelsY: number[] = [];
  for (let i = 0; i <= 4; i++) axisLabelsY.push(yMin + i * gridStepY);

  function fmtN(n: number): string {
    return Math.abs(n) >= 10 ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, '');
  }

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className="loss-surface-svg"
      onClick={handleClick}
      style={{ cursor: onBallDrag ? 'crosshair' : 'default' }}
    >
      <defs>
        <clipPath id="ls-clip">
          <rect x={PAD.left} y={PAD.top} width={W} height={H} />
        </clipPath>
      </defs>

      {/* Background base color (lilac-bg) */}
      <rect
        x={PAD.left} y={PAD.top} width={W} height={H}
        className="ls-bg"
        aria-hidden="true"
      />

      {/* Heatmap cells — peach overlay scaled by loss value */}
      <g clipPath="url(#ls-clip)" aria-hidden="true">
        {heatmapCells}
      </g>

      {/* Contour dots */}
      <g clipPath="url(#ls-clip)" aria-hidden="true" className="ls-contour-group">
        {allContourLines}
      </g>

      {/* Grid lines */}
      {axisLabelsX.map((gx) => (
        <line
          key={`glx-${gx}`}
          x1={toSvgX(gx).toFixed(1)} y1={PAD.top}
          x2={toSvgX(gx).toFixed(1)} y2={PAD.top + H}
          className="ls-grid"
          aria-hidden="true"
        />
      ))}
      {axisLabelsY.map((gy) => (
        <line
          key={`gly-${gy}`}
          x1={PAD.left} y1={toSvgY(gy).toFixed(1)}
          x2={PAD.left + W} y2={toSvgY(gy).toFixed(1)}
          className="ls-grid"
          aria-hidden="true"
        />
      ))}

      {/* Axis tick labels */}
      {axisLabelsX.map((gx) => (
        <text
          key={`alx-${gx}`}
          x={toSvgX(gx)}
          y={PAD.top + H + 16}
          className="ls-axis-label"
          textAnchor="middle"
          aria-hidden="true"
        >
          {fmtN(gx)}
        </text>
      ))}
      {axisLabelsY.map((gy) => (
        <text
          key={`aly-${gy}`}
          x={PAD.left - 4}
          y={toSvgY(gy) + 4}
          className="ls-axis-label"
          textAnchor="end"
          aria-hidden="true"
        >
          {fmtN(gy)}
        </text>
      ))}

      {/* Target point (minimum marker — sage X) */}
      {targetPoint && (() => {
        const tx = toSvgX(targetPoint.x);
        const ty = toSvgY(targetPoint.y);
        const s = 5;
        return (
          <g
            aria-label={`target minimum at (${fmtN(targetPoint.x)}, ${fmtN(targetPoint.y)})`}
            clipPath="url(#ls-clip)"
          >
            <line x1={tx - s} y1={ty - s} x2={tx + s} y2={ty + s} className="ls-target" />
            <line x1={tx + s} y1={ty - s} x2={tx - s} y2={ty + s} className="ls-target" />
          </g>
        );
      })()}

      {/* Trail path */}
      {trailPoints.length > 1 && (
        <path
          d={trailPath}
          className="ls-trail-line"
          clipPath="url(#ls-clip)"
          aria-hidden="true"
        />
      )}

      {/* Trail dots */}
      {trailPoints.map((p, i) => {
        const opacity = 0.2 + 0.8 * (i / Math.max(1, trailPoints.length - 1));
        return (
          <circle
            key={i}
            cx={p.sx.toFixed(1)}
            cy={p.sy.toFixed(1)}
            r={3}
            className="ls-trail-dot"
            style={{ opacity }}
            clipPath="url(#ls-clip)"
            aria-hidden="true"
          />
        );
      })}

      {/* Ball (current position) */}
      <circle
        cx={ballSx.toFixed(1)}
        cy={ballSy.toFixed(1)}
        r={7}
        className="ls-ball"
        clipPath="url(#ls-clip)"
        aria-label={`current position at (${fmtN(ball.x)}, ${fmtN(ball.y)})`}
      />
      {/* Ball inner highlight */}
      <circle
        cx={ballSx.toFixed(1)}
        cy={ballSy.toFixed(1)}
        r={3}
        className="ls-ball-inner"
        clipPath="url(#ls-clip)"
        aria-hidden="true"
      />
    </svg>
  );
}
