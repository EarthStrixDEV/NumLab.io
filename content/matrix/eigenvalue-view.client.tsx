'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type Mat2 = [[number, number], [number, number]];

type EigenState = {
  matrix: Mat2;
  preset: string;
};

type ComplexNum = { re: number; im: number };

type EigenResult = {
  lambda1: ComplexNum;
  lambda2: ComplexNum;
  v1: [number, number] | null;
  v2: [number, number] | null;
  isComplex: boolean;
  trace: number;
  det: number;
  charPoly: string;
};

// ─── Presets ──────────────────────────────────────────────────────────────────

const PRESETS: { label: string; key: string; matrix: Mat2 }[] = [
  { label: 'Symmetric', key: 'symmetric', matrix: [[2, 1], [1, 2]] },
  { label: 'Rotation', key: 'rotation', matrix: [[0, -1], [1, 0]] },
  { label: 'Shear', key: 'shear', matrix: [[1, 2], [0, 1]] },
  { label: 'Diagonal', key: 'diagonal', matrix: [[3, 0], [0, -1]] },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmt(n: number, d = 3): string {
  if (!isFinite(n)) return '?';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs < 0.001) return n.toPrecision(2);
  return n.toFixed(d).replace(/\.?0+$/, '');
}

function fmtComplex(c: ComplexNum): string {
  if (Math.abs(c.im) < 0.0001) return fmt(c.re, 3);
  const sign = c.im < 0 ? ' - ' : ' + ';
  return `${fmt(c.re, 2)}${sign}${fmt(Math.abs(c.im), 2)}i`;
}

// ─── Eigenvector canvas ───────────────────────────────────────────────────────

const CANVAS_SIZE = 300;
const GRID_SIZE = 40;
const MAX_UNITS = 3;

interface EigenCanvasProps {
  matrix: Mat2;
  v1: [number, number] | null;
  v2: [number, number] | null;
  lambda1: ComplexNum;
  lambda2: ComplexNum;
  isComplex: boolean;
  showTransformed: boolean;
}

