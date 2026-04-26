'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec3 = [number, number, number];

type CrossState = {
  a: Vec3;
  b: Vec3;
};

type CrossResult = {
  c: Vec3;
  magA: number;
  magB: number;
  magC: number;
  unitC: Vec3 | null;
  areaParallelogram: number;
  sinTheta: number;
  swapped: boolean;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function fmt(n: number, d = 3): string {
  if (!isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs < 0.001) return n.toPrecision(2);
  return n.toFixed(d).replace(/\.?0+$/, '');
}

function fmt2(n: number): string {
  return fmt(n, 2);
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

// ─── Isometric projection helpers ─────────────────────────────────────────────
// Classic isometric: x→right-down, y→right-up, z→straight-up

const ISO_SCALE = 36;

function isoProject(vx: number, vy: number, vz: number): [number, number] {
  // Standard isometric projection
  const screenX = (vx - vy) * Math.cos(Math.PI / 6);
  const screenY = (vx + vy) * Math.sin(Math.PI / 6) - vz;
  return [screenX * ISO_SCALE, screenY * ISO_SCALE];
}

// ─── Isometric 3D Canvas ──────────────────────────────────────────────────────

const ISO_SIZE = 320;
const ISO_ORIGIN_X = ISO_SIZE / 2;
const ISO_ORIGIN_Y = ISO_SIZE / 2 + 20;
const MAX_VAL = 3;

interface IsoCanvasProps {
  a: Vec3;
  b: Vec3;
  c: Vec3;
  swapped: boolean;
  onChangeA: (v: Vec3) => void;
  onChangeB: (v: Vec3) => void;
}

function IsoCanvas({ a, b, c, swapped, onChangeA, onChangeB }: IsoCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<'ax' | 'ay' | 'az' | 'bx' | 'by' | 'bz' | null>(null);

  // Project a 3D point to SVG coords
  function toSvg(vx: number, vy: number, vz: number): [number, number] {
    const [sx, sy] = isoProject(vx, vy, vz);
    return [ISO_ORIGIN_X + sx, ISO_ORIGIN_Y + sy];
  }

  // Draw axis grid lines on ground plane (z=0)
  const axisLength = MAX_VAL;
  const [ox, oy] = toSvg(0, 0, 0);
  const [xxEx, xxEy] = toSvg(axisLength, 0, 0);
  const [xyEx, xyEy] = toSvg(0, axisLength, 0);
  const [xzEx, xzEy] = toSvg(0, 0, axisLength);

  // Vector endpoints
  const [aEx, aEy] = toSvg(a[0], a[1], a[2]);
  const [bEx, bEy] = toSvg(b[0], b[1], b[2]);
  const [cEx, cEy] = toSvg(c[0], c[1], c[2]);

  // Parallelogram corners: O, A, A+B, B
  const [abEx, abEy] = toSvg(a[0] + b[0], a[1] + b[1], a[2] + b[2]);

  const paraPoints = `${ox},${oy} ${aEx},${aEy} ${abEx},${abEy} ${bEx},${bEy}`;

  const magC = Math.sqrt(c[0] * c[0] + c[1] * c[1] + c[2] * c[2]);
  const showC = magC > 0.05;
  const cColor = swapped ? 'var(--peach)' : 'var(--sage)';

  // Grid on ground plane
  const gridLines: React.JSX.Element[] = [];
  for (let i = -MAX_VAL; i <= MAX_VAL; i++) {
    const [x1, y1] = toSvg(i, -MAX_VAL, 0);
    const [x2, y2] = toSvg(i, MAX_VAL, 0);
    const [x3, y3] = toSvg(-MAX_VAL, i, 0);
    const [x4, y4] = toSvg(MAX_VAL, i, 0);
    gridLines.push(
      <line key={`gx${i}`} x1={x1} y1={y1} x2={x2} y2={y2} className="iso-grid-line" />,
      <line key={`gy${i}`} x1={x3} y1={y3} x2={x4} y2={y4} className="iso-grid-line" />
    );
  }

  return (
    <div className="iso-root" style={{ width: ISO_SIZE, height: ISO_SIZE }}>
      <svg
        ref={svgRef}
        width={ISO_SIZE}
        height={ISO_SIZE}
        viewBox={`0 0 ${ISO_SIZE} ${ISO_SIZE}`}
        role="img"
        aria-label="3D isometric view of cross product vectors"
      >
        <defs>
          <marker id="cp-arrow-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
          </marker>
          <marker id="cp-arrow-peach" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
          <marker id="cp-arrow-sage" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sage)" />
          </marker>
        </defs>

        {/* Ground grid */}
        <g aria-hidden="true">{gridLines}</g>

        {/* Axis lines */}
        <line x1={ox} y1={oy} x2={xxEx} y2={xxEy} className="iso-axis iso-axis-x" aria-hidden="true" />
        <line x1={ox} y1={oy} x2={xyEx} y2={xyEy} className="iso-axis iso-axis-y" aria-hidden="true" />
        <line x1={ox} y1={oy} x2={xzEx} y2={xzEy} className="iso-axis iso-axis-z" aria-hidden="true" />

        <text x={xxEx + 4} y={xxEy + 4} className="iso-axis-label" aria-hidden="true">x</text>
        <text x={xyEx + 4} y={xyEy + 4} className="iso-axis-label" aria-hidden="true">y</text>
        <text x={xzEx + 4} y={xzEy - 4} className="iso-axis-label" aria-hidden="true">z</text>

        {/* Parallelogram fill */}
        <polygon
          points={paraPoints}
          fill={cColor}
          opacity={0.12}
          aria-hidden="true"
        />
        <polygon
          points={paraPoints}
          fill="none"
          stroke={cColor}
          strokeWidth={1}
          strokeDasharray="4 3"
          opacity={0.5}
          aria-hidden="true"
        />

        {/* Origin */}
        <circle cx={ox} cy={oy} r={3} className="iso-origin" aria-hidden="true" />

        {/* Vector A (sky) */}
        <line
          x1={ox} y1={oy} x2={aEx} y2={aEy}
          stroke="var(--sky)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#cp-arrow-sky)"
          aria-label={`Vector A: (${fmt2(a[0])}, ${fmt2(a[1])}, ${fmt2(a[2])})`}
        />
        <text x={aEx + 6} y={aEy - 4} className="iso-vec-label iso-label-sky" aria-hidden="true">A</text>

        {/* Vector B (peach) */}
        <line
          x1={ox} y1={oy} x2={bEx} y2={bEy}
          stroke="var(--peach)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#cp-arrow-peach)"
          aria-label={`Vector B: (${fmt2(b[0])}, ${fmt2(b[1])}, ${fmt2(b[2])})`}
        />
        <text x={bEx + 6} y={bEy - 4} className="iso-vec-label iso-label-peach" aria-hidden="true">B</text>

        {/* Vector C = A×B */}
        {showC && (
          <g aria-label={`Vector C = A cross B: (${fmt2(c[0])}, ${fmt2(c[1])}, ${fmt2(c[2])})`}>
            <line
              x1={ox} y1={oy} x2={cEx} y2={cEy}
              stroke={cColor}
              strokeWidth={2.5}
              strokeLinecap="round"
              markerEnd={swapped ? 'url(#cp-arrow-peach)' : 'url(#cp-arrow-sage)'}
            />
            <text x={cEx + 6} y={cEy - 4} className="iso-vec-label" style={{ fill: cColor }} aria-hidden="true">C</text>
          </g>
        )}
      </svg>
    </div>
  );
}

// ─── Numeric input row ────────────────────────────────────────────────────────

interface Vec3InputProps {
  label: string;
  value: Vec3;
  color: 'sky' | 'peach';
  onChange: (v: Vec3) => void;
}

function Vec3Input({ label, value, color, onChange }: Vec3InputProps) {
  const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
  return (
    <div className="cp-vec-input-row">
      <span className={`cp-vec-label cp-label-${color}`}>{label}</span>
      {axes.map((axis, i) => (
        <label key={axis} className="cp-axis-label">
          <span className="cp-axis-name">{axis}</span>
          <input
            type="number"
            className="cp-axis-input"
            value={value[i]}
            step={1}
            min={-5}
            max={5}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isFinite(v)) return;
              const next: Vec3 = [...value] as Vec3;
              next[i] = Math.max(-5, Math.min(5, v));
              onChange(next);
            }}
            aria-label={`${label} ${axis} component`}
          />
        </label>
      ))}
    </div>
  );
}

