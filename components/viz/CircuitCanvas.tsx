import React from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface CircuitCanvasProps {
  voltage: number;
  current: number;
  resistance: number;
  computedField: 'V' | 'I' | 'R';
  width?: number;
  height?: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtUnit(value: number, unit: string): string {
  if (!isFinite(value)) return '--';
  if (Math.abs(value) >= 1000) return `${(value / 1000).toPrecision(3)} k${unit}`;
  if (Math.abs(value) < 0.001 && value !== 0) return `${(value * 1000).toPrecision(3)} m${unit}`;
  const s = value.toPrecision(4).replace(/\.?0+$/, '');
  return `${s} ${unit}`;
}

// ─── SVG sub-components ──────────────────────────────────────────────────────

/** Battery symbol: two vertical lines of different height */
function BatterySymbol({ cx, cy, highlight }: { cx: number; cy: number; highlight: boolean }) {
  return (
    <g aria-label="voltage source">
      {/* Outer box for highlight */}
      {highlight && (
        <rect
          x={cx - 22} y={cy - 26}
          width={44} height={52}
          rx={8}
          className="circuit-highlight-bg"
        />
      )}
      {/* Long plate */}
      <line x1={cx} y1={cy - 18} x2={cx} y2={cy + 18} className="circuit-wire" strokeWidth={3} />
      {/* Short plate (gap of 8) */}
      <line x1={cx + 8} y1={cy - 10} x2={cx + 8} y2={cy + 10} className="circuit-wire" strokeWidth={2} />
      {/* + label */}
      <text x={cx - 10} y={cy - 6} className="circuit-symbol-label">+</text>
      {/* - label */}
      <text x={cx + 14} y={cy + 6} className="circuit-symbol-label">-</text>
    </g>
  );
}

/** Resistor symbol: zigzag */
function ResistorSymbol({ cx, cy, highlight }: { cx: number; cy: number; highlight: boolean }) {
  // Zigzag runs vertically
  const w = 12;
  const steps = 5;
  const stepH = 6;
  const totalH = steps * stepH;
  const startY = cy - totalH / 2;
  const points = Array.from({ length: steps * 2 + 2 }, (_, i) => {
    const y = startY + i * (stepH / 2);
    const x = i % 2 === 0 ? cx - w : cx + w;
    return `${x},${y}`;
  }).join(' ');

  return (
    <g aria-label="resistor">
      {highlight && (
        <rect
          x={cx - 28} y={cy - 24}
          width={56} height={48}
          rx={8}
          className="circuit-highlight-bg"
        />
      )}
      <polyline points={points} className="circuit-resistor-zigzag" />
    </g>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function CircuitCanvas({
  voltage,
  current,
  resistance,
  computedField,
  width = 380,
  height = 240,
}: CircuitCanvasProps) {
  const cx = width / 2;
  const cy = height / 2;

  // Layout: battery on left, resistor on right, wires connecting
  const battX = cx - 80;
  const resX = cx + 80;
  const topY = cy - 64;
  const botY = cy + 64;

  // Wire path: battery top → top wire → resistor top, battery bot → bot wire → resistor bot
  const currentAnimId = 'circuit-current-anim';

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={`Circuit diagram. V=${fmtUnit(voltage, 'V')}, I=${fmtUnit(current, 'A')}, R=${fmtUnit(resistance, 'Ω')}`}
      className="circuit-canvas-svg"
    >
      {/* ── Top wire (battery top → resistor top) ─── */}
      <path
        d={`M ${battX} ${topY} L ${resX} ${topY}`}
        className="circuit-wire"
      />

      {/* ── Bottom wire (battery bot → resistor bot) ─── */}
      <path
        d={`M ${battX} ${botY} L ${resX} ${botY}`}
        className="circuit-wire"
      />

      {/* ── Left wire (battery top to bottom) ─── */}
      <path
        d={`M ${battX} ${topY} L ${battX} ${cy - 20}`}
        className="circuit-wire"
      />
      <path
        d={`M ${battX} ${cy + 20} L ${battX} ${botY}`}
        className="circuit-wire"
      />

      {/* ── Right wire (resistor top to bottom) ─── */}
      <path
        d={`M ${resX} ${topY} L ${resX} ${cy - 24}`}
        className="circuit-wire"
      />
      <path
        d={`M ${resX} ${cy + 24} L ${resX} ${botY}`}
        className="circuit-wire"
      />

      {/* ── Current direction arrow (top wire midpoint) ─── */}
      <path
        d={`M ${cx - 12} ${topY} L ${cx + 4} ${topY}`}
        className="circuit-wire"
        markerEnd="url(#arrowhead)"
      />
      <defs>
        <marker
          id="arrowhead"
          markerWidth={6}
          markerHeight={6}
          refX={3}
          refY={3}
          orient="auto"
        >
          <path d="M 0 0 L 6 3 L 0 6 Z" className="circuit-arrow-fill" />
        </marker>
      </defs>

      {/* ── Animated current dashes on top wire ─── */}
      <path
        d={`M ${battX} ${topY} L ${resX} ${topY}`}
        className="circuit-current-anim"
        aria-hidden="true"
      />

      {/* ── Battery ─── */}
      <BatterySymbol cx={battX} cy={cy} highlight={computedField === 'V'} />

      {/* ── Resistor ─── */}
      <ResistorSymbol cx={resX} cy={cy} highlight={computedField === 'R'} />

      {/* ── Component labels ─── */}
      {/* V label */}
      <g>
        <text
          x={battX - 32}
          y={cy - 4}
          className={`circuit-component-label${computedField === 'V' ? ' circuit-label-computed' : ''}`}
          textAnchor="middle"
        >
          V
        </text>
        <text
          x={battX - 32}
          y={cy + 14}
          className="circuit-value-label"
          textAnchor="middle"
        >
          {fmtUnit(voltage, 'V')}
        </text>
      </g>

      {/* R label */}
      <g>
        <text
          x={resX + 36}
          y={cy - 4}
          className={`circuit-component-label${computedField === 'R' ? ' circuit-label-computed' : ''}`}
          textAnchor="middle"
        >
          R
        </text>
        <text
          x={resX + 36}
          y={cy + 14}
          className="circuit-value-label"
          textAnchor="middle"
        >
          {fmtUnit(resistance, 'Ω')}
        </text>
      </g>

      {/* I label on top wire */}
      <g>
        <text
          x={cx}
          y={topY - 16}
          className={`circuit-component-label${computedField === 'I' ? ' circuit-label-computed' : ''}`}
          textAnchor="middle"
        >
          I
        </text>
        <text
          x={cx}
          y={topY - 2}
          className="circuit-value-label"
          textAnchor="middle"
        >
          {fmtUnit(current, 'A')}
        </text>
        {/* Highlight box for computed I */}
        {computedField === 'I' && (
          <rect
            x={cx - 36} y={topY - 28}
            width={72} height={20}
            rx={6}
            className="circuit-highlight-bg"
          />
        )}
        {computedField === 'I' && (
          <text
            x={cx}
            y={topY - 16}
            className="circuit-label-computed"
            textAnchor="middle"
          >
            I
          </text>
        )}
      </g>
    </svg>
  );
}
