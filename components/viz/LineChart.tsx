'use client';

import React, { useMemo } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LineChartSeries {
  name: string;
  points: { x: number; y: number }[];
  color?: string;
  dashed?: boolean;
}

export interface LineChartProps {
  series: LineChartSeries[];
  width?: number;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  formatX?: (n: number) => string;
  formatY?: (n: number) => string;
  highlightX?: number;
  ariaLabel?: string;
}

// ─── Default color rotation (design tokens via CSS vars) ─────────────────────
const SERIES_COLORS = [
  'var(--gold)',
  'var(--sage)',
  'var(--sky)',
  'var(--peach)',
  'var(--lilac)',
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function niceRange(min: number, max: number, ticks = 5): number[] {
  if (min === max) {
    const v = min;
    return [v - 1, v, v + 1];
  }
  const range = max - min;
  const step = range / (ticks - 1);
  return Array.from({ length: ticks }, (_, i) => min + step * i);
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function LineChart({
  series,
  width = 560,
  height = 280,
  xLabel,
  yLabel,
  formatX = (n) => String(n),
  formatY = (n) => String(n),
  highlightX,
  ariaLabel,
}: LineChartProps) {
  const PAD_LEFT = 56;
  const PAD_RIGHT = 16;
  const PAD_TOP = 16;
  const PAD_BOTTOM = 40;
  const LEGEND_HEIGHT = 24;
  const innerW = width - PAD_LEFT - PAD_RIGHT;
  const innerH = height - PAD_TOP - PAD_BOTTOM - LEGEND_HEIGHT;

  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    let xMin = Infinity;
    let xMax = -Infinity;
    let yMin = Infinity;
    let yMax = -Infinity;
    for (const s of series) {
      for (const p of s.points) {
        if (p.x < xMin) xMin = p.x;
        if (p.x > xMax) xMax = p.x;
        if (p.y < yMin) yMin = p.y;
        if (p.y > yMax) yMax = p.y;
      }
    }
    if (!isFinite(xMin)) xMin = 0;
    if (!isFinite(xMax)) xMax = 1;
    if (!isFinite(yMin)) yMin = 0;
    if (!isFinite(yMax)) yMax = 1;
    // slight padding
    const yPad = (yMax - yMin) * 0.08;
    return { xMin, xMax, yMin: yMin - yPad, yMax: yMax + yPad };
  }, [series]);

  const toSvgX = (x: number) =>
    PAD_LEFT + ((x - xMin) / (xMax - xMin || 1)) * innerW;
  const toSvgY = (y: number) =>
    PAD_TOP + LEGEND_HEIGHT + (1 - (y - yMin) / (yMax - yMin || 1)) * innerH;

  const xTicks = useMemo(() => niceRange(xMin, xMax, 6), [xMin, xMax]);
  const yTicks = useMemo(() => niceRange(yMin, yMax, 5), [yMin, yMax]);

  // Crosshair at highlightX
  const crosshairX =
    highlightX !== undefined ? toSvgX(highlightX) : null;

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel ?? 'Line chart'}
      className="line-chart-svg"
      style={{ overflow: 'visible' }}
    >
      {/* ── Y-axis grid lines ─── */}
      {yTicks.map((y, i) => (
        <line
          key={i}
          x1={PAD_LEFT}
          x2={PAD_LEFT + innerW}
          y1={toSvgY(y)}
          y2={toSvgY(y)}
          className="line-chart-grid"
        />
      ))}

      {/* ── X-axis ticks & labels ─── */}
      {xTicks.map((x, i) => (
        <g key={i}>
          <text
            x={toSvgX(x)}
            y={PAD_TOP + LEGEND_HEIGHT + innerH + 16}
            className="line-chart-tick-label"
            textAnchor="middle"
          >
            {formatX(x)}
          </text>
        </g>
      ))}

      {/* ── Y-axis tick labels ─── */}
      {yTicks.map((y, i) => (
        <text
          key={i}
          x={PAD_LEFT - 8}
          y={toSvgY(y) + 4}
          className="line-chart-tick-label"
          textAnchor="end"
        >
          {formatY(y)}
        </text>
      ))}

      {/* ── Axes ─── */}
      <line
        x1={PAD_LEFT}
        x2={PAD_LEFT}
        y1={PAD_TOP + LEGEND_HEIGHT}
        y2={PAD_TOP + LEGEND_HEIGHT + innerH}
        className="line-chart-axis"
      />
      <line
        x1={PAD_LEFT}
        x2={PAD_LEFT + innerW}
        y1={PAD_TOP + LEGEND_HEIGHT + innerH}
        y2={PAD_TOP + LEGEND_HEIGHT + innerH}
        className="line-chart-axis"
      />

      {/* ── Axis labels ─── */}
      {xLabel && (
        <text
          x={PAD_LEFT + innerW / 2}
          y={height - 4}
          className="line-chart-axis-label"
          textAnchor="middle"
        >
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text
          x={12}
          y={PAD_TOP + LEGEND_HEIGHT + innerH / 2}
          className="line-chart-axis-label"
          textAnchor="middle"
          transform={`rotate(-90, 12, ${PAD_TOP + LEGEND_HEIGHT + innerH / 2})`}
        >
          {yLabel}
        </text>
      )}

      {/* ── Series lines ─── */}
      {series.map((s, si) => {
        if (!s.points.length) return null;
        const color = s.color ?? SERIES_COLORS[si % SERIES_COLORS.length];
        const d = s.points
          .map((p, i) => `${i === 0 ? 'M' : 'L'}${toSvgX(p.x)},${toSvgY(p.y)}`)
          .join(' ');
        return (
          <path
            key={si}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? '6 3' : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="line-chart-path"
          />
        );
      })}

      {/* ── Crosshair ─── */}
      {crosshairX !== null && (
        <line
          x1={crosshairX}
          x2={crosshairX}
          y1={PAD_TOP + LEGEND_HEIGHT}
          y2={PAD_TOP + LEGEND_HEIGHT + innerH}
          className="line-chart-crosshair"
        />
      )}

      {/* ── Legend (top-right) ─── */}
      {series.length > 1 && (
        <g className="line-chart-legend">
          {series.map((s, si) => {
            const color = s.color ?? SERIES_COLORS[si % SERIES_COLORS.length];
            const x = PAD_LEFT + innerW - series.length * 96 + si * 96;
            return (
              <g key={si} transform={`translate(${x}, ${PAD_TOP})`}>
                <line
                  x1={0}
                  x2={16}
                  y1={6}
                  y2={6}
                  stroke={color}
                  strokeWidth={2}
                  strokeDasharray={s.dashed ? '5 2' : undefined}
                />
                <text x={20} y={10} className="line-chart-legend-text">
                  {s.name}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
