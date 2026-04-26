'use client';

import React, { useState } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface StackedBarSegment {
  key: string;
  value: number;
  color: string;
}

export interface StackedBar {
  label: string;
  segments: StackedBarSegment[];
}

export interface StackedBarsProps {
  bars: StackedBar[];
  orientation?: 'vertical' | 'horizontal';
  width?: number;
  height?: number;
  legend?: boolean;
  onHoverBar?: (label: string | null) => void;
  formatValue?: (n: number) => string;
  ariaLabel?: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function StackedBars({
  bars,
  orientation = 'vertical',
  width = 560,
  height = 280,
  legend = true,
  onHoverBar,
  formatValue = (n) => n.toFixed(0),
  ariaLabel,
}: StackedBarsProps) {
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const PAD = { top: 16, right: 16, bottom: 40, left: 16 };
  const LEGEND_H = legend ? 28 : 0;
  const innerW = width - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom - LEGEND_H;

  // Compute max total per bar
  const maxTotal = Math.max(...bars.map((b) => b.segments.reduce((s, seg) => s + seg.value, 0)), 1);

  // Collect unique segment keys for legend
  const allKeys = Array.from(
    new Map(
      bars.flatMap((b) => b.segments.map((s) => [s.key, s.color]))
    ).entries()
  );

  function handleMouseEnter(label: string, e: React.MouseEvent<SVGElement>) {
    setHoveredBar(label);
    const rect = (e.currentTarget as SVGElement).closest('svg')?.getBoundingClientRect();
    if (rect) {
      const svgX = e.clientX - rect.left;
      const svgY = e.clientY - rect.top;
      setTooltipPos({ x: svgX, y: svgY });
    }
    onHoverBar?.(label);
  }

  function handleMouseLeave() {
    setHoveredBar(null);
    setTooltipPos(null);
    onHoverBar?.(null);
  }

  const hoveredBarData = bars.find((b) => b.label === hoveredBar);

  if (orientation === 'horizontal') {
    const barH = Math.max(12, (innerH / bars.length) - 6);
    const barTrackH = innerH / bars.length;

    return (
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={ariaLabel ?? 'Stacked bar chart'}
        className="stacked-bars-svg"
        style={{ overflow: 'visible' }}
      >
        {/* Legend */}
        {legend && (
          <g transform={`translate(${PAD.left}, ${PAD.top})`}>
            {allKeys.map(([key, color], i) => (
              <g key={key} transform={`translate(${i * 120}, 0)`}>
                <rect x={0} y={2} width={10} height={10} rx={3} fill={color} />
                <text x={14} y={11} className="stacked-bars-legend-text">{key}</text>
              </g>
            ))}
          </g>
        )}

        {/* Bars */}
        {bars.map((bar, bi) => {
          const y = PAD.top + LEGEND_H + bi * barTrackH + (barTrackH - barH) / 2;
          let xOffset = PAD.left;
          const total = bar.segments.reduce((s, seg) => s + seg.value, 0);
          const isHov = bar.label === hoveredBar;

          return (
            <g
              key={bar.label}
              onMouseEnter={(e) => handleMouseEnter(bar.label, e)}
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'default' }}
              role="graphics-symbol"
              aria-label={`${bar.label}: ${bar.segments.map((s) => `${s.key} ${formatValue(s.value)}`).join(', ')}`}
            >
              {/* Bar segments */}
              {bar.segments.map((seg) => {
                const segW = (seg.value / maxTotal) * innerW;
                const rect = (
                  <rect
                    key={seg.key}
                    x={xOffset}
                    y={y}
                    width={Math.max(0, segW)}
                    height={barH}
                    fill={seg.color}
                    opacity={isHov ? 1 : 0.85}
                    className="stacked-bars-segment"
                  />
                );
                xOffset += segW;
                return rect;
              })}

              {/* Label */}
              <text
                x={PAD.left - 6}
                y={y + barH / 2 + 4}
                textAnchor="end"
                className="stacked-bars-label"
              >
                {bar.label}
              </text>
            </g>
          );
        })}

        {/* Tooltip */}
        {hoveredBarData && tooltipPos && (
          <g transform={`translate(${tooltipPos.x + 8}, ${tooltipPos.y - 8})`}>
            <rect
              x={0}
              y={-14}
              width={140}
              height={hoveredBarData.segments.length * 18 + 8}
              rx={6}
              className="stacked-bars-tooltip-bg"
            />
            {hoveredBarData.segments.map((seg, i) => (
              <g key={seg.key} transform={`translate(8, ${i * 18})`}>
                <rect x={0} y={2} width={8} height={8} rx={2} fill={seg.color} />
                <text x={14} y={10} className="stacked-bars-tooltip-text">
                  {seg.key}: {formatValue(seg.value)}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    );
  }

  // ── Vertical ──
  const BAR_GAP = Math.max(4, innerW / bars.length * 0.2);
  const barW = Math.max(8, innerW / bars.length - BAR_GAP);

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel ?? 'Stacked bar chart'}
      className="stacked-bars-svg"
      style={{ overflow: 'visible' }}
    >
      {/* Legend */}
      {legend && (
        <g transform={`translate(${PAD.left}, ${PAD.top})`}>
          {allKeys.map(([key, color], i) => (
            <g key={key} transform={`translate(${i * 120}, 0)`}>
              <rect x={0} y={2} width={10} height={10} rx={3} fill={color} />
              <text x={14} y={11} className="stacked-bars-legend-text">{key}</text>
            </g>
          ))}
        </g>
      )}

      {/* Bars */}
      {bars.map((bar, bi) => {
        const x = PAD.left + bi * (barW + BAR_GAP);
        let yOffset = PAD.top + LEGEND_H + innerH;
        const isHov = bar.label === hoveredBar;

        return (
          <g
            key={bar.label}
            onMouseEnter={(e) => handleMouseEnter(bar.label, e)}
            onMouseLeave={handleMouseLeave}
            style={{ cursor: 'default' }}
            role="graphics-symbol"
            aria-label={`${bar.label}: ${bar.segments.map((s) => `${s.key} ${formatValue(s.value)}`).join(', ')}`}
          >
            {bar.segments.map((seg) => {
              const segH = (seg.value / maxTotal) * innerH;
              yOffset -= segH;
              return (
                <rect
                  key={seg.key}
                  x={x}
                  y={yOffset}
                  width={barW}
                  height={Math.max(0, segH)}
                  fill={seg.color}
                  opacity={isHov ? 1 : 0.85}
                  className="stacked-bars-segment"
                />
              );
            })}

            {/* X label */}
            <text
              x={x + barW / 2}
              y={PAD.top + LEGEND_H + innerH + 16}
              textAnchor="middle"
              className="stacked-bars-label"
            >
              {bar.label}
            </text>
          </g>
        );
      })}

      {/* Tooltip */}
      {hoveredBarData && tooltipPos && (
        <g transform={`translate(${tooltipPos.x + 8}, ${tooltipPos.y - 8})`}>
          <rect
            x={0}
            y={-14}
            width={140}
            height={hoveredBarData.segments.length * 18 + 8}
            rx={6}
            className="stacked-bars-tooltip-bg"
          />
          {hoveredBarData.segments.map((seg, i) => (
            <g key={seg.key} transform={`translate(8, ${i * 18})`}>
              <rect x={0} y={2} width={8} height={8} rx={2} fill={seg.color} />
              <text x={14} y={10} className="stacked-bars-tooltip-text">
                {seg.key}: {formatValue(seg.value)}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
