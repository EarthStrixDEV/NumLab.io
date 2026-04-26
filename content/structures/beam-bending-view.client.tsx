'use client';

import React, { useMemo } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type SupportType = 'simply-supported' | 'cantilever' | 'fixed-fixed';

type BeamState = {
  load: number;
  loadPos: number;
  length: number;
  EI: number;
  supportType: SupportType;
};

type BeamResult = {
  maxDeflection: number;
  maxMoment: number;
  reactionA: number;
  reactionB: number;
  deflectionPoints: { x: number; delta: number }[];
  momentPoints: { x: number; M: number }[];
  shearPoints: { x: number; V: number }[];
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtN(n: number): string {
  if (Math.abs(n) >= 1000) return `${(n / 1000).toPrecision(3)} kN`;
  return `${parseFloat(n.toPrecision(4))} N`;
}

function fmtM(n: number): string {
  if (Math.abs(n) >= 1000) return `${(n / 1000).toPrecision(3)} kN·m`;
  return `${parseFloat(n.toPrecision(4))} N·m`;
}

function fmtDelta(d: number): string {
  if (Math.abs(d) < 0.001) return `${(d * 1000).toPrecision(3)} mm`;
  return `${parseFloat(d.toPrecision(4))} m`;
}

// ─── BeamCanvas SVG ──────────────────────────────────────────────────────────

function BeamCanvas({
  result,
  loadPos,
  load,
  length,
  supportType,
}: {
  result: BeamResult;
  loadPos: number;
  load: number;
  length: number;
  supportType: SupportType;
}) {
  const W = 560;
  const PAD = 48;
  const beamY = 100;
  const beamH = 18;
  const diagH = 80; // height for moment/shear diagrams

  const beamW = W - PAD * 2;
  const loadX = PAD + loadPos * beamW;

  // Deflection scale: exaggerated
  const maxDelta = result.maxDeflection;
  const deflScale = maxDelta > 0 ? Math.min(50 / maxDelta, 3000) : 100;

  // Build deflection path
  const deflPath = result.deflectionPoints
    .map((p, i) => {
      const svgX = PAD + (p.x / length) * beamW;
      const svgY = beamY + beamH / 2 + p.delta * deflScale;
      return `${i === 0 ? 'M' : 'L'}${svgX},${svgY}`;
    })
    .join(' ');

  // Build moment diagram path (below beam)
  const momentBase = beamY + beamH + 24 + diagH / 2;
  const maxM = Math.max(...result.momentPoints.map((p) => Math.abs(p.M)), 1);
  const mScale = (diagH / 2) / maxM;
  const momentPath = result.momentPoints
    .map((p, i) => {
      const svgX = PAD + (p.x / length) * beamW;
      const svgY = momentBase - p.M * mScale;
      return `${i === 0 ? 'M' : 'L'}${svgX},${svgY}`;
    })
    .join(' ');
  const momentFill = result.momentPoints
    .map((p) => {
      const svgX = PAD + (p.x / length) * beamW;
      const svgY = momentBase - p.M * mScale;
      return `${svgX},${svgY}`;
    })
    .join(' ');

  // Build shear diagram
  const shearBase = momentBase + diagH + 32;
  const maxV = Math.max(...result.shearPoints.map((p) => Math.abs(p.V)), 1);
  const vScale = (diagH / 2) / maxV;
  const shearPath = result.shearPoints
    .map((p, i) => {
      const svgX = PAD + (p.x / length) * beamW;
      const svgY = shearBase - p.V * vScale;
      return `${i === 0 ? 'M' : 'L'}${svgX},${svgY}`;
    })
    .join(' ');

  const totalH = shearBase + diagH / 2 + 20;

  return (
    <svg
      width={W}
      height={totalH}
      role="img"
      aria-label={`Beam bending diagram. Max deflection ${fmtDelta(result.maxDeflection)}, max moment ${fmtM(result.maxMoment)}`}
      className="beam-canvas-svg"
      style={{ overflow: 'visible' }}
    >
      {/* Beam (horizontal rectangle) */}
      <rect x={PAD} y={beamY} width={beamW} height={beamH} className="beam-rect" rx={3} />

      {/* Deflected shape (exaggerated) */}
      <path d={deflPath} fill="none" stroke="var(--sky)" strokeWidth={2} strokeDasharray="6 3" />

      {/* Load arrow */}
      <defs>
        <marker id="beam-arrow" markerWidth={6} markerHeight={6} refX={3} refY={6} orient="auto">
          <path d="M 0 0 L 3 6 L 6 0 Z" fill="var(--peach)" />
        </marker>
        <marker id="beam-arrow-up" markerWidth={6} markerHeight={6} refX={3} refY={0} orient="auto">
          <path d="M 0 6 L 3 0 L 6 6 Z" fill="var(--sage)" />
        </marker>
      </defs>
      <line
        x1={loadX}
        y1={beamY - 40}
        x2={loadX}
        y2={beamY}
        stroke="var(--peach)"
        strokeWidth={2.5}
        markerEnd="url(#beam-arrow)"
      />
      <text x={loadX} y={beamY - 44} className="beam-label peach" textAnchor="middle">
        {fmtN(load)}
      </text>

      {/* Supports */}
      {(supportType === 'simply-supported' || supportType === 'fixed-fixed') && (
        <>
          {/* Left triangle support */}
          <polygon
            points={`${PAD},${beamY + beamH} ${PAD - 10},${beamY + beamH + 18} ${PAD + 10},${beamY + beamH + 18}`}
            className="beam-support"
          />
          {/* Right triangle support */}
          <polygon
            points={`${PAD + beamW},${beamY + beamH} ${PAD + beamW - 10},${beamY + beamH + 18} ${PAD + beamW + 10},${beamY + beamH + 18}`}
            className="beam-support"
          />
          <line x1={PAD - 14} y1={beamY + beamH + 20} x2={PAD + 14} y2={beamY + beamH + 20} className="beam-ground" />
          <line x1={PAD + beamW - 14} y1={beamY + beamH + 20} x2={PAD + beamW + 14} y2={beamY + beamH + 20} className="beam-ground" />
        </>
      )}
      {supportType === 'cantilever' && (
        <>
          {/* Left wall */}
          <rect x={PAD - 16} y={beamY - 8} width={16} height={beamH + 16} className="beam-wall" />
          {Array.from({ length: 5 }, (_, i) => (
            <line
              key={i}
              x1={PAD - 16}
              y1={beamY - 8 + i * 8}
              x2={PAD - 26}
              y2={beamY - 4 + i * 8}
              className="beam-hatch"
            />
          ))}
        </>
      )}

      {/* Reaction arrows (up) */}
      {(supportType === 'simply-supported' || supportType === 'fixed-fixed') && (
        <>
          <line
            x1={PAD}
            y1={beamY + beamH + 18}
            x2={PAD}
            y2={beamY + beamH + 36}
            stroke="var(--sage)"
            strokeWidth={2}
            markerEnd="url(#beam-arrow-up)"
          />
          <text x={PAD - 6} y={beamY + beamH + 50} className="beam-label sage" textAnchor="middle" fontSize={9}>
            {fmtN(result.reactionA)}
          </text>
          <line
            x1={PAD + beamW}
            y1={beamY + beamH + 18}
            x2={PAD + beamW}
            y2={beamY + beamH + 36}
            stroke="var(--sage)"
            strokeWidth={2}
            markerEnd="url(#beam-arrow-up)"
          />
          <text x={PAD + beamW + 6} y={beamY + beamH + 50} className="beam-label sage" textAnchor="middle" fontSize={9}>
            {fmtN(result.reactionB)}
          </text>
        </>
      )}

      {/* Moment diagram */}
      <text x={PAD} y={momentBase - diagH / 2 - 6} className="beam-diagram-label">bending moment (N·m)</text>
      <line x1={PAD} x2={PAD + beamW} y1={momentBase} y2={momentBase} className="beam-baseline" />
      <polygon
        points={`${PAD},${momentBase} ${momentFill} ${PAD + beamW},${momentBase}`}
        fill="var(--peach)"
        opacity={0.25}
      />
      <path d={momentPath} fill="none" stroke="var(--peach)" strokeWidth={2} strokeLinejoin="round" />

      {/* Shear diagram */}
      <text x={PAD} y={shearBase - diagH / 2 - 6} className="beam-diagram-label">shear force (N)</text>
      <line x1={PAD} x2={PAD + beamW} y1={shearBase} y2={shearBase} className="beam-baseline" />
      <path d={shearPath} fill="none" stroke="var(--sky)" strokeWidth={2} strokeLinejoin="round" />

      {/* Load position label */}
      <text x={loadX} y={beamY + beamH + 6} className="beam-load-pos-label" textAnchor="middle">
        a = {(loadPos * length).toFixed(2)} m
      </text>
    </svg>
  );
}

// ─── EI presets ───────────────────────────────────────────────────────────────

const EI_PRESETS = [
  { label: 'Timber 100×200', EI: 800 },
  { label: 'Steel W8×31', EI: 42000 },
  { label: 'RC Slab 200mm', EI: 120000 },
];

// ─── View component ───────────────────────────────────────────────────────────

export default function BeamBendingView({
  ctx,
}: {
  ctx: RenderContext<BeamState, BeamResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="beam-layout">
      {/* ── Input zone ─── */}
      <div className="beam-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · beam parameters
        </div>

        {/* Support type */}
        <div className="beam-chip-row" role="radiogroup" aria-label="support type">
          {(['simply-supported', 'cantilever', 'fixed-fixed'] as SupportType[]).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={state.supportType === s}
              className={`beam-chip${state.supportType === s ? ' beam-chip-active' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, supportType: s }))}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Applied load */}
        <div className="beam-slider-group">
          <label className="beam-slider-label" htmlFor="beam-load">
            point load (P)
            <span className="beam-slider-value">{fmtN(state.load)}</span>
          </label>
          <input
            id="beam-load"
            type="range" min={0} max={100000} step={100} value={state.load}
            className="beam-slider"
            onChange={(e) => setState((prev) => ({ ...prev, load: Number(e.target.value) }))}
          />
        </div>

        {/* Load position */}
        <div className="beam-slider-group">
          <label className="beam-slider-label" htmlFor="beam-pos">
            load position
            <span className="beam-slider-value">{(state.loadPos * 100).toFixed(0)}% L</span>
          </label>
          <input
            id="beam-pos"
            type="range" min={0.01} max={0.99} step={0.01} value={state.loadPos}
            className="beam-slider"
            onChange={(e) => setState((prev) => ({ ...prev, loadPos: Number(e.target.value) }))}
          />
        </div>

        {/* Span */}
        <div className="beam-slider-group">
          <label className="beam-slider-label" htmlFor="beam-length">
            span (L)
            <span className="beam-slider-value">{state.length} m</span>
          </label>
          <input
            id="beam-length"
            type="range" min={0.5} max={20} step={0.5} value={state.length}
            className="beam-slider"
            onChange={(e) => setState((prev) => ({ ...prev, length: Number(e.target.value) }))}
          />
        </div>

        {/* EI slider */}
        <div className="beam-slider-group">
          <label className="beam-slider-label" htmlFor="beam-ei">
            EI (flexural rigidity)
            <span className="beam-slider-value">{state.EI.toLocaleString()} N·m²</span>
          </label>
          <input
            id="beam-ei"
            type="range" min={100} max={1000000} step={100} value={state.EI}
            className="beam-slider"
            onChange={(e) => setState((prev) => ({ ...prev, EI: Number(e.target.value) }))}
          />
        </div>

        {/* EI presets */}
        <div className="beam-preset-row">
          {EI_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="beam-preset-btn"
              onClick={() => setState((prev) => ({ ...prev, EI: p.EI }))}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Results panel */}
        <div className="beam-result-panel">
          <div className="beam-result-row">
            <span className="beam-result-label">max deflection</span>
            <span className="beam-result-val sage-val">{fmtDelta(result.maxDeflection)}</span>
          </div>
          <div className="beam-result-row">
            <span className="beam-result-label">max moment</span>
            <span className="beam-result-val peach-val">{fmtM(result.maxMoment)}</span>
          </div>
          <div className="beam-result-row">
            <span className="beam-result-label">reaction A</span>
            <span className="beam-result-val">{fmtN(result.reactionA)}</span>
          </div>
          <div className="beam-result-row">
            <span className="beam-result-label">reaction B</span>
            <span className="beam-result-val">{fmtN(result.reactionB)}</span>
          </div>
        </div>
      </div>

      {/* ── Beam visualization ─── */}
      <div className="beam-viz-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · beam diagrams
        </div>
        <div className="beam-canvas-wrap">
          <BeamCanvas
            result={result}
            loadPos={state.loadPos}
            load={state.load}
            length={state.length}
            supportType={state.supportType}
          />
        </div>
        <div className="beam-legend-row">
          <span className="beam-legend-item sky">— — deflected shape (exaggerated)</span>
          <span className="beam-legend-item peach">bending moment</span>
          <span className="beam-legend-item sky-text">shear force</span>
        </div>
      </div>
    </div>
  );
}
