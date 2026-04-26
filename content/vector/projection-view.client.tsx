'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec2 = [number, number];

type ProjectionState = {
  u: Vec2;
  v: Vec2;
  unitVectorMode: boolean;
};

type ProjectionResult = {
  scalarProj: number;
  vectorProj: Vec2;
  perpComponent: Vec2;
  magU: number;
  magV: number;
  dotProduct: number;
  sign: 'positive' | 'negative' | 'zero';
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n: number, d = 3): string {
  if (!isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs < 0.001) return n.toPrecision(2);
  return n.toFixed(d).replace(/\.?0+$/, '');
}

function snap(v: number): number {
  return Math.round(v * 4) / 4;
}

// ─── Projection Canvas ────────────────────────────────────────────────────────

const CANVAS_SIZE = 320;
const GRID_SIZE = 48;
const MAX_UNITS = 3;

type Handle = 'u' | 'v';

interface ProjectionCanvasProps {
  u: Vec2;
  v: Vec2;
  vectorProj: Vec2;
  perpComponent: Vec2;
  sign: 'positive' | 'negative' | 'zero';
  unitVectorMode: boolean;
  onChangeU: (v: Vec2) => void;
  onChangeV: (v: Vec2) => void;
}

function ProjectionCanvas({
  u, v, vectorProj, perpComponent, sign, unitVectorMode,
  onChangeU, onChangeV,
}: ProjectionCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<Handle | null>(null);

  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;

  function toPixel(vx: number, vy: number): [number, number] {
    return [cx + vx * GRID_SIZE, cy - vy * GRID_SIZE];
  }

  function toUnit(px: number, py: number, forceUnit: boolean): Vec2 {
    let ux = snap((px - cx) / GRID_SIZE);
    let uy = snap((cy - py) / GRID_SIZE);
    ux = Math.max(-MAX_UNITS, Math.min(MAX_UNITS, ux));
    uy = Math.max(-MAX_UNITS, Math.min(MAX_UNITS, uy));
    if (forceUnit) {
      const m = Math.sqrt(ux * ux + uy * uy);
      if (m > 0.01) { ux /= m; uy /= m; }
      else { ux = 1; uy = 0; }
    }
    return [ux, uy];
  }

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragging.current || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const isV = dragging.current === 'v';
      const uv = toUnit(e.clientX - rect.left, e.clientY - rect.top, isV && unitVectorMode);
      if (dragging.current === 'u') onChangeU(uv);
      if (dragging.current === 'v') onChangeV(uv);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeU, onChangeV, unitVectorMode]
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

  // Grid
  const units = Math.floor(CANVAS_SIZE / GRID_SIZE / 2) + 1;
  const gridLines: React.JSX.Element[] = [];
  for (let uu = -units; uu <= units; uu++) {
    const px = cx + uu * GRID_SIZE;
    const py = cy + uu * GRID_SIZE;
    gridLines.push(
      <line key={`v${uu}`} className="plane-grid-line" x1={px} y1={0} x2={px} y2={CANVAS_SIZE} />,
      <line key={`h${uu}`} className="plane-grid-line" x1={0} y1={py} x2={CANVAS_SIZE} y2={py} />
    );
  }

  const [ux, uy] = toPixel(u[0], u[1]);
  const [vx, vy] = toPixel(v[0], v[1]);
  const [projX, projY] = toPixel(vectorProj[0], vectorProj[1]);

  // Perpendicular foot from u-tip to projection line
  const [perpTipX, perpTipY] = toPixel(
    vectorProj[0] + perpComponent[0],
    vectorProj[1] + perpComponent[1]
  );

  // Right-angle box at foot
  const magV = Math.sqrt(v[0] * v[0] + v[1] * v[1]);
  const vDirX = magV > 0 ? v[0] / magV : 1;
  const vDirY = magV > 0 ? v[1] / magV : 0;
  const boxSize = 6;
  const boxPts = [
    [projX + vDirX * boxSize, projY - vDirY * boxSize],
    [projX + vDirX * boxSize - vDirY * boxSize * (-1), projY - vDirY * boxSize - vDirX * boxSize * (-1)],
    [projX - vDirY * boxSize * (-1), projY - vDirX * boxSize * (-1)],
  ].map(([bx, by]) => `${bx!.toFixed(1)},${by!.toFixed(1)}`).join(' ');

  const projColor = sign === 'positive' ? 'var(--gold)' : sign === 'negative' ? 'var(--peach)' : 'var(--text-tertiary)';

  return (
    <div className="proj-canvas-root" style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}>
      <svg
        ref={svgRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
        role="img"
        aria-label="Vector projection of u onto v"
      >
        <defs>
          <marker id="vp-arrow-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
          </marker>
          <marker id="vp-arrow-peach" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
          <marker id="vp-arrow-sage" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sage)" />
          </marker>
          <marker id="vp-arrow-gold" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--gold)" />
          </marker>
        </defs>

        <g aria-hidden="true">{gridLines}</g>

        <line className="plane-axis" x1={0} y1={cy} x2={CANVAS_SIZE} y2={cy} aria-hidden="true" />
        <line className="plane-axis" x1={cx} y1={0} x2={cx} y2={CANVAS_SIZE} aria-hidden="true" />
        <circle className="plane-origin" cx={cx} cy={cy} r={3} aria-hidden="true" />

        {/* Perpendicular dashed line from u-tip to proj foot */}
        <line
          x1={ux} y1={uy}
          x2={projX} y2={projY}
          stroke="var(--sage)"
          strokeWidth={1.5}
          strokeDasharray="5 3"
          opacity={0.7}
          aria-hidden="true"
        />

        {/* Right-angle marker */}
        <polyline
          points={boxPts}
          fill="none"
          stroke="var(--sage)"
          strokeWidth={1}
          opacity={0.6}
          aria-hidden="true"
        />

        {/* Perpendicular component arrow (sage) */}
        <line
          x1={projX} y1={projY}
          x2={ux} y2={uy}
          stroke="var(--sage)"
          strokeWidth={2}
          strokeLinecap="round"
          markerEnd="url(#vp-arrow-sage)"
          aria-label="Perpendicular component of u"
        />

        {/* Vector projection arrow (gold/peach/gray depending on sign) */}
        {Math.abs(vectorProj[0]) + Math.abs(vectorProj[1]) > 0.01 && (
          <line
            x1={cx} y1={cy}
            x2={projX} y2={projY}
            stroke={projColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            markerEnd={sign === 'negative' ? 'url(#vp-arrow-peach)' : sign === 'zero' ? undefined : 'url(#vp-arrow-gold)'}
            aria-label={`Vector projection proj_v(u)`}
          />
        )}

        {/* v vector (peach) — shown extended or at unit length */}
        <line
          x1={cx} y1={cy} x2={vx} y2={vy}
          stroke="var(--peach)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#vp-arrow-peach)"
          aria-label={`Vector v: (${fmt(v[0])}, ${fmt(v[1])})`}
        />
        <text x={vx + 6} y={vy - 4} className="proj-vec-label proj-label-peach" aria-hidden="true">v</text>

        {/* u vector (sky) */}
        <line
          x1={cx} y1={cy} x2={ux} y2={uy}
          stroke="var(--sky)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#vp-arrow-sky)"
          aria-label={`Vector u: (${fmt(u[0])}, ${fmt(u[1])})`}
        />
        <text x={ux + 6} y={uy - 4} className="proj-vec-label proj-label-sky" aria-hidden="true">u</text>

        {/* Draggable handles */}
        <circle
          cx={ux} cy={uy} r={6}
          className="plane-handle handle-i"
          role="slider"
          tabIndex={0}
          aria-label={`Vector u tip at (${fmt(u[0])}, ${fmt(u[1])}). Drag to reposition.`}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'u'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 1;
            if (e.key === 'ArrowRight') onChangeU([u[0] + step, u[1]]);
            if (e.key === 'ArrowLeft')  onChangeU([u[0] - step, u[1]]);
            if (e.key === 'ArrowUp')    onChangeU([u[0], u[1] + step]);
            if (e.key === 'ArrowDown')  onChangeU([u[0], u[1] - step]);
          }}
        />
        <circle
          cx={vx} cy={vy} r={6}
          className="plane-handle handle-j"
          role="slider"
          tabIndex={0}
          aria-label={`Vector v tip at (${fmt(v[0])}, ${fmt(v[1])}). Drag to reposition.`}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'v'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 1;
            if (e.key === 'ArrowRight') onChangeV([v[0] + step, v[1]]);
            if (e.key === 'ArrowLeft')  onChangeV([v[0] - step, v[1]]);
            if (e.key === 'ArrowUp')    onChangeV([v[0], v[1] + step]);
            if (e.key === 'ArrowDown')  onChangeV([v[0], v[1] - step]);
          }}
        />
      </svg>
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function VectorProjectionView({
  ctx,
}: {
  ctx: RenderContext<ProjectionState, ProjectionResult>;
}) {
  const { state, result, setState } = ctx;

  const signColorClass =
    result.sign === 'positive'
      ? 'vp-sign-positive'
      : result.sign === 'negative'
      ? 'vp-sign-negative'
      : 'vp-sign-zero';

  return (
    <div className="vp-layout">
      {/* ── Input zone ─────────────────────────────── */}
      <div className="vp-input-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · drag vectors u and v
        </div>

        <ProjectionCanvas
          u={state.u}
          v={state.v}
          vectorProj={result.vectorProj}
          perpComponent={result.perpComponent}
          sign={result.sign}
          unitVectorMode={state.unitVectorMode}
          onChangeU={(v) => setState((prev) => ({ ...prev, u: v }))}
          onChangeV={(v) => setState((prev) => ({ ...prev, v }))}
        />

        <label className="vp-toggle">
          <input
            type="checkbox"
            checked={state.unitVectorMode}
            onChange={(e) =>
              setState((prev) => ({ ...prev, unitVectorMode: e.target.checked }))
            }
          />
          unit vector mode (lock |v| = 1)
        </label>

        <div className="vp-legend" aria-label="color legend">
          <span className="vp-legend-item">
            <span className="vp-legend-swatch" style={{ background: 'var(--sky)' }} />
            u
          </span>
          <span className="vp-legend-item">
            <span className="vp-legend-swatch" style={{ background: 'var(--peach)' }} />
            v
          </span>
          <span className="vp-legend-item">
            <span className="vp-legend-swatch" style={{ background: 'var(--gold)' }} />
            proj&#x1D20;(u)
          </span>
          <span className="vp-legend-item">
            <span className="vp-legend-swatch" style={{ background: 'var(--sage)' }} />
            perp
          </span>
        </div>
      </div>

      {/* ── Output zone ────────────────────────────── */}
      <div className="vp-output-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · projection
        </div>

        <div className="vp-result-panel">
          {/* Scalar projection — big display */}
          <div className="vp-scalar-display">
            <span className="vp-scalar-label">comp&#x1D20;(u) — scalar projection</span>
            <span className={`vp-scalar-val ${signColorClass}`} aria-live="polite">
              {fmt(result.scalarProj, 3)}
            </span>
          </div>

          {/* Vector projection */}
          <div className="stat-row">
            <span className="stat-label">proj&#x1D20;(u)</span>
            <span className="stat-val">
              ({fmt(result.vectorProj[0], 3)}, {fmt(result.vectorProj[1], 3)})
            </span>
          </div>

          <div className="stat-row">
            <span className="stat-label">perp component</span>
            <span className="stat-val">
              ({fmt(result.perpComponent[0], 3)}, {fmt(result.perpComponent[1], 3)})
            </span>
          </div>

          <div className="vp-stat-group">
            <div className="stat-row">
              <span className="stat-label">|u|</span>
              <span className="stat-val">{fmt(result.magU)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">|v|</span>
              <span className="stat-val">{fmt(result.magV)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">u &middot; v</span>
              <span className="stat-val">{fmt(result.dotProduct)}</span>
            </div>
          </div>

          <div className="vp-formulas" aria-hidden="true">
            <div className="vp-formula-line">
              comp&#x1D20;(u) = u&middot;v / |v|
            </div>
            <div className="vp-formula-line">
              proj&#x1D20;(u) = (u&middot;v / |v|&sup2;) &middot; v
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .vp-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .vp-input-zone, .vp-output-zone {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .vp-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--text-secondary);
          cursor: pointer;
        }
        .vp-legend {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .vp-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-secondary);
        }
        .vp-legend-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .proj-canvas-root {
          position: relative;
        }
        .vp-result-panel {
          display: flex;
          flex-direction: column;
          gap: 20px;
          min-width: 260px;
        }
        .vp-scalar-display {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .vp-scalar-label {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .vp-scalar-val {
          font-family: var(--font-mono);
          font-size: 36px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
          transition: color var(--duration-fast);
        }
        .vp-sign-positive { color: var(--gold); }
        .vp-sign-negative { color: var(--peach); }
        .vp-sign-zero     { color: var(--text-tertiary); }
        .vp-stat-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .vp-formulas {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 10px 12px;
          background: var(--surface-2);
          border-radius: var(--radius-sm);
          border-top: 1px solid var(--border);
        }
        .vp-formula-line {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-tertiary);
        }
        .proj-vec-label {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 600;
        }
        .proj-label-sky   { fill: var(--sky); }
        .proj-label-peach { fill: var(--peach); }
      `}</style>
    </div>
  );
}
