'use client';

// ScatterCanvas — interactive scatter plot with click-to-add, drag, overlays
// Used by: k-means, linear-regression, logistic-boundary, pca, decision-tree, svm, bias-variance

import { useRef, useCallback, useState } from 'react';

export interface ScatterPoint {
  x: number;
  y: number;
  class?: number;   // 0-3 → maps to sky/peach/sage/lilac
  color?: string;   // explicit override
  id?: string | number;
}

export interface ScatterOverlay {
  type: 'line';     // y = mx + b in domain coords
  m: number;
  b: number;
  color?: string;
  dash?: string;
}

export interface ScatterCanvasProps {
  points: ScatterPoint[];
  width?: number;
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  axes?: boolean;
  onAddPoint?: (pt: { x: number; y: number }) => void;
  onDragPoint?: (index: number, pt: { x: number; y: number }) => void;
  overlays?: ScatterOverlay[];
  /** Voronoi-style region fills — array of {cx,cy,color} centroids */
  regions?: { cx: number; cy: number; color: string }[];
  /** Extra SVG drawn below points (e.g. decision boundary path) */
  renderOverlaySvg?: (toSvgX: (x: number) => number, toSvgY: (y: number) => number) => React.ReactNode;
  centroids?: { x: number; y: number; color: string }[];
  ariaLabel?: string;
  pointRadius?: number;
}

// Domain colors for class indices
const CLASS_COLORS = [
  'var(--sky)',
  'var(--peach)',
  'var(--sage)',
  'var(--lilac)',
];
const CLASS_BG = [
  'var(--sky-bg)',
  'var(--peach-bg)',
  'var(--sage-bg)',
  'var(--lilac-bg)',
];