// ─── Stats panel ─────────────────────────────────────────────────────────────

interface StatsPanelProps {
  result: CrossResult;
  swapped: boolean;
  onSwap: () => void;
}

function StatsPanel({ result, swapped, onSwap }: StatsPanelProps) {
  return (
    <div className="cp-stats-panel">
      <div className="cp-result-row">
        <span className="cp-result-label">A &times; B</span>
        <span className="cp-result-vec" aria-live="polite">
          ({fmt2(result.c[0])}, {fmt2(result.c[1])}, {fmt2(result.c[2])})
        </span>
      </div>

      <div className="cp-stat-group">
        <div className="stat-row">
          <span className="stat-label">|A &times; B|</span>
          <span className="stat-val">{fmt(result.magC)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">area</span>
          <span className="stat-val">{fmt(result.areaParallelogram)}</span>
        </div>
        {result.unitC && (
          <div className="stat-row">
            <span className="stat-label">unit ĉ</span>
            <span className="stat-val cp-mono-small">
              ({fmt(result.unitC[0], 2)}, {fmt(result.unitC[1], 2)}, {fmt(result.unitC[2], 2)})
            </span>
          </div>
        )}
        <div className="stat-row">
          <span className="stat-label">|A|</span>
          <span className="stat-val">{fmt(result.magA)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">|B|</span>
          <span className="stat-val">{fmt(result.magB)}</span>
        </div>
      </div>

      <div className="cp-formula" aria-hidden="true">
        |A&times;B| = |A||B|sin&nbsp;&theta;
      </div>

      <button
        type="button"
        className="cp-swap-btn"
        onClick={onSwap}
        aria-label="Swap A and B to demonstrate anticommutativity"
      >
        {swapped ? 'swap back (A×B)' : 'swap A↔B'}
      </button>

      {swapped && (
        <p className="cp-swap-note" aria-live="polite">
          B×A is shown in peach — opposite direction to A×B.
        </p>
      )}
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function CrossProductView({
  ctx,
}: {
  ctx: RenderContext<CrossState, CrossResult>;
}) {
  const { state, result, setState } = ctx;
  const [swapped, setSwapped] = useState(false);

  // Compute display result (possibly with swapped vectors)
  const displayResult = swapped
    ? { ...result, c: [-result.c[0], -result.c[1], -result.c[2]] as [number, number, number], swapped: true }
    : result;

  return (
    <div className="cp-layout">
      {/* ── Input zone ─────────────────────────────── */}
      <div className="cp-input-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · vector components
        </div>
        <div className="cp-vec-inputs">
          <Vec3Input
            label="A"
            value={state.a}
            color="sky"
            onChange={(v) => setState((prev) => ({ ...prev, a: v }))}
          />
          <Vec3Input
            label="B"
            value={state.b}
            color="peach"
            onChange={(v) => setState((prev) => ({ ...prev, b: v }))}
          />
        </div>
        <IsoCanvas
          a={swapped ? state.b : state.a}
          b={swapped ? state.a : state.b}
          c={displayResult.c}
          swapped={swapped}
          onChangeA={(v) => setState((prev) => ({ ...prev, [swapped ? 'b' : 'a']: v }))}
          onChangeB={(v) => setState((prev) => ({ ...prev, [swapped ? 'a' : 'b']: v }))}
        />
        <div className="cp-legend" aria-label="color legend">
          <span className="cp-legend-item">
            <span className="cp-legend-swatch" style={{ background: 'var(--sky)' }} />
            A
          </span>
          <span className="cp-legend-item">
            <span className="cp-legend-swatch" style={{ background: 'var(--peach)' }} />
            B
          </span>
          <span className="cp-legend-item">
            <span className="cp-legend-swatch" style={{ background: swapped ? 'var(--peach)' : 'var(--sage)' }} />
            A&times;B
          </span>
        </div>
      </div>

      {/* ── Output zone ────────────────────────────── */}
      <div className="cp-output-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · cross product
        </div>
        <StatsPanel
          result={displayResult}
          swapped={swapped}
          onSwap={() => setSwapped((s) => !s)}
        />
      </div>

      <style>{`
        .cp-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .cp-input-zone, .cp-output-zone {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cp-vec-inputs {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .cp-vec-input-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cp-vec-label {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 600;
          width: 16px;
          flex-shrink: 0;
        }
        .cp-label-sky  { color: var(--sky); }
        .cp-label-peach { color: var(--peach); }
        .cp-axis-label {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cp-axis-name {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .cp-axis-input {
          width: 56px;
          padding: 4px 6px;
          font-family: var(--font-mono);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text);
          text-align: right;
          outline: none;
          transition: border-color var(--duration-fast);
        }
        .cp-axis-input:focus {
          border-color: var(--border-strong);
        }
        .cp-legend {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .cp-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-secondary);
        }
        .cp-legend-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .cp-stats-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
          min-width: 240px;
        }
        .cp-result-row {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }
        .cp-result-label {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-tertiary);
        }
        .cp-result-vec {
          font-family: var(--font-mono);
          font-size: 18px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: var(--sage);
        }
        .cp-stat-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .cp-mono-small {
          font-family: var(--font-mono);
          font-size: 12px;
        }
        .cp-formula {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-tertiary);
          border-top: 1px solid var(--border);
          padding-top: 12px;
        }
        .cp-swap-btn {
          align-self: flex-start;
          padding: 6px 14px;
          font-family: var(--font-mono);
          font-size: 12px;
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          cursor: pointer;
          transition: border-color var(--duration-fast), color var(--duration-fast);
        }
        .cp-swap-btn:hover {
          border-color: var(--border-strong);
          color: var(--text);
        }
        .cp-swap-note {
          font-size: 12px;
          color: var(--peach);
        }
        .iso-root {
          position: relative;
        }
        .iso-grid-line {
          stroke: var(--border);
          stroke-width: 0.5;
        }
        .iso-axis {
          stroke-width: 1.5;
          stroke-linecap: round;
        }
        .iso-axis-x { stroke: var(--peach); opacity: 0.4; }
        .iso-axis-y { stroke: var(--sky); opacity: 0.4; }
        .iso-axis-z { stroke: var(--sage); opacity: 0.4; }
        .iso-axis-label {
          font-family: var(--font-mono);
          font-size: 11px;
          fill: var(--text-tertiary);
        }
        .iso-origin {
          fill: var(--text-tertiary);
        }
        .iso-vec-label {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 600;
        }
        .iso-label-sky   { fill: var(--sky); }
        .iso-label-peach { fill: var(--peach); }
      `}</style>
    </div>
  );
}
