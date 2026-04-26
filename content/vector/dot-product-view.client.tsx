'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec2 = [number, number];

type DotState = {
  a: Vec2;
  b: Vec2;
};

type DotResult = {
  dot: number;
  magA: number;
  magB: number;
  cosTheta: number;
  thetaDeg: number;
  thetaRad: number;
  sign: 'positive' | 'negative' | 'zero';
  projScalar: number;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function dot(a: Vec2, b: Vec2): number {
  return a[0] * b[0] + a[1] * b[1];
}

function fmt(n: number, decimals = 3): string {
  if (!isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs < 0.001) return n.toPrecision(2);
  return n.toFixed(decimals).replace(/\.?0+$/, '');
}

function fmt2(n: number): string {
  return fmt(n, 2);
}

// ─── Vector Canvas ────────────────────────────────────────────────────────────

const CANVAS_SIZE = 320;
const GRID_SIZE = 40;
const MAX_UNITS = 4;

interface VectorCanvasProps {
  a: Vec2;
  b: Vec2;
  onChangeA: (v: Vec2) => void;
  onChangeB: (v: Vec2) => void;
  projScalar: number;
}

function VectorCanvas({ a, b, onChangeA, onChangeB, projScalar }: VectorCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<'a' | 'b' | null>(null);

  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;

  function toPixel(vx: number, vy: number): Vec2 {
    return [cx + vx * GRID_SIZE, cy - vy * GRID_SIZE];
  }

  function toUnit(px: number, py: number): Vec2 {
    const ux = Math.round(((px - cx) / GRID_SIZE) * 4) / 4;
    const uy = Math.round(((cy - py) / GRID_SIZE) * 4) / 4;
    return [
      Math.max(-MAX_UNITS, Math.min(MAX_UNITS, ux)),
      Math.max(-MAX_UNITS, Math.min(MAX_UNITS, uy)),
    ];
  }

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragging.current || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const [ux, uy] = toUnit(e.clientX - rect.left, e.clientY - rect.top);
      if (dragging.current === 'a') onChangeA([ux, uy]);
      if (dragging.current === 'b') onChangeB([ux, uy]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeA, onChangeB]
  );

  const onMouseUp = useCallback(() => { dragging.current = null; }, []);

  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  const [ax, ay] = toPixel(a[0], a[1]);
  const [bx, by] = toPixel(b[0], b[1]);

  const units = Math.floor(CANVAS_SIZE / GRID_SIZE / 2) + 1;
  const gridLines: React.JSX.Element[] = [];
  for (let u = -units; u <= units; u++) {
    const px = cx + u * GRID_SIZE;
    const py = cy + u * GRID_SIZE;
    gridLines.push(
      <line key={`v${u}`} className="plane-grid-line" x1={px} y1={0} x2={px} y2={CANVAS_SIZE} />,
      <line key={`h${u}`} className="plane-grid-line" x1={0} y1={py} x2={CANVAS_SIZE} y2={py} />
    );
  }

  const magBSq = b[0] * b[0] + b[1] * b[1];
  const projFactor = magBSq > 0.0001 ? dot(a, b) / magBSq : 0;
  const projVec: Vec2 = [b[0] * projFactor, b[1] * projFactor];
  const [projX, projY] = toPixel(projVec[0], projVec[1]);
  const showProjection = magBSq > 0.0001 && Math.sqrt(a[0] * a[0] + a[1] * a[1]) > 0.01;

  return (
    <div
      className="plane-root"
      style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
    >
      <svg
        ref={svgRef}
        className="plane-svg"
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
        aria-label="2D canvas with vectors A and B"
        role="img"
      >
        <defs>
          <marker id="dp-arrow-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
          </marker>
          <marker id="dp-arrow-peach" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
          <marker id="dp-arrow-sage" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sage)" />
          </marker>
        </defs>

        <g aria-hidden="true">{gridLines}</g>

        <line className="plane-axis" x1={0} y1={cy} x2={CANVAS_SIZE} y2={cy} aria-hidden="true" />
        <line className="plane-axis" x1={cx} y1={0} x2={cx} y2={CANVAS_SIZE} aria-hidden="true" />
        <circle className="plane-origin" cx={cx} cy={cy} r={3} aria-hidden="true" />

        {showProjection && (
          <g aria-hidden="true">
            <line
              x1={ax} y1={ay}
              x2={projX} y2={projY}
              stroke="var(--sage)"
              strokeWidth={1.5}
              strokeDasharray="5 3"
              opacity={0.7}
            />
            <line
              x1={cx} y1={cy}
              x2={projX} y2={projY}
              stroke="var(--sage)"
              strokeWidth={2}
              strokeDasharray="5 3"
              markerEnd="url(#dp-arrow-sage)"
              opacity={0.8}
            />
            {Math.abs(projScalar) > 0.01 && (
              <rect
                x={projX - 4}
                y={projY - 4}
                width={8}
                height={8}
                fill="none"
                stroke="var(--sage)"
                strokeWidth={1}
                opacity={0.6}
                transform={`rotate(${-Math.atan2(b[1], b[0]) * 180 / Math.PI}, ${projX}, ${projY})`}
              />
            )}
          </g>
        )}

        <line
          className="plane-vector vec-j"
          x1={cx} y1={cy}
          x2={bx} y2={by}
          markerEnd="url(#dp-arrow-peach)"
          aria-label={`Vector B: (${fmt2(b[0])}, ${fmt2(b[1])})`}
        />
        <text className="plane-legend vec-j" x={bx + 8} y={by - 5} aria-hidden="true">B</text>
        <text className="plane-coord" x={bx + 8} y={by + 12} aria-hidden="true">
          ({fmt2(b[0])}, {fmt2(b[1])})
        </text>

        <line
          className="plane-vector vec-i"
          x1={cx} y1={cy}
          x2={ax} y2={ay}
          markerEnd="url(#dp-arrow-sky)"
          aria-label={`Vector A: (${fmt2(a[0])}, ${fmt2(a[1])})`}
        />
        <text className="plane-legend vec-i" x={ax + 8} y={ay - 5} aria-hidden="true">A</text>
        <text className="plane-coord" x={ax + 8} y={ay + 12} aria-hidden="true">
          ({fmt2(a[0])}, {fmt2(a[1])})
        </text>

        <circle
          className="plane-handle handle-i"
          cx={ax}
          cy={ay}
          r={6}
          aria-label={`Vector A tip at (${fmt2(a[0])}, ${fmt2(a[1])}). Drag to reposition.`}
          role="slider"
          tabIndex={0}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'a'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 1;
            if (e.key === 'ArrowRight') onChangeA([a[0] + step, a[1]]);
            if (e.key === 'ArrowLeft')  onChangeA([a[0] - step, a[1]]);
            if (e.key === 'ArrowUp')    onChangeA([a[0], a[1] + step]);
            if (e.key === 'ArrowDown')  onChangeA([a[0], a[1] - step]);
          }}
        />
        <circle
          className="plane-handle handle-j"
          cx={bx}
          cy={by}
          r={6}
          aria-label={`Vector B tip at (${fmt2(b[0])}, ${fmt2(b[1])}). Drag to reposition.`}
          role="slider"
          tabIndex={0}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'b'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 1;
            if (e.key === 'ArrowRight') onChangeB([b[0] + step, b[1]]);
            if (e.key === 'ArrowLeft')  onChangeB([b[0] - step, b[1]]);
            if (e.key === 'ArrowUp')    onChangeB([b[0], b[1] + step]);
            if (e.key === 'ArrowDown')  onChangeB([b[0], b[1] - step]);
          }}
        />
      </svg>
    </div>
  );
}