export default function ScatterCanvas({
  points,
  width = 420,
  height = 340,
  xDomain = [0, 10],
  yDomain = [0, 10],
  axes = true,
  onAddPoint,
  onDragPoint,
  overlays = [],
  regions,
  renderOverlaySvg,
  centroids,
  ariaLabel = 'Scatter plot',
  pointRadius = 5,
}: ScatterCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const PAD = { top: 12, right: 12, bottom: axes ? 28 : 12, left: axes ? 32 : 12 };
  const W = width - PAD.left - PAD.right;
  const H = height - PAD.top - PAD.bottom;

  const [xMin, xMax] = xDomain;
  const [yMin, yMax] = yDomain;
  const xRange = xMax - xMin;
  const yRange = yMax - yMin;

  const toSvgX = useCallback((x: number) => PAD.left + ((x - xMin) / xRange) * W, [PAD.left, xMin, xRange, W]);
  const toSvgY = useCallback((y: number) => PAD.top + (1 - (y - yMin) / yRange) * H, [PAD.top, yMin, yRange, H]);
  const fromSvgX = useCallback((sx: number) => xMin + ((sx - PAD.left) / W) * xRange, [xMin, PAD.left, W, xRange]);
  const fromSvgY = useCallback((sy: number) => yMin + (1 - (sy - PAD.top) / H) * yRange, [yMin, PAD.top, H, yRange]);

  // ─── Event helpers ────────────────────────────────────────────────────────

  const svgCoords = useCallback(
    (e: React.MouseEvent | React.TouchEvent): { sx: number; sy: number } => {
      const svg = svgRef.current;
      if (!svg) return { sx: 0, sy: 0 };
      const rect = svg.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      return {
        sx: (clientX - rect.left) * (width / rect.width),
        sy: (clientY - rect.top) * (height / rect.height),
      };
    },
    [width, height]
  );

  const handleSvgClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (dragging !== null) return;
    if (!onAddPoint) return;
    const { sx, sy } = svgCoords(e);
    const x = fromSvgX(sx);
    const y = fromSvgY(sy);
    if (x < xMin || x > xMax || y < yMin || y > yMax) return;
    onAddPoint({ x, y });
  }, [dragging, onAddPoint, fromSvgX, fromSvgY, svgCoords, xMin, xMax, yMin, yMax]);

  const handlePointMouseDown = useCallback((e: React.MouseEvent, index: number) => {
    if (!onDragPoint) return;
    e.stopPropagation();
    setDragging(index);
  }, [onDragPoint]);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (dragging === null || !onDragPoint) return;
    const { sx, sy } = svgCoords(e);
    const x = Math.max(xMin, Math.min(xMax, fromSvgX(sx)));
    const y = Math.max(yMin, Math.min(yMax, fromSvgY(sy)));
    onDragPoint(dragging, { x, y });
  }, [dragging, onDragPoint, fromSvgX, fromSvgY, svgCoords, xMin, xMax, yMin, yMax]);

  const handleMouseUp = useCallback(() => setDragging(null), []);

  // ─── Axis ticks ───────────────────────────────────────────────────────────

  function makeAxisTicks(min: number, max: number, count = 5): number[] {
    const step = (max - min) / count;
    return Array.from({ length: count + 1 }, (_, i) => min + i * step);
  }

  const xTicks = axes ? makeAxisTicks(xMin, xMax) : [];
  const yTicks = axes ? makeAxisTicks(yMin, yMax) : [];

  function fmtTick(n: number): string {
    if (Math.abs(n) >= 100) return n.toFixed(0);
    if (Number.isInteger(n) || Math.abs(n) >= 10) return n.toFixed(1);
    return n.toFixed(1);
  }

  // ─── Voronoi-style region fill (nearest centroid) ─────────────────────────
  // Rendered as a grid of small rects for performance

  function buildVoronoiRects() {
    if (!regions || regions.length === 0) return null;
    const COLS = 60;
    const ROWS = 50;
    const cellW = W / COLS;
    const cellH = H / ROWS;
    const rects: { x: number; y: number; color: string }[] = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const sx = PAD.left + (col + 0.5) * cellW;
        const sy = PAD.top + (row + 0.5) * cellH;
        const dx = fromSvgX(sx);
        const dy = fromSvgY(sy);
        let nearest = regions[0];
        let nearestDist = Infinity;
        for (const r of regions) {
          const d = (r.cx - dx) ** 2 + (r.cy - dy) ** 2;
          if (d < nearestDist) { nearestDist = d; nearest = r; }
        }
        rects.push({ x: PAD.left + col * cellW, y: PAD.top + row * cellH, color: nearest.color });
      }
    }
    return rects;
  }

  const voronoiRects = buildVoronoiRects();

  // ─── Line overlays ────────────────────────────────────────────────────────

  function lineToPath(m: number, b: number): string {
    const yAtXmin = m * xMin + b;
    const yAtXmax = m * xMax + b;
    const x1 = toSvgX(xMin);
    const y1 = toSvgY(yAtXmin);
    const x2 = toSvgX(xMax);
    const y2 = toSvgY(yAtXmax);
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className="scatter-canvas"
      style={{ cursor: onAddPoint ? 'crosshair' : 'default', touchAction: 'none' }}
      onClick={handleSvgClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Clip region */}
      <defs>
        <clipPath id="sc-clip">
          <rect x={PAD.left} y={PAD.top} width={W} height={H} />
        </clipPath>
      </defs>

      {/* Background */}
      <rect x={PAD.left} y={PAD.top} width={W} height={H} fill="var(--surface)" />

      {/* Voronoi regions */}
      {voronoiRects && (
        <g clipPath="url(#sc-clip)" style={{ opacity: 0.25 }}>
          {voronoiRects.map((r, i) => (
            <rect
              key={i}
              x={r.x}
              y={r.y}
              width={W / 60 + 1}
              height={H / 50 + 1}
              fill={r.color}
            />
          ))}
        </g>
      )}

      {/* Grid lines */}
      {axes && (
        <g stroke="var(--border)" strokeWidth={1}>
          {xTicks.map((v) => (
            <line key={`xg-${v}`} x1={toSvgX(v)} y1={PAD.top} x2={toSvgX(v)} y2={PAD.top + H} />
          ))}
          {yTicks.map((v) => (
            <line key={`yg-${v}`} x1={PAD.left} y1={toSvgY(v)} x2={PAD.left + W} y2={toSvgY(v)} />
          ))}
        </g>
      )}

      {/* Custom overlay SVG (decision boundaries etc.) */}
      <g clipPath="url(#sc-clip)">
        {renderOverlaySvg && renderOverlaySvg(toSvgX, toSvgY)}
      </g>

      {/* Line overlays */}
      <g clipPath="url(#sc-clip)">
        {overlays.map((ov, i) => (
          <path
            key={i}
            d={lineToPath(ov.m, ov.b)}
            stroke={ov.color ?? 'var(--text)'}
            strokeWidth={2}
            strokeDasharray={ov.dash}
            fill="none"
          />
        ))}
      </g>

      {/* Axis border */}
      <rect
        x={PAD.left}
        y={PAD.top}
        width={W}
        height={H}
        fill="none"
        stroke="var(--border-strong)"
        strokeWidth={1}
      />

      {/* Axes tick labels */}
      {axes && (
        <>
          {xTicks.map((v) => (
            <text
              key={`xt-${v}`}
              x={toSvgX(v)}
              y={PAD.top + H + 16}
              textAnchor="middle"
              fontSize={10}
              fontFamily="var(--font-mono)"
              fill="var(--text-tertiary)"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {fmtTick(v)}
            </text>
          ))}
          {yTicks.map((v) => (
            <text
              key={`yt-${v}`}
              x={PAD.left - 6}
              y={toSvgY(v) + 4}
              textAnchor="end"
              fontSize={10}
              fontFamily="var(--font-mono)"
              fill="var(--text-tertiary)"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {fmtTick(v)}
            </text>
          ))}
        </>
      )}

      {/* Points */}
      <g clipPath="url(#sc-clip)">
        {points.map((pt, i) => {
          const cx = toSvgX(pt.x);
          const cy = toSvgY(pt.y);
          const cls = pt.class ?? 0;
          const color = pt.color ?? CLASS_COLORS[cls % CLASS_COLORS.length];
          const bg = CLASS_BG[cls % CLASS_BG.length];
          return (
            <circle
              key={pt.id ?? i}
              cx={cx}
              cy={cy}
              r={pointRadius}
              fill={bg}
              stroke={color}
              strokeWidth={1.5}
              style={{
                cursor: onDragPoint ? 'grab' : 'default',
                ...(dragging === i ? { cursor: 'grabbing' } : {}),
              }}
              onMouseDown={(e) => handlePointMouseDown(e, i)}
              aria-label={`point (${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`}
              role={onDragPoint ? 'button' : undefined}
            />
          );
        })}
      </g>

      {/* Centroids */}
      {centroids && (
        <g clipPath="url(#sc-clip)">
          {centroids.map((c, i) => {
            const cx = toSvgX(c.x);
            const cy = toSvgY(c.y);
            // Diamond shape for centroid
            const r = 8;
            const path = `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`;
            return (
              <path
                key={i}
                d={path}
                fill={c.color}
                stroke="var(--surface)"
                strokeWidth={2}
                aria-label={`centroid ${i + 1}`}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
}

export { CLASS_COLORS, CLASS_BG };
