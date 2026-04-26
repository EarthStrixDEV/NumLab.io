'use client';

import React from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type NewtonState = {
  mass: number;
  forceApplied: number;
  mu: number;
  showFriction: boolean;
};

type NewtonResult = {
  normalForce: number;
  frictionForce: number;
  netForce: number;
  acceleration: number;
  weight: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtN(n: number): string {
  if (!isFinite(n)) return '--';
  return `${parseFloat(n.toPrecision(4))} N`;
}

function fmtAcc(a: number): string {
  if (!isFinite(a)) return '--';
  return `${parseFloat(a.toPrecision(4))} m/s²`;
}

// ─── Block FBD SVG ────────────────────────────────────────────────────────────

function BlockDiagram({
  forceApplied,
  frictionForce,
  netForce,
  normalForce,
  weight,
  acceleration,
}: NewtonResult & { forceApplied: number }) {
  const W = 480;
  const H = 240;
  const cx = W / 2;
  const cy = H / 2 + 10;

  // Block is 80×60
  const bW = 80;
  const bH = 60;
  const bX = cx - bW / 2;
  const bY = cy - bH / 2;

  // Scale arrows — cap at 120px
  const maxF = Math.max(forceApplied, frictionForce, Math.abs(netForce), 1);
  const scale = Math.min(100 / maxF, 1.2);

  const appliedLen = Math.min(forceApplied * scale, 120);
  const frictionLen = Math.min(frictionForce * scale, 120);
  const netLen = Math.min(Math.abs(netForce) * scale, 120);
  const accelLen = Math.min(Math.abs(acceleration) * 4, 80);

  // Arrow direction for net force
  const netDir = netForce >= 0 ? 1 : -1;

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label={`Free body diagram. Net force ${netForce.toFixed(1)} N, acceleration ${acceleration.toFixed(2)} m/s²`}
      className="newton-fbd-svg"
    >
      <defs>
        <marker id="fbd-arrow-sky" markerWidth={6} markerHeight={6} refX={5} refY={3} orient="auto">
          <path d="M 0 0 L 6 3 L 0 6 Z" fill="var(--sky)" />
        </marker>
        <marker id="fbd-arrow-peach" markerWidth={6} markerHeight={6} refX={5} refY={3} orient="auto">
          <path d="M 0 0 L 6 3 L 0 6 Z" fill="var(--peach)" />
        </marker>
        <marker id="fbd-arrow-sage" markerWidth={6} markerHeight={6} refX={5} refY={3} orient="auto">
          <path d="M 0 0 L 6 3 L 0 6 Z" fill="var(--sage)" />
        </marker>
        <marker id="fbd-arrow-gold" markerWidth={8} markerHeight={8} refX={6} refY={4} orient="auto">
          <path d="M 0 0 L 8 4 L 0 8 Z" fill="var(--gold)" />
        </marker>
      </defs>

      {/* Ground */}
      <line x1={40} y1={bY + bH + 20} x2={W - 40} y2={bY + bH + 20} className="newton-ground" />
      {/* Ground hatch */}
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1={44 + i * 34}
          y1={bY + bH + 20}
          x2={36 + i * 34}
          y2={bY + bH + 32}
          className="newton-ground-hatch"
        />
      ))}

      {/* Block */}
      <rect x={bX} y={bY} width={bW} height={bH} className="newton-block" rx={6} />
      <text x={cx} y={cy + 5} className="newton-block-label" textAnchor="middle">
        {/* mass label */}
        m = {parseFloat(String(0))} {/* placeholder — shown below */}
      </text>

      {/* Applied force arrow (right) */}
      {appliedLen > 4 && (
        <g>
          <line
            x1={bX + bW}
            y1={cy}
            x2={bX + bW + appliedLen}
            y2={cy}
            stroke="var(--sky)"
            strokeWidth={2.5}
            markerEnd="url(#fbd-arrow-sky)"
          />
          <text
            x={bX + bW + appliedLen / 2}
            y={cy - 10}
            className="newton-arrow-label sky"
            textAnchor="middle"
          >
            F = {fmtN(forceApplied)}
          </text>
        </g>
      )}

      {/* Friction arrow (left, if non-zero) */}
      {frictionLen > 4 && (
        <g>
          <line
            x1={bX}
            y1={cy}
            x2={bX - frictionLen}
            y2={cy}
            stroke="var(--peach)"
            strokeWidth={2.5}
            markerEnd="url(#fbd-arrow-peach)"
          />
          <text
            x={bX - frictionLen / 2}
            y={cy - 10}
            className="newton-arrow-label peach"
            textAnchor="middle"
          >
            f = {fmtN(frictionForce)}
          </text>
        </g>
      )}

      {/* Weight arrow (down) */}
      {weight > 0 && (
        <g>
          <line
            x1={cx}
            y1={bY + bH}
            x2={cx}
            y2={bY + bH + 16}
            stroke="var(--text-secondary)"
            strokeWidth={1.5}
            markerEnd="url(#fbd-arrow-sage)"
          />
          <text x={cx + 10} y={bY + bH + 14} className="newton-arrow-label tertiary" fontSize={10}>
            W = {fmtN(weight)}
          </text>
        </g>
      )}

      {/* Normal force arrow (up) */}
      {normalForce > 0 && (
        <g>
          <line
            x1={cx - 20}
            y1={bY}
            x2={cx - 20}
            y2={bY - 16}
            stroke="var(--text-secondary)"
            strokeWidth={1.5}
            markerEnd="url(#fbd-arrow-sage)"
          />
          <text x={cx - 32} y={bY - 20} className="newton-arrow-label tertiary" fontSize={10} textAnchor="end">
            N = {fmtN(normalForce)}
          </text>
        </g>
      )}

      {/* Net force + acceleration arrow (below block, sage) */}
      {netLen > 2 && (
        <g>
          <line
            x1={cx}
            y1={bY + bH + 40}
            x2={cx + netDir * netLen}
            y2={bY + bH + 40}
            stroke="var(--sage)"
            strokeWidth={3}
            markerEnd="url(#fbd-arrow-sage)"
          />
          <text
            x={cx + netDir * netLen / 2}
            y={bY + bH + 56}
            className="newton-arrow-label sage"
            textAnchor="middle"
          >
            F_net = {fmtN(netForce)}
          </text>
        </g>
      )}

      {/* Acceleration arrow (gold, above block) */}
      {accelLen > 2 && (
        <g>
          <line
            x1={cx}
            y1={bY - 30}
            x2={cx + netDir * accelLen}
            y2={bY - 30}
            stroke="var(--gold)"
            strokeWidth={3}
            markerEnd="url(#fbd-arrow-gold)"
          />
          <text
            x={cx + netDir * accelLen / 2}
            y={bY - 42}
            className="newton-arrow-label gold"
            textAnchor="middle"
          >
            a = {fmtAcc(acceleration)}
          </text>
        </g>
      )}

      {/* Zero net force indicator */}
      {Math.abs(netForce) < 0.01 && forceApplied > 0 && (
        <text x={cx} y={bY + bH + 56} className="newton-zero-label" textAnchor="middle">
          equilibrium
        </text>
      )}
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function NewtonSecondView({
  ctx,
}: {
  ctx: RenderContext<NewtonState, NewtonResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="newton-layout">
      {/* ── Input zone ─── */}
      <div className="newton-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · parameters
        </div>

        {/* Mass */}
        <div className="newton-slider-group">
          <label className="newton-slider-label" htmlFor="newton-mass">
            mass (m)
            <span className="newton-slider-value">{state.mass} kg</span>
          </label>
          <input
            id="newton-mass"
            type="range"
            min={0.5}
            max={50}
            step={0.5}
            value={state.mass}
            className="newton-slider"
            onChange={(e) => setState((prev) => ({ ...prev, mass: Number(e.target.value) }))}
          />
        </div>

        {/* Applied force */}
        <div className="newton-slider-group">
          <label className="newton-slider-label" htmlFor="newton-force">
            applied force (F)
            <span className="newton-slider-value">{state.forceApplied} N</span>
          </label>
          <input
            id="newton-force"
            type="range"
            min={0}
            max={200}
            step={1}
            value={state.forceApplied}
            className="newton-slider"
            onChange={(e) => setState((prev) => ({ ...prev, forceApplied: Number(e.target.value) }))}
          />
        </div>

        {/* Friction toggle */}
        <div className="newton-friction-group">
          <div className="newton-slider-label">
            friction
            <button
              type="button"
              role="switch"
              aria-checked={state.showFriction}
              className={`newton-toggle${state.showFriction ? ' newton-toggle-on' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, showFriction: !prev.showFriction }))}
            >
              {state.showFriction ? 'on' : 'off'}
            </button>
          </div>
          {state.showFriction && (
            <div className="newton-slider-group mt-8">
              <label className="newton-slider-label" htmlFor="newton-mu">
                coefficient &#956;
                <span className="newton-slider-value">{state.mu.toFixed(2)}</span>
              </label>
              <input
                id="newton-mu"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={state.mu}
                className="newton-slider"
                onChange={(e) => setState((prev) => ({ ...prev, mu: Number(e.target.value) }))}
              />
            </div>
          )}
        </div>

        {/* Equation display */}
        <div className="newton-equation-panel">
          <div className="newton-eq-line">
            <span className="newton-eq-label">F = ma</span>
          </div>
          <div className="newton-eq-line">
            <span className="newton-eq-sub">{state.forceApplied} N</span>
            <span className="newton-eq-op">-</span>
            <span className="newton-eq-sub">{result.frictionForce.toFixed(1)} N</span>
            <span className="newton-eq-op">=</span>
            <span className="newton-eq-sub">{state.mass} kg</span>
            <span className="newton-eq-op">&times;</span>
            <span className="newton-eq-result">{result.acceleration.toFixed(2)} m/s²</span>
          </div>
        </div>
      </div>

      {/* ── FBD visualization ─── */}
      <div className="newton-viz-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · free body diagram
        </div>
        <div className="newton-fbd-wrap">
          <BlockDiagram
            {...result}
            forceApplied={state.forceApplied}
          />
        </div>
      </div>

      {/* ── Stats ─── */}
      <div className="newton-stats-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · values
        </div>
        <div className="newton-stat-grid">
          <div className="newton-stat">
            <span className="newton-stat-label">net force</span>
            <span className="newton-stat-val sage-val">{fmtN(result.netForce)}</span>
          </div>
          <div className="newton-stat">
            <span className="newton-stat-label">acceleration</span>
            <span className="newton-stat-val gold-val">{fmtAcc(result.acceleration)}</span>
          </div>
          <div className="newton-stat">
            <span className="newton-stat-label">applied force</span>
            <span className="newton-stat-val sky-val">{fmtN(state.forceApplied)}</span>
          </div>
          <div className="newton-stat">
            <span className="newton-stat-label">friction force</span>
            <span className="newton-stat-val peach-val">{fmtN(result.frictionForce)}</span>
          </div>
          <div className="newton-stat">
            <span className="newton-stat-label">weight</span>
            <span className="newton-stat-val">{fmtN(result.weight)}</span>
          </div>
          <div className="newton-stat">
            <span className="newton-stat-label">normal force</span>
            <span className="newton-stat-val">{fmtN(result.normalForce)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
