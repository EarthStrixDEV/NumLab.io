'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec2 = [number, number];

type BasisState = {
  e1: Vec2;
  e2: Vec2;
  v: Vec2;
  showBothGrids: boolean;
};

type BasisResult = {
  P: [[number, number], [number, number]];
  Pinv: [[number, number], [number, number]] | null;
  vNew: Vec2 | null;
  det: number;
  singular: boolean;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n: number, d = 3): string {
  if (!isFinite(n)) return '?';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  return n.toFixed(d).replace(/\.?0+$/, '');
}

function snap(v: number): number {
  return Math.round(v * 4) / 4;
}

// ─── Basis Change Canvas ──────────────────────────────────────────────────────

const CANVAS_SIZE = 320;
const GRID_SIZE = 40;
const MAX_UNITS = 3;

type Handle = 'e1' | 'e2' | 'v';

interface BasisCanvasProps {
  e1: Vec2;
  e2: Vec2;
  v: Vec2;
  showBothGrids: boolean;
  singular: boolean;
  onChangeE1: (v: Vec2) => void;
  onChangeE2: (v: Vec2) => void;
  onChangeV:  (v: Vec2) => void;
}

function BasisCanvas({ e1, e2, v, showBothGrids, singular, onChangeE1, onChangeE2, onChangeV }: BasisCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<Handle | null>(null);

  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;

  function toPixel(vx: number, vy: number): [number, number] {
    return [cx + vx * GRID_SIZE, cy - vy * GRID_SIZE];
  }

  function toUnit(px: number, py: number): Vec2 {
    const ux = snap((px - cx) / GRID_SIZE);
    const uy = snap((cy - py) / GRID_SIZE);
    return [
      Math.max(-MAX_UNITS, Math.min(MAX_UNITS, ux)),
      Math.max(-MAX_UNITS, Math.min(MAX_UNITS, uy)),
    ];
  }

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragging.current || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const uv = toUnit(e.clientX - rect.left, e.clientY - rect.top);
      if (dragging.current === 'e1') onChangeE1(uv);
      if (dragging.current === 'e2') onChangeE2(uv);
      if (dragging.current === 'v')  onChangeV(uv);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeE1, onChangeE2, onChangeV]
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

  // Grid lines (standard)
  const units = Math.floor(CANVAS_SIZE / GRID_SIZE / 2) + 1;
  const stdGrid: React.JSX.Element[] = [];
  for (let u = -units; u <= units; u++) {
    const px = cx + u * GRID_SIZE;
    const py = cy + u * GRID_SIZE;
    stdGrid.push(
      <line key={`sv${u}`} className="plane-grid-line" x1={px} y1={0} x2={px} y2={CANVAS_SIZE} />,
      <line key={`sh${u}`} className="plane-grid-line" x1={0} y1={py} x2={CANVAS_SIZE} y2={py} />
    );
  }

  // Transformed grid lines (new basis)
  const GRID_N = 4;
  const newGrid: React.JSX.Element[] = [];
  if (showBothGrids && !singular) {
    for (let t = -GRID_N; t <= GRID_N; t++) {
      // Lines along e1 direction
      const [sx, sy] = toPixel(t * e2[0] - GRID_N * e1[0], t * e2[1] - GRID_N * e1[1]);
      const [ex, ey] = toPixel(t * e2[0] + GRID_N * e1[0], t * e2[1] + GRID_N * e1[1]);
      // Lines along e2 direction
      const [sx2, sy2] = toPixel(t * e1[0] - GRID_N * e2[0], t * e1[1] - GRID_N * e2[1]);
      const [ex2, ey2] = toPixel(t * e1[0] + GRID_N * e2[0], t * e1[1] + GRID_N * e2[1]);
      newGrid.push(
        <line key={`ng1-${t}`} x1={sx} y1={sy} x2={ex} y2={ey} className="basis-new-grid-line basis-e1-line" />,
        <line key={`ng2-${t}`} x1={sx2} y1={sy2} x2={ex2} y2={ey2} className="basis-new-grid-line basis-e2-line" />
      );
    }
  }

  const [e1x, e1y] = toPixel(e1[0], e1[1]);
  const [e2x, e2y] = toPixel(e2[0], e2[1]);
  const [vx, vy] = toPixel(v[0], v[1]);

  return (
    <div className="basis-canvas-root" style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}>
      <svg
        ref={svgRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
        role="img"
        aria-label="2D plane showing standard and new basis"
      >
        <defs>
          <marker id="bc-arrow-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
          </marker>
          <marker id="bc-arrow-peach" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
          <marker id="bc-arrow-gold" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--gold)" />
          </marker>
        </defs>

        {/* Standard grid (gray) */}
        <g aria-hidden="true">{stdGrid}</g>

        {/* New basis grid (colored, faint) */}
        {showBothGrids && !singular && (
          <g aria-hidden="true">{newGrid}</g>
        )}

        {/* Axes */}
        <line className="plane-axis" x1={0} y1={cy} x2={CANVAS_SIZE} y2={cy} aria-hidden="true" />
        <line className="plane-axis" x1={cx} y1={0} x2={cx} y2={CANVAS_SIZE} aria-hidden="true" />
        <circle className="plane-origin" cx={cx} cy={cy} r={3} aria-hidden="true" />

        {/* e1 vector (sky) */}
        <line
          x1={cx} y1={cy} x2={e1x} y2={e1y}
          stroke="var(--sky)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#bc-arrow-sky)"
          aria-label={`New basis e1: (${fmt(e1[0])}, ${fmt(e1[1])})`}
        />
        <text x={e1x + 6} y={e1y - 4} className="basis-vec-label basis-label-sky" aria-hidden="true">e&#x2081;</text>

        {/* e2 vector (peach) */}
        <line
          x1={cx} y1={cy} x2={e2x} y2={e2y}
          stroke="var(--peach)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#bc-arrow-peach)"
          aria-label={`New basis e2: (${fmt(e2[0])}, ${fmt(e2[1])})`}
        />
        <text x={e2x + 6} y={e2y - 4} className="basis-vec-label basis-label-peach" aria-hidden="true">e&#x2082;</text>

        {/* Vector v (gold) */}
        <line
          x1={cx} y1={cy} x2={vx} y2={vy}
          stroke="var(--gold)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#bc-arrow-gold)"
          aria-label={`Vector v: (${fmt(v[0])}, ${fmt(v[1])})`}
        />
        <text x={vx + 6} y={vy - 4} className="basis-vec-label" style={{ fill: 'var(--gold)' }} aria-hidden="true">v</text>

        {/* Draggable handles */}
        <circle
          cx={e1x} cy={e1y} r={6}
          className="plane-handle handle-i"
          role="slider"
          tabIndex={0}
          aria-label={`Basis vector e1 at (${fmt(e1[0])}, ${fmt(e1[1])}). Drag to change.`}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'e1'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 1;
            if (e.key === 'ArrowRight') onChangeE1([e1[0] + step, e1[1]]);
            if (e.key === 'ArrowLeft')  onChangeE1([e1[0] - step, e1[1]]);
            if (e.key === 'ArrowUp')    onChangeE1([e1[0], e1[1] + step]);
            if (e.key === 'ArrowDown')  onChangeE1([e1[0], e1[1] - step]);
          }}
        />
        <circle
          cx={e2x} cy={e2y} r={6}
          className="plane-handle handle-j"
          role="slider"
          tabIndex={0}
          aria-label={`Basis vector e2 at (${fmt(e2[0])}, ${fmt(e2[1])}). Drag to change.`}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'e2'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 1;
            if (e.key === 'ArrowRight') onChangeE2([e2[0] + step, e2[1]]);
            if (e.key === 'ArrowLeft')  onChangeE2([e2[0] - step, e2[1]]);
            if (e.key === 'ArrowUp')    onChangeE2([e2[0], e2[1] + step]);
            if (e.key === 'ArrowDown')  onChangeE2([e2[0], e2[1] - step]);
          }}
        />
        <circle
          cx={vx} cy={vy} r={6}
          className="plane-handle"
          style={{ fill: 'var(--gold)', stroke: 'var(--surface)', strokeWidth: 2 }}
          role="slider"
          tabIndex={0}
          aria-label={`Vector v at (${fmt(v[0])}, ${fmt(v[1])}). Drag to reposition.`}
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

