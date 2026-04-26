'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type ComplexState = {
  z1: { re: number; im: number };
  z2: { re: number; im: number };
  unitCircleMode: boolean;
};

type PolarForm = {
  r: number;
  theta: number;
};

type ComplexResult = {
  product: { re: number; im: number };
  z1Polar: PolarForm;
  z2Polar: PolarForm;
  productPolar: PolarForm;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(n: number, d = 3): string {
  if (!isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs < 0.001) return n.toPrecision(2);
  return n.toFixed(d).replace(/\.?0+$/, '');
}

function fmtComplex(re: number, im: number): string {
  if (Math.abs(im) < 0.0001) return fmt(re, 3);
  const sign = im < 0 ? ' - ' : ' + ';
  return `${fmt(re, 3)}${sign}${fmt(Math.abs(im), 3)}i`;
}

function fmtPolar(r: number, theta: number): string {
  return `${fmt(r, 3)} ∠ ${fmt(theta * 180 / Math.PI, 1)}°`;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

// ─── Argand Plane Canvas ──────────────────────────────────────────────────────

const CANVAS_SIZE = 300;
const GRID_SIZE = 50;
const MAX_UNITS = 2.5;

interface ArgandPlaneProps {
  z1: { re: number; im: number };
  z2: { re: number; im: number };
  product: { re: number; im: number };
  unitCircleMode: boolean;
  onChangeZ1: (v: { re: number; im: number }) => void;
  onChangeZ2: (v: { re: number; im: number }) => void;
}

function ArgandPlane({ z1, z2, product, unitCircleMode, onChangeZ1, onChangeZ2 }: ArgandPlaneProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<'z1' | 'z2' | null>(null);

  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;

  function toPixel(re: number, im: number): [number, number] {
    return [cx + re * GRID_SIZE, cy - im * GRID_SIZE];
  }

  function toComplex(px: number, py: number, unitCircle: boolean): { re: number; im: number } {
    let re = Math.max(-MAX_UNITS, Math.min(MAX_UNITS, (px - cx) / GRID_SIZE));
    let im = Math.max(-MAX_UNITS, Math.min(MAX_UNITS, (cy - py) / GRID_SIZE));
    if (unitCircle) {
      const mag = Math.sqrt(re * re + im * im);
      if (mag > 0.01) { re /= mag; im /= mag; }
      else { re = 1; im = 0; }
    }
    return {
      re: Math.round(re * 4) / 4,
      im: Math.round(im * 4) / 4,
    };
  }

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragging.current || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (dragging.current === 'z1') onChangeZ1(toComplex(px, py, false));
      if (dragging.current === 'z2') onChangeZ2(toComplex(px, py, unitCircleMode));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeZ1, onChangeZ2, unitCircleMode]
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

  const [z1x, z1y] = toPixel(z1.re, z1.im);
  const [z2x, z2y] = toPixel(z2.re, z2.im);
  const [prodX, prodY] = toPixel(product.re, product.im);

  // Grid lines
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

  // Arc for z1 angle
  const z1r = Math.sqrt(z1.re * z1.re + z1.im * z1.im);
  const z1Theta = Math.atan2(z1.im, z1.re);
  const arcR1 = z1r * GRID_SIZE * 0.4;

  // Arc for product angle
  const prodR = Math.sqrt(product.re * product.re + product.im * product.im);
  const prodTheta = Math.atan2(product.im, product.re);
  const arcR2 = prodR * GRID_SIZE * 0.3;

  function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
    const start = [cx + r * Math.cos(-startAngle), cy + r * Math.sin(-startAngle)];
    const end   = [cx + r * Math.cos(-endAngle),   cy + r * Math.sin(-endAngle)];
    const large = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0;
    const sweep = endAngle > startAngle ? 0 : 1;
    return `M${start[0].toFixed(1)},${start[1].toFixed(1)} A${r},${r} 0 ${large},${sweep} ${end[0].toFixed(1)},${end[1].toFixed(1)}`;
  }

  return (
    <div className="argand-root" style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}>
      <svg
        ref={svgRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
        role="img"
        aria-label="Argand plane showing complex number multiplication"
      >
        <defs>
          <marker id="cm-arrow-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
          </marker>
          <marker id="cm-arrow-peach" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
          <marker id="cm-arrow-gold" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--gold)" />
          </marker>
        </defs>

        <g aria-hidden="true">{gridLines}</g>

        {/* Unit circle */}
        <circle
          cx={cx} cy={cy} r={GRID_SIZE}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth={1}
          strokeDasharray="4 4"
          opacity={0.5}
          aria-hidden="true"
        />

        <line className="plane-axis" x1={0} y1={cy} x2={CANVAS_SIZE} y2={cy} aria-hidden="true" />
        <line className="plane-axis" x1={cx} y1={0} x2={cx} y2={CANVAS_SIZE} aria-hidden="true" />
        <circle className="plane-origin" cx={cx} cy={cy} r={3} aria-hidden="true" />

        {/* Axis labels */}
        <text x={CANVAS_SIZE - 8} y={cy - 6} className="argand-axis-label" textAnchor="end" aria-hidden="true">Re</text>
        <text x={cx + 6} y={14} className="argand-axis-label" aria-hidden="true">Im</text>

        {/* Angle arc for z1 */}
        {z1r > 0.05 && Math.abs(z1Theta) > 0.05 && (
          <path
            d={describeArc(cx, cy, arcR1, 0, z1Theta)}
            fill="none"
            stroke="var(--sky)"
            strokeWidth={1.5}
            opacity={0.5}
            aria-hidden="true"
          />
        )}

        {/* Angle arc for product */}
        {prodR > 0.05 && Math.abs(prodTheta) > 0.05 && (
          <path
            d={describeArc(cx, cy, arcR2, 0, prodTheta)}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={1.5}
            opacity={0.5}
            aria-hidden="true"
          />
        )}

        {/* Product vector (gold) */}
        <line
          x1={cx} y1={cy} x2={prodX} y2={prodY}
          stroke="var(--gold)"
          strokeWidth={2}
          strokeLinecap="round"
          markerEnd="url(#cm-arrow-gold)"
          strokeDasharray="6 3"
          aria-label={`Product z1·z2 = ${fmtComplex(product.re, product.im)}`}
        />
        <text x={prodX + 6} y={prodY - 4} className="argand-vec-label" style={{ fill: 'var(--gold)' }} aria-hidden="true">z&#x2081;&middot;z&#x2082;</text>

        {/* z2 vector (peach) */}
        <line
          x1={cx} y1={cy} x2={z2x} y2={z2y}
          stroke="var(--peach)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#cm-arrow-peach)"
          aria-label={`z2 = ${fmtComplex(z2.re, z2.im)}`}
        />
        <text x={z2x + 6} y={z2y - 4} className="argand-vec-label" style={{ fill: 'var(--peach)' }} aria-hidden="true">z&#x2082;</text>

        {/* z1 vector (sky) */}
        <line
          x1={cx} y1={cy} x2={z1x} y2={z1y}
          stroke="var(--sky)"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#cm-arrow-sky)"
          aria-label={`z1 = ${fmtComplex(z1.re, z1.im)}`}
        />
        <text x={z1x + 6} y={z1y - 4} className="argand-vec-label" style={{ fill: 'var(--sky)' }} aria-hidden="true">z&#x2081;</text>

        {/* Draggable handles */}
        <circle
          cx={z1x} cy={z1y} r={6}
          className="plane-handle handle-i"
          aria-label={`z1 handle at ${fmtComplex(z1.re, z1.im)}. Drag to reposition.`}
          role="slider"
          tabIndex={0}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'z1'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 0.5;
            if (e.key === 'ArrowRight') onChangeZ1({ ...z1, re: z1.re + step });
            if (e.key === 'ArrowLeft')  onChangeZ1({ ...z1, re: z1.re - step });
            if (e.key === 'ArrowUp')    onChangeZ1({ ...z1, im: z1.im + step });
            if (e.key === 'ArrowDown')  onChangeZ1({ ...z1, im: z1.im - step });
          }}
        />
        <circle
          cx={z2x} cy={z2y} r={6}
          className="plane-handle handle-j"
          aria-label={`z2 handle at ${fmtComplex(z2.re, z2.im)}. Drag to reposition.`}
          role="slider"
          tabIndex={0}
          onMouseDown={(e) => { e.preventDefault(); dragging.current = 'z2'; }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.25 : 0.5;
            if (e.key === 'ArrowRight') onChangeZ2({ ...z2, re: z2.re + step });
            if (e.key === 'ArrowLeft')  onChangeZ2({ ...z2, re: z2.re - step });
            if (e.key === 'ArrowUp')    onChangeZ2({ ...z2, im: z2.im + step });
            if (e.key === 'ArrowDown')  onChangeZ2({ ...z2, im: z2.im - step });
          }}
        />
      </svg>
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function ComplexMultiplyView({
  ctx,
}: {
  ctx: RenderContext<ComplexState, ComplexResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="cm-layout">
      {/* ── Input zone ─────────────────────────────── */}
      <div className="cm-input-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · drag on the Argand plane
        </div>

        <ArgandPlane
          z1={state.z1}
          z2={state.z2}
          product={result.product}
          unitCircleMode={state.unitCircleMode}
          onChangeZ1={(v) => setState((prev) => ({ ...prev, z1: v }))}
          onChangeZ2={(v) => setState((prev) => ({ ...prev, z2: v }))}
        />

        <label className="cm-toggle">
          <input
            type="checkbox"
            checked={state.unitCircleMode}
            onChange={(e) =>
              setState((prev) => ({ ...prev, unitCircleMode: e.target.checked }))
            }
          />
          unit circle mode (lock |z&#x2082;| = 1 — pure rotation)
        </label>

        <div className="cm-legend" aria-label="color legend">
          <span className="cm-legend-item">
            <span className="cm-legend-swatch" style={{ background: 'var(--sky)' }} />
            z&#x2081;
          </span>
          <span className="cm-legend-item">
            <span className="cm-legend-swatch" style={{ background: 'var(--peach)' }} />
            z&#x2082;
          </span>
          <span className="cm-legend-item">
            <span className="cm-legend-swatch" style={{ background: 'var(--gold)' }} />
            z&#x2081;&middot;z&#x2082;
          </span>
        </div>
      </div>

      {/* ── Output zone ────────────────────────────── */}
      <div className="cm-output-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · product
        </div>

        <div className="cm-result-panel">
          {/* Input numeric controls */}
          <div className="cm-inputs-grid">
            <div className="cm-complex-input">
              <span className="cm-input-label" style={{ color: 'var(--sky)' }}>z&#x2081;</span>
              <label className="cm-component-label">
                <span>Re</span>
                <input
                  type="number"
                  className="cm-number-input"
                  value={state.z1.re}
                  step={0.5}
                  min={-5}
                  max={5}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (isFinite(v)) setState((prev) => ({ ...prev, z1: { ...prev.z1, re: v } }));
                  }}
                  aria-label="z1 real part"
                />
              </label>
              <label className="cm-component-label">
                <span>Im</span>
                <input
                  type="number"
                  className="cm-number-input"
                  value={state.z1.im}
                  step={0.5}
                  min={-5}
                  max={5}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (isFinite(v)) setState((prev) => ({ ...prev, z1: { ...prev.z1, im: v } }));
                  }}
                  aria-label="z1 imaginary part"
                />
              </label>
            </div>

            <div className="cm-complex-input">
              <span className="cm-input-label" style={{ color: 'var(--peach)' }}>z&#x2082;</span>
              <label className="cm-component-label">
                <span>Re</span>
                <input
                  type="number"
                  className="cm-number-input"
                  value={state.z2.re}
                  step={0.5}
                  min={-5}
                  max={5}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (isFinite(v)) setState((prev) => ({ ...prev, z2: { ...prev.z2, re: v } }));
                  }}
                  aria-label="z2 real part"
                />
              </label>
              <label className="cm-component-label">
                <span>Im</span>
                <input
                  type="number"
                  className="cm-number-input"
                  value={state.z2.im}
                  step={0.5}
                  min={-5}
                  max={5}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (isFinite(v)) setState((prev) => ({ ...prev, z2: { ...prev.z2, im: v } }));
                  }}
                  aria-label="z2 imaginary part"
                />
              </label>
            </div>
          </div>

          {/* Result */}
          <div className="cm-product-display">
            <span className="cm-product-label">z&#x2081; &middot; z&#x2082;</span>
            <span className="cm-product-val" aria-live="polite">
              {fmtComplex(result.product.re, result.product.im)}
            </span>
          </div>

          {/* Polar breakdown */}
          <div className="cm-polar-group">
            <div className="cm-polar-row">
              <span className="cm-polar-name" style={{ color: 'var(--sky)' }}>z&#x2081;</span>
              <span className="cm-polar-val">{fmtPolar(result.z1Polar.r, result.z1Polar.theta)}</span>
            </div>
            <div className="cm-polar-row">
              <span className="cm-polar-name" style={{ color: 'var(--peach)' }}>z&#x2082;</span>
              <span className="cm-polar-val">{fmtPolar(result.z2Polar.r, result.z2Polar.theta)}</span>
            </div>
            <div className="cm-polar-row cm-polar-product">
              <span className="cm-polar-name" style={{ color: 'var(--gold)' }}>product</span>
              <span className="cm-polar-val">{fmtPolar(result.productPolar.r, result.productPolar.theta)}</span>
            </div>
          </div>

          <div className="cm-formula" aria-hidden="true">
            |z&#x2081;&middot;z&#x2082;| = |z&#x2081;| &times; |z&#x2082;|
            <br />
            arg(z&#x2081;&middot;z&#x2082;) = arg(z&#x2081;) + arg(z&#x2082;)
          </div>
        </div>
      </div>

      <style>{`
        .cm-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .cm-input-zone, .cm-output-zone {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cm-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--text-secondary);
          cursor: pointer;
        }
        .cm-legend {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .cm-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-secondary);
        }
        .cm-legend-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .cm-result-panel {
          display: flex;
          flex-direction: column;
          gap: 20px;
          min-width: 260px;
        }
        .cm-inputs-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cm-complex-input {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .cm-input-label {
          font-family: var(--font-mono);
          font-size: 14px;
          font-weight: 600;
          width: 24px;
          flex-shrink: 0;
        }
        .cm-component-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .cm-number-input {
          width: 64px;
          padding: 4px 6px;
          font-family: var(--font-mono);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--text);
          text-align: right;
          outline: none;
          transition: border-color var(--duration-fast);
        }
        .cm-number-input:focus {
          border-color: var(--border-strong);
        }
        .cm-product-display {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .cm-product-label {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-tertiary);
        }
        .cm-product-val {
          font-family: var(--font-mono);
          font-size: 26px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
          color: var(--gold);
        }
        .cm-polar-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 12px;
          background: var(--surface-2);
          border-radius: var(--radius-sm);
        }
        .cm-polar-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
        }
        .cm-polar-product {
          border-top: 1px solid var(--border);
          padding-top: 8px;
          margin-top: 4px;
        }
        .cm-polar-name {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 600;
          width: 52px;
        }
        .cm-polar-val {
          font-family: var(--font-mono);
          font-size: 13px;
          font-variant-numeric: tabular-nums;
          color: var(--text);
        }
        .cm-formula {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-tertiary);
          border-top: 1px solid var(--border);
          padding-top: 12px;
          line-height: 1.8;
        }
        .argand-axis-label {
          font-family: var(--font-mono);
          font-size: 11px;
          fill: var(--text-tertiary);
        }
        .argand-vec-label {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