// ─── Dot product breakdown panel ─────────────────────────────────────────────

function DotPanel({ a, b, result }: { a: Vec2; b: Vec2; result: DotResult }) {
  const signClass =
    result.sign === 'positive'
      ? 'dp-sign-positive'
      : result.sign === 'negative'
      ? 'dp-sign-negative'
      : 'dp-sign-zero';

  const signLabel =
    result.sign === 'positive'
      ? 'acute (< 90°)'
      : result.sign === 'negative'
      ? 'obtuse (> 90°)'
      : 'perpendicular (= 90°)';

  return (
    <div className="dp-panel">
      <div className="dp-result-row">
        <span className="dp-result-label">A · B</span>
        <span className={`dp-result-val ${signClass}`} aria-live="polite">
          {fmt(result.dot)}
        </span>
      </div>

      <div className="dp-breakdown">
        <span className="dp-breakdown-formula">
          = {fmt2(a[0])} &times; {fmt2(b[0])} + {fmt2(a[1])} &times; {fmt2(b[1])}
        </span>
        <span className="dp-breakdown-formula">
          = {fmt2(a[0] * b[0])} + {fmt2(a[1] * b[1])}
        </span>
      </div>

      <div className="dp-stat-group">
        <div className="stat-row">
          <span className="stat-label">|A|</span>
          <span className="stat-val">{fmt(result.magA)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">|B|</span>
          <span className="stat-val">{fmt(result.magB)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">angle</span>
          <span className="stat-val">
            {fmt(result.thetaDeg, 1)}&deg;&nbsp;
            <span className="stat-mono">({fmt(result.thetaRad, 3)} rad)</span>
          </span>
        </div>
        <div className="stat-row">
          <span className="stat-label">sign</span>
          <span className={`stat-val ${signClass}`}>{signLabel}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">proj A onto B</span>
          <span className="stat-val">{fmt(result.projScalar)}</span>
        </div>
      </div>

      <div className="dp-identity" aria-hidden="true">
        A &middot; B = |A||B|cos&nbsp;&theta;
        {result.magA > 0.01 && result.magB > 0.01 && (
          <span className="dp-identity-sub">
            = {fmt(result.magA, 2)} &times; {fmt(result.magB, 2)} &times; {fmt(result.cosTheta, 3)}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function DotProductView({
  ctx,
}: {
  ctx: RenderContext<DotState, DotResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="dp-layout">
      {/* ── Input zone (canvas) ────────────────────── */}
      <div className="dp-canvas-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · drag vectors A and B
        </div>
        <VectorCanvas
          a={state.a}
          b={state.b}
          onChangeA={(v) => setState((prev) => ({ ...prev, a: v }))}
          onChangeB={(v) => setState((prev) => ({ ...prev, b: v }))}
          projScalar={result.projScalar}
        />
        <div className="dp-legend" aria-label="color legend">
          <span className="dp-legend-item">
            <span className="dp-legend-swatch" style={{ background: 'var(--sky)' }} />
            vector A
          </span>
          <span className="dp-legend-item">
            <span className="dp-legend-swatch" style={{ background: 'var(--peach)' }} />
            vector B
          </span>
          <span className="dp-legend-item">
            <span className="dp-legend-swatch" style={{ background: 'var(--sage)', opacity: 0.8 }} />
            projection
          </span>
        </div>
      </div>

      {/* ── Output zone (stats) ───────────────────── */}
      <div className="dp-output-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · dot product
        </div>
        <DotPanel a={state.a} b={state.b} result={result} />
      </div>

      <style>{`
        .dp-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .dp-canvas-zone, .dp-output-zone {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .dp-legend {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .dp-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-secondary);
        }
        .dp-legend-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .dp-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
          min-width: 240px;
        }
        .dp-result-row {
          display: flex;
          align-items: baseline;
          gap: 12px;
        }
        .dp-result-label {
          font-family: var(--font-mono);
          font-size: 14px;
          color: var(--text-tertiary);
        }
        .dp-result-val {
          font-family: var(--font-mono);
          font-size: 36px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
          transition: color 150ms ease;
        }
        .dp-sign-positive { color: var(--sage); }
        .dp-sign-negative { color: var(--peach); }
        .dp-sign-zero     { color: var(--text-tertiary); }
        .dp-breakdown {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 10px 12px;
          background: var(--surface-2);
          border-radius: var(--radius-sm);
        }
        .dp-breakdown-formula {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
        }
        .dp-stat-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .stat-mono {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .dp-identity {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-tertiary);
          border-top: 1px solid var(--border);
          padding-top: 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .dp-identity-sub {
          font-size: 11px;
          color: var(--text-tertiary);
          opacity: 0.8;
        }
      `}</style>
    </div>
  );
}
