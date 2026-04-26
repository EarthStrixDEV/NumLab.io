'use client';

import React, { useEffect, useRef, useState } from 'react';
import Matrix from '@numlab/viz/Matrix';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type Mat2 = [[number, number], [number, number]];

type DetState = {
  matrix: Mat2;
};

type DetResult = {
  det: number;
  isZero: boolean;
  isNegative: boolean;
  areaSign: 'positive' | 'negative' | 'zero';
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function fmt(n: number): string {
  if (!isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1000 || (abs < 0.001 && abs > 0)) return n.toPrecision(3);
  return n.toFixed(2).replace(/\.?0+$/, '');
}

// ─── Presets ──────────────────────────────────────────────────────────────────

type PresetKey = 'identity' | 'rotation45' | 'shear' | 'zero';

const PRESETS: Record<PresetKey, { label: string; matrix: Mat2 }> = {
  identity: {
    label: 'Identity',
    matrix: [[1, 0], [0, 1]],
  },
  rotation45: {
    label: 'Rotation 45°',
    matrix: [
      [Math.cos(Math.PI / 4), -Math.sin(Math.PI / 4)],
      [Math.sin(Math.PI / 4),  Math.cos(Math.PI / 4)],
    ],
  },
  shear: {
    label: 'Shear',
    matrix: [[1, 2], [0, 1]],
  },
  zero: {
    label: 'Singular',
    matrix: [[2, 4], [1, 2]],
  },
};

// ─── Transformed plane visualization ─────────────────────────────────────────

const PLANE_SIZE = 320;
const GRID_SIZE  = 60;

function toPixel(
  vx: number, vy: number,
  cx: number, cy: number
): [number, number] {
  return [cx + vx * GRID_SIZE, cy - vy * GRID_SIZE];
}

interface DetPlaneProps {
  matrix: Mat2;
  det: number;
  areaSign: DetResult['areaSign'];
}

function DetPlane({ matrix, det, areaSign }: DetPlaneProps) {
  const cx = PLANE_SIZE / 2;
  const cy = PLANE_SIZE / 2;

  const [[a, b], [c, d]] = matrix;

  const corners: [number, number][] = [
    [0, 0],
    [a, c],
    [a + b, c + d],
    [b, d],
  ];

  const pts = corners.map(([vx, vy]) => toPixel(vx, vy, cx, cy));
  const polyPoints = pts.map(([px, py]) => `${px},${py}`).join(' ');

  const fillColor =
    areaSign === 'positive'
      ? 'var(--sage)'
      : areaSign === 'negative'
      ? 'var(--peach)'
      : 'transparent';

  const fillOpacity = areaSign === 'zero' ? 0 : 0.25;
  const strokeColor =
    areaSign === 'positive'
      ? 'var(--sage)'
      : areaSign === 'negative'
      ? 'var(--peach)'
      : 'var(--border-strong)';

  const units = Math.ceil(PLANE_SIZE / GRID_SIZE / 2) + 1;
  const gridLines: React.JSX.Element[] = [];
  for (let u = -units; u <= units; u++) {
    const px = cx + u * GRID_SIZE;
    const py = cy + u * GRID_SIZE;
    gridLines.push(
      <line key={`v${u}`} className="plane-grid-line" x1={px} y1={0} x2={px} y2={PLANE_SIZE} />,
      <line key={`h${u}`} className="plane-grid-line" x1={0} y1={py} x2={PLANE_SIZE} y2={py} />
    );
  }

  const [i1x, i1y] = toPixel(a, c, cx, cy);
  const [j1x, j1y] = toPixel(b, d, cx, cy);

  return (
    <svg
      className="plane-svg"
      width={PLANE_SIZE}
      height={PLANE_SIZE}
      viewBox={`0 0 ${PLANE_SIZE} ${PLANE_SIZE}`}
      role="img"
      aria-label={`Unit square transformed by matrix. Determinant: ${fmt(det)}`}
    >
      <defs>
        <marker id="det-arrow-i" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
        </marker>
        <marker id="det-arrow-j" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
        </marker>
      </defs>

      <g aria-hidden="true">{gridLines}</g>

      <line className="plane-axis" x1={0} y1={cy} x2={PLANE_SIZE} y2={cy} aria-hidden="true" />
      <line className="plane-axis" x1={cx} y1={0} x2={cx} y2={PLANE_SIZE} aria-hidden="true" />

      <polygon
        points={polyPoints}
        fill={fillColor}
        fillOpacity={fillOpacity}
        stroke={strokeColor}
        strokeWidth={areaSign === 'zero' ? 2 : 1.5}
        strokeDasharray={areaSign === 'zero' ? '6 3' : 'none'}
        aria-hidden="true"
      />

      <line
        className="plane-vector vec-i"
        x1={cx} y1={cy}
        x2={i1x} y2={i1y}
        markerEnd="url(#det-arrow-i)"
        aria-hidden="true"
      />
      <line
        className="plane-vector vec-j"
        x1={cx} y1={cy}
        x2={j1x} y2={j1y}
        markerEnd="url(#det-arrow-j)"
        aria-hidden="true"
      />

      <circle className="plane-origin" cx={cx} cy={cy} r={3} aria-hidden="true" />
    </svg>
  );
}

// ─── Determinant display ──────────────────────────────────────────────────────

function DetDisplay({
  matrix,
  det,
  isZero,
  isNegative,
}: {
  matrix: Mat2;
  det: number;
  isZero: boolean;
  isNegative: boolean;
}) {
  const pulseRef = useRef(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (isZero && !pulseRef.current) {
      pulseRef.current = true;
      setPulse(true);
      const id = setTimeout(() => { setPulse(false); pulseRef.current = false; }, 600);
      return () => clearTimeout(id);
    } else if (!isZero) {
      pulseRef.current = false;
    }
  }, [isZero]);

  const [[a, b], [c, d]] = matrix;
  const detClass = isZero
    ? 'det-zero'
    : isNegative
    ? 'det-neg'
    : 'det-pos';

  return (
    <div className="det-display-wrapper">
      <div className="det-formula">
        <span className="det-formula-label">det =</span>
        <span className="det-formula-body">
          <span className="det-formula-a">{fmt(a)}</span>
          <span className="det-op">&middot;</span>
          <span className="det-formula-d">{fmt(d)}</span>
          <span className="det-op">&minus;</span>
          <span className="det-formula-b">{fmt(b)}</span>
          <span className="det-op">&middot;</span>
          <span className="det-formula-c">{fmt(c)}</span>
        </span>
      </div>

      <div
        className={`det-result ${detClass}${pulse ? ' det-pulse' : ''}`}
        aria-live="polite"
        aria-label={`Determinant: ${fmt(det)}`}
      >
        <span className="det-result-eq">=</span>
        <span className="det-result-val">{fmt(det)}</span>
      </div>

      <div className={`det-note ${detClass}`}>
        {isZero
          ? 'det = 0 — singular matrix. Space collapses to a line or point.'
          : isNegative
          ? `det < 0 — orientation flipped. Area = ${fmt(Math.abs(det))} (reflected).`
          : `det > 0 — orientation preserved. Area scales by ${fmt(det)}x.`}
      </div>
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function DeterminantView({
  ctx,
}: {
  ctx: RenderContext<DetState, DetResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="det-layout">
      {/* ── Input zone (matrix editor) ────────────── */}
      <div className="det-input-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · 2&times;2 matrix
        </div>

        <Matrix
          label="M"
          value={state.matrix}
          onChange={(newM) =>
            setState({ matrix: newM as Mat2 })
          }
          tint="neutral"
        />

        {/* Preset buttons */}
        <div className="det-presets">
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className="det-preset-btn"
              onClick={() => setState({ matrix: PRESETS[key].matrix })}
              aria-label={`load preset: ${PRESETS[key].label}`}
            >
              {PRESETS[key].label}
            </button>
          ))}
        </div>

        {/* Det display */}
        <div className="zone-label" style={{ marginTop: 8 }}>
          <span className="zone-dot sage" />
          output · determinant
        </div>
        <DetDisplay
          matrix={state.matrix}
          det={result.det}
          isZero={result.isZero}
          isNegative={result.isNegative}
        />
      </div>

      {/* ── Output zone (plane) ───────────────────── */}
      <div className="det-plane-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · transformed unit square
        </div>
        <div className="plane-root" style={{ width: PLANE_SIZE, height: PLANE_SIZE }}>
          <DetPlane
            matrix={state.matrix}
            det={result.det}
            areaSign={result.areaSign}
          />
        </div>
        <div className="det-plane-legend" aria-label="plane legend">
          <span className="det-legend-item">
            <span className="det-legend-swatch" style={{ background: 'var(--peach)' }} />
            column 1 (î)
          </span>
          <span className="det-legend-item">
            <span className="det-legend-swatch" style={{ background: 'var(--sky)' }} />
            column 2 (ĵ)
          </span>
        </div>
      </div>

      <style>{`
        .det-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .det-input-zone, .det-plane-zone {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .det-presets {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .det-preset-btn {
          font-family: var(--font-mono);
          font-size: 11px;
          padding: 5px 10px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          cursor: pointer;
          transition: border-color 150ms ease, color 150ms ease;
        }
        .det-preset-btn:hover {
          border-color: var(--border-strong);
          color: var(--text);
        }

        /* Det display */
        .det-display-wrapper {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .det-formula {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .det-formula-label {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-tertiary);
        }
        .det-formula-body {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .det-formula-a, .det-formula-d { color: var(--sky); }
        .det-formula-b, .det-formula-c { color: var(--peach); }
        .det-op { color: var(--text-tertiary); }
        .det-result {
          display: flex;
          align-items: baseline;
          gap: 8px;
          transition: color 200ms ease;
        }
        .det-result-eq {
          font-family: var(--font-mono);
          font-size: 16px;
          color: var(--text-tertiary);
        }
        .det-result-val {
          font-family: var(--font-mono);
          font-size: 40px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
        }
        .det-pos .det-result-val  { color: var(--sage); }
        .det-neg .det-result-val  { color: var(--peach); }
        .det-zero .det-result-val { color: var(--text-tertiary); }
        .det-note {
          font-size: 12px;
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          transition: background 200ms ease, color 200ms ease;
        }
        .det-pos.det-note  { background: var(--sage-bg);  color: var(--sage); }
        .det-neg.det-note  { background: var(--peach-bg); color: var(--peach); }
        .det-zero.det-note { background: var(--surface-2); color: var(--text-tertiary); }

        /* Pulse animation for det = 0 */
        @keyframes detPulse {
          0%   { transform: scale(1); }
          30%  { transform: scale(1.12); }
          60%  { transform: scale(0.96); }
          100% { transform: scale(1); }
        }
        .det-pulse .det-result-val {
          animation: detPulse 0.6s var(--ease-out) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .det-pulse .det-result-val { animation: none; }
        }

        /* Plane legend */
        .det-plane-legend {
          display: flex;
          gap: 16px;
        }
        .det-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-secondary);
        }
        .det-legend-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