function EigenCanvas({ matrix, v1, v2, lambda1, lambda2, isComplex, showTransformed }: EigenCanvasProps) {
  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;

  function toPixel(vx: number, vy: number): [number, number] {
    return [cx + vx * GRID_SIZE, cy - vy * GRID_SIZE];
  }

  // Apply matrix transformation
  function applyMatrix(vx: number, vy: number): [number, number] {
    return [
      matrix[0][0] * vx + matrix[0][1] * vy,
      matrix[1][0] * vx + matrix[1][1] * vy,
    ];
  }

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

  // Sample vectors for "other vectors do rotate" demonstration
  const sampleAngles = showTransformed
    ? [30, 60, 120, 150, 200, 250, 300, 330].map((d) => (d * Math.PI) / 180)
    : [];

  const EIG_SCALE = MAX_UNITS * 0.85;

  return (
    <div className="eigen-canvas-root" style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}>
      <svg
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
        role="img"
        aria-label="Eigenvector visualization on 2D plane"
      >
        <defs>
          <marker id="ev-arrow-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
          </marker>
          <marker id="ev-arrow-peach" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
          <marker id="ev-arrow-sage" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sage)" />
          </marker>
          <marker id="ev-arrow-surface" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--text-tertiary)" />
          </marker>
        </defs>

        <g aria-hidden="true">{gridLines}</g>

        <line className="plane-axis" x1={0} y1={cy} x2={CANVAS_SIZE} y2={cy} aria-hidden="true" />
        <line className="plane-axis" x1={cx} y1={0} x2={cx} y2={CANVAS_SIZE} aria-hidden="true" />
        <circle className="plane-origin" cx={cx} cy={cy} r={3} aria-hidden="true" />

        {/* Sample vectors (show how other vectors rotate under transform) */}
        {showTransformed && sampleAngles.map((angle, i) => {
          const vx = Math.cos(angle) * 1.5;
          const vy = Math.sin(angle) * 1.5;
          const [tvx, tvy] = applyMatrix(vx, vy);
          const scale = Math.min(MAX_UNITS / Math.sqrt(tvx * tvx + tvy * tvy), 1);
          const [x1, y1] = toPixel(vx, vy);
          const [x2, y2] = toPixel(tvx * scale * 0.9, tvy * scale * 0.9);
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="var(--text-tertiary)"
              strokeWidth={1}
              strokeDasharray="4 3"
              opacity={0.4}
              markerEnd="url(#ev-arrow-surface)"
              aria-hidden="true"
            />
          );
        })}

        {/* Eigenvectors (real case) */}
        {!isComplex && v1 && (() => {
          const [x1, y1] = toPixel(v1[0] * EIG_SCALE, v1[1] * EIG_SCALE);
          const [x1n, y1n] = toPixel(-v1[0] * EIG_SCALE, -v1[1] * EIG_SCALE);
          return (
            <g aria-label={`Eigenvector 1, eigenvalue ${fmt(lambda1.re, 2)}`}>
              <line
                x1={cx} y1={cy} x2={x1} y2={y1}
                stroke="var(--sky)"
                strokeWidth={2.5}
                strokeLinecap="round"
                markerEnd="url(#ev-arrow-sky)"
              />
              <line
                x1={cx} y1={cy} x2={x1n} y2={y1n}
                stroke="var(--sky)"
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={0.35}
              />
              <text
                x={x1 + 6} y={y1 - 4}
                className="eigen-vec-label eigen-label-sky"
                aria-hidden="true"
              >
                v&#x2081;
              </text>
            </g>
          );
        })()}

        {!isComplex && v2 && Math.abs(v2[0] - (v1?.[0] ?? 0)) + Math.abs(v2[1] - (v1?.[1] ?? 0)) > 0.05 && (() => {
          const [x2, y2] = toPixel(v2[0] * EIG_SCALE, v2[1] * EIG_SCALE);
          const [x2n, y2n] = toPixel(-v2[0] * EIG_SCALE, -v2[1] * EIG_SCALE);
          return (
            <g aria-label={`Eigenvector 2, eigenvalue ${fmt(lambda2.re, 2)}`}>
              <line
                x1={cx} y1={cy} x2={x2} y2={y2}
                stroke="var(--peach)"
                strokeWidth={2.5}
                strokeLinecap="round"
                markerEnd="url(#ev-arrow-peach)"
              />
              <line
                x1={cx} y1={cy} x2={x2n} y2={y2n}
                stroke="var(--peach)"
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={0.35}
              />
              <text
                x={x2 + 6} y={y2 - 4}
                className="eigen-vec-label eigen-label-peach"
                aria-hidden="true"
              >
                v&#x2082;
              </text>
            </g>
          );
        })()}

        {/* Complex case — show spiral indicator */}
        {isComplex && (
          <g aria-label="Complex eigenvalues — vectors spiral under this matrix">
            <circle
              cx={cx} cy={cy} r={GRID_SIZE * 1.5}
              fill="none"
              stroke="var(--lilac)"
              strokeWidth={1.5}
              strokeDasharray="8 4"
              opacity={0.6}
            />
            <text
              x={cx}
              y={cy + GRID_SIZE * 1.5 + 16}
              className="eigen-complex-note"
              textAnchor="middle"
              aria-hidden="true"
            >
              no real eigenvectors
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

// ─── Matrix cell editor ───────────────────────────────────────────────────────

function MatrixEditor({
  matrix,
  onChange,
}: {
  matrix: Mat2;
  onChange: (m: Mat2) => void;
}) {
  function setCell(r: 0 | 1, c: 0 | 1, v: number) {
    const next: Mat2 = [
      [matrix[0][0], matrix[0][1]],
      [matrix[1][0], matrix[1][1]],
    ];
    next[r][c] = isFinite(v) ? Math.max(-9, Math.min(9, v)) : 0;
    onChange(next);
  }

  return (
    <div className="eigen-matrix-editor" aria-label="2x2 matrix editor">
      {([0, 1] as const).map((r) => (
        <div key={r} className="eigen-matrix-row">
          {([0, 1] as const).map((c) => (
            <input
              key={c}
              type="number"
              className="matrix-cell-input"
              value={matrix[r][c]}
              step={1}
              min={-9}
              max={9}
              onChange={(e) => setCell(r, c, parseFloat(e.target.value))}
              onFocus={(e) => e.target.select()}
              aria-label={`Matrix row ${r + 1} column ${c + 1}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function EigenvalueView({
  ctx,
}: {
  ctx: RenderContext<EigenState, EigenResult>;
}) {
  const { state, result, setState } = ctx;
  const [showTransformed, setShowTransformed] = useState(false);

  return (
    <div className="eigen-layout">
      {/* ── Input zone ─────────────────────────────── */}
      <div className="eigen-input-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · 2&times;2 matrix
        </div>

        <MatrixEditor
          matrix={state.matrix}
          onChange={(m) => setState((prev) => ({ ...prev, matrix: m, preset: 'custom' }))}
        />

        <div className="eigen-presets" role="group" aria-label="matrix presets">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`eigen-preset-btn${state.preset === p.key ? ' active' : ''}`}
              onClick={() =>
                setState({ matrix: p.matrix, preset: p.key })
              }
              aria-pressed={state.preset === p.key}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label className="eigen-toggle">
          <input
            type="checkbox"
            checked={showTransformed}
            onChange={(e) => setShowTransformed(e.target.checked)}
          />
          show how other vectors transform
        </label>

        <EigenCanvas
          matrix={state.matrix}
          v1={result.v1}
          v2={result.v2}
          lambda1={result.lambda1}
          lambda2={result.lambda2}
          isComplex={result.isComplex}
          showTransformed={showTransformed}
        />
      </div>

      {/* ── Output zone ────────────────────────────── */}
      <div className="eigen-output-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · eigenvalues
        </div>

        <div className="eigen-result-panel">
          {/* Characteristic polynomial */}
          <div className="eigen-char-poly" aria-label="characteristic polynomial">
            <span className="eigen-poly-label">det(A − &lambda;I) = 0</span>
            <span className="eigen-poly-val">{result.charPoly}</span>
          </div>

          {/* Eigenvalues */}
          <div className="eigen-lambda-group">
            <div className="eigen-lambda-row">
              <span className="eigen-lambda-name" style={{ color: 'var(--sky)' }}>&lambda;&#x2081;</span>
              <span className="eigen-lambda-val" aria-live="polite">
                {fmtComplex(result.lambda1)}
              </span>
            </div>
            <div className="eigen-lambda-row">
              <span className="eigen-lambda-name" style={{ color: 'var(--peach)' }}>&lambda;&#x2082;</span>
              <span className="eigen-lambda-val" aria-live="polite">
                {fmtComplex(result.lambda2)}
              </span>
            </div>
          </div>

          {/* Eigenvectors */}
          {!result.isComplex && (
            <div className="eigen-vec-group">
              {result.v1 && (
                <div className="stat-row">
                  <span className="stat-label" style={{ color: 'var(--sky)' }}>v&#x2081;</span>
                  <span className="stat-val">
                    ({fmt(result.v1[0], 3)}, {fmt(result.v1[1], 3)})
                  </span>
                </div>
              )}
              {result.v2 && (
                <div className="stat-row">
                  <span className="stat-label" style={{ color: 'var(--peach)' }}>v&#x2082;</span>
                  <span className="stat-val">
                    ({fmt(result.v2[0], 3)}, {fmt(result.v2[1], 3)})
                  </span>
                </div>
              )}
            </div>
          )}

          {result.isComplex && (
            <p className="eigen-complex-msg">
              Complex eigenvalues — this matrix rotates all vectors.
              No real eigenvectors exist.
            </p>
          )}

          <div className="eigen-meta-group">
            <div className="stat-row">
              <span className="stat-label">trace(A)</span>
              <span className="stat-val">{fmt(result.trace)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">det(A)</span>
              <span className="stat-val">{fmt(result.det)}</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .eigen-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .eigen-input-zone, .eigen-output-zone {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .eigen-matrix-editor {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 12px;
          background: var(--surface-2);
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
          width: fit-content;
        }
        .eigen-matrix-row {
          display: flex;
          gap: 6px;
        }
        .matrix-cell-input {
          width: 56px;
          height: 40px;
          padding: 0 8px;
          font-family: var(--font-mono);
          font-size: 16px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          text-align: center;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--text);
          outline: none;
          transition: border-color var(--duration-fast);
        }
        .matrix-cell-input:focus {
          border-color: var(--sky);
        }
        .eigen-presets {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .eigen-preset-btn {
          padding: 4px 10px;
          font-family: var(--font-mono);
          font-size: 11px;
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-pill);
          color: var(--text-secondary);
          cursor: pointer;
          transition: background var(--duration-fast), border-color var(--duration-fast), color var(--duration-fast);
        }
        .eigen-preset-btn:hover {
          border-color: var(--border-strong);
          color: var(--text);
        }
        .eigen-preset-btn.active {
          background: var(--sky-bg);
          border-color: var(--sky);
          color: var(--text);
        }
        .eigen-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--text-secondary);
          cursor: pointer;
        }
        .eigen-canvas-root {
          position: relative;
        }
        .eigen-result-panel {
          display: flex;
          flex-direction: column;
          gap: 20px;
          min-width: 260px;
        }
        .eigen-char-poly {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 12px;
          background: var(--surface-2);
          border-radius: var(--radius-sm);
        }
        .eigen-poly-label {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .eigen-poly-val {
          font-family: var(--font-mono);
          font-size: 14px;
          color: var(--text);
          font-variant-numeric: tabular-nums;
        }
        .eigen-lambda-group {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .eigen-lambda-row {
          display: flex;
          align-items: baseline;
          gap: 12px;
        }
        .eigen-lambda-name {
          font-family: var(--font-mono);
          font-size: 14px;
          font-weight: 600;
          width: 24px;
        }
        .eigen-lambda-val {
          font-family: var(--font-mono);
          font-size: 28px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
          color: var(--text);
        }
        .eigen-vec-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .eigen-complex-msg {
          font-size: 12px;
          color: var(--lilac);
          padding: 10px 12px;
          background: var(--lilac-bg);
          border-radius: var(--radius-sm);
        }
        .eigen-meta-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          border-top: 1px solid var(--border);
          padding-top: 16px;
        }
        .eigen-vec-label {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 600;
        }
        .eigen-label-sky   { fill: var(--sky); }
        .eigen-label-peach { fill: var(--peach); }
        .eigen-complex-note {
          font-family: var(--font-mono);
          font-size: 11px;
          fill: var(--text-tertiary);
        }
      `}</style>
    </div>
  );
}