export default function BasisChangeView({
  ctx,
}: {
  ctx: RenderContext<BasisState, BasisResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="bc-layout">
      {/* ── Input zone ─────────────────────────────── */}
      <div className="bc-input-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · drag basis vectors and v
        </div>

        <BasisCanvas
          e1={state.e1}
          e2={state.e2}
          v={state.v}
          showBothGrids={state.showBothGrids}
          singular={result.singular}
          onChangeE1={(v) => setState((prev) => ({ ...prev, e1: v }))}
          onChangeE2={(v) => setState((prev) => ({ ...prev, e2: v }))}
          onChangeV={(v)  => setState((prev) => ({ ...prev, v }))}
        />

        <label className="bc-toggle">
          <input
            type="checkbox"
            checked={state.showBothGrids}
            onChange={(e) =>
              setState((prev) => ({ ...prev, showBothGrids: e.target.checked }))
            }
          />
          show new coordinate grid
        </label>

        <div className="bc-legend" aria-label="color legend">
          <span className="bc-legend-item">
            <span className="bc-legend-swatch" style={{ background: 'var(--sky)' }} />
            e&#x2081; (new basis 1)
          </span>
          <span className="bc-legend-item">
            <span className="bc-legend-swatch" style={{ background: 'var(--peach)' }} />
            e&#x2082; (new basis 2)
          </span>
          <span className="bc-legend-item">
            <span className="bc-legend-swatch" style={{ background: 'var(--gold)' }} />
            v (vector to re-express)
          </span>
        </div>
      </div>

      {/* ── Output zone ────────────────────────────── */}
      <div className="bc-output-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · vector in new basis
        </div>

        <div className="bc-result-panel">
          {/* P matrix */}
          <div className="bc-matrix-display">
            <span className="bc-matrix-label">
              P = [e&#x2081; | e&#x2082;]
            </span>
            <div className="bc-matrix-grid" aria-label="change-of-basis matrix P">
              {result.P.map((row, r) =>
                row.map((val, c) => (
                  <span key={`${r}-${c}`} className="bc-matrix-cell">{fmt(val, 2)}</span>
                ))
              )}
            </div>
          </div>

          {/* v in standard vs new */}
          <div className="bc-vec-comparison">
            <div className="stat-row">
              <span className="stat-label">v (standard)</span>
              <span className="stat-val">
                ({fmt(state.v[0], 2)}, {fmt(state.v[1], 2)})
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-label">v (new basis)</span>
              <span className="stat-val" aria-live="polite">
                {result.vNew
                  ? `(${fmt(result.vNew[0], 3)}, ${fmt(result.vNew[1], 3)})`
                  : 'undefined — singular basis'}
              </span>
            </div>
          </div>

          {/* Formula */}
          <div className="bc-formula" aria-hidden="true">
            v' = P&#x207B;&#xB9; &middot; v
          </div>

          {/* Singular warning */}
          {result.singular && (
            <p className="bc-singular-msg">
              Basis vectors are parallel — not a valid coordinate system.
            </p>
          )}

          <div className="bc-meta-group">
            <div className="stat-row">
              <span className="stat-label">det(P)</span>
              <span className={`stat-val${result.singular ? ' bc-singular-val' : ''}`}>
                {fmt(result.det, 3)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .bc-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .bc-input-zone, .bc-output-zone {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .bc-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--text-secondary);
          cursor: pointer;
        }
        .bc-legend {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .bc-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-secondary);
        }
        .bc-legend-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .bc-canvas-root {
          position: relative;
        }
        .bc-result-panel {
          display: flex;
          flex-direction: column;
          gap: 20px;
          min-width: 260px;
        }
        .bc-matrix-display {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .bc-matrix-label {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .bc-matrix-grid {
          display: grid;
          grid-template-columns: repeat(2, 56px);
          gap: 4px;
          padding: 8px;
          background: var(--surface-2);
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
          width: fit-content;
        }
        .bc-matrix-cell {
          font-family: var(--font-mono);
          font-size: 14px;
          font-variant-numeric: tabular-nums;
          text-align: center;
          color: var(--text);
          padding: 4px 0;
        }
        .bc-vec-comparison {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .bc-formula {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-tertiary);
          padding: 8px 12px;
          background: var(--surface-2);
          border-radius: var(--radius-sm);
        }
        .bc-singular-msg {
          font-size: 12px;
          color: var(--peach);
          padding: 8px 12px;
          background: var(--peach-bg);
          border-radius: var(--radius-sm);
        }
        .bc-singular-val {
          color: var(--peach);
        }
        .bc-meta-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          border-top: 1px solid var(--border);
          padding-top: 12px;
        }
        .basis-canvas-root {
          position: relative;
        }
        .basis-vec-label {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 600;
        }
        .basis-label-sky   { fill: var(--sky); }
        .basis-label-peach { fill: var(--peach); }
        .basis-new-grid-line {
          stroke-width: 0.75;
          opacity: 0.3;
        }
        .basis-e1-line { stroke: var(--sky); }
        .basis-e2-line { stroke: var(--peach); }
      `}</style>
    </div>
  );
}
