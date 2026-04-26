'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type RcMode = 'charge' | 'discharge';

type RcState = {
  R: number;
  C: number;
  Vs: number;
  mode: RcMode;
};

type RcResult = {
  tau: number;
  tau63: number;
  tau5: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtTau(tau: number): string {
  if (tau >= 1) return `${tau.toPrecision(3)} s`;
  if (tau >= 0.001) return `${(tau * 1000).toPrecision(3)} ms`;
  return `${(tau * 1_000_000).toPrecision(3)} μs`;
}

function fmtSliderR(R: number): string {
  if (R >= 1000) return `${(R / 1000).toPrecision(3)} kΩ`;
  return `${R} Ω`;
}

// Build chart data for Vc(t) and I(t)
function buildSeries(R: number, C_uf: number, Vs: number, mode: RcMode) {
  const C = C_uf * 1e-6;
  const tau = R * C;
  const tEnd = 5.2 * tau;
  const N = 120;

  const vcPts: { x: number; y: number }[] = [];
  const iPts: { x: number; y: number }[] = [];

  for (let i = 0; i <= N; i++) {
    const t = (i / N) * tEnd;
    const Vc = mode === 'charge'
      ? Vs * (1 - Math.exp(-t / tau))
      : Vs * Math.exp(-t / tau);
    const I = mode === 'charge'
      ? (Vs / R) * Math.exp(-t / tau)
      : -(Vs / R) * Math.exp(-t / tau);
    const tMs = t * 1000;
    vcPts.push({ x: tMs, y: Vc });
    iPts.push({ x: tMs, y: I * 1000 }); // mA
  }

  return { vcPts, iPts, tauMs: tau * 1000, tEnd5Ms: 5 * tau * 1000 };
}

// ─── Small RC circuit SVG ─────────────────────────────────────────────────────

function RcCircuitDiagram({
  Vc,
  Vs,
  R,
  switchClosed,
  mode,
}: {
  Vc: number;
  Vs: number;
  R: number;
  switchClosed: boolean;
  mode: RcMode;
}) {
  const W = 340;
  const H = 180;
  // Current intensity for animation speed
  const frac = mode === 'charge' ? 1 - Vc / Vs : Vc / Vs;
  const animDur = Math.max(0.4, 2.5 * (1 - frac * 0.7));

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label={`RC circuit diagram. V_c = ${Vc.toFixed(2)} V`}
      className="rc-circuit-svg"
    >
      <defs>
        <marker id="rc-arrow" markerWidth={6} markerHeight={6} refX={3} refY={3} orient="auto">
          <path d="M 0 0 L 6 3 L 0 6 Z" className="circuit-arrow-fill" />
        </marker>
      </defs>

      {/* Top wire */}
      <path d={`M 40 40 L 300 40`} className="circuit-wire" />
      {/* Bottom wire */}
      <path d={`M 40 140 L 300 140`} className="circuit-wire" />
      {/* Left vertical (battery) */}
      <path d={`M 40 40 L 40 80`} className="circuit-wire" />
      <path d={`M 40 100 L 40 140`} className="circuit-wire" />

      {/* Battery symbol */}
      <line x1={28} y1={80} x2={52} y2={80} className="circuit-wire" strokeWidth={3} />
      <line x1={33} y1={90} x2={47} y2={90} className="circuit-wire" strokeWidth={2} />
      <text x={20} y={78} className="circuit-symbol-label" fontSize={10}>+</text>
      <text x={20} y={96} className="circuit-symbol-label" fontSize={10}>-</text>
      <text x={14} y={92} className="rc-circuit-label">Vs</text>
      <text x={14} y={104} className="rc-circuit-value">{Vs.toFixed(1)}V</text>

      {/* Switch on top wire */}
      {switchClosed ? (
        <line x1={110} y1={40} x2={150} y2={40} className="circuit-wire" strokeWidth={2.5} />
      ) : (
        <line x1={110} y1={40} x2={145} y2={24} className="circuit-wire" strokeWidth={2.5} />
      )}
      <circle cx={110} cy={40} r={3} className="rc-switch-dot" />
      <circle cx={150} cy={40} r={3} className="rc-switch-dot" />
      <text x={125} y={20} className="rc-circuit-label" textAnchor="middle">
        {switchClosed ? 'closed' : 'open'}
      </text>

      {/* Resistor on top right */}
      <path
        d="M 195 40 L 200 32 L 208 48 L 216 32 L 224 48 L 232 32 L 240 48 L 245 40"
        className="circuit-resistor-zigzag"
        fill="none"
      />
      <text x={220} y={22} className="rc-circuit-label" textAnchor="middle">R</text>
      <text x={220} y={14} className="rc-circuit-value" textAnchor="middle">{fmtSliderR(R)}</text>

      {/* Capacitor on right vertical */}
      <path d={`M 300 40 L 300 78`} className="circuit-wire" />
      <line x1={284} y1={80} x2={316} y2={80} className="circuit-wire" strokeWidth={3} />
      <line x1={284} y1={88} x2={316} y2={88} className="circuit-wire" strokeWidth={3} />
      <path d={`M 300 90 L 300 140`} className="circuit-wire" />

      {/* Capacitor charge fill */}
      <rect
        x={284} y={80}
        width={32}
        height={8}
        fill="var(--sage-bg)"
        opacity={0.6}
      />
      <rect
        x={284} y={80}
        width={32 * (Vs > 0 ? Vc / Vs : 0)}
        height={8}
        fill="var(--sage)"
        opacity={0.7}
      />

      <text x={320} y={82} className="rc-circuit-label">C</text>
      <text x={320} y={94} className="rc-circuit-value">{Vc.toFixed(2)}V</text>

      {/* Current animation (top wire) */}
      {switchClosed && frac > 0.01 && (
        <path
          d={`M 160 40 L 190 40`}
          className="circuit-wire"
          strokeWidth={0}
          markerEnd="url(#rc-arrow)"
          aria-hidden="true"
        />
      )}
      {switchClosed && frac > 0.01 && (
        <path
          d={`M 40 40 L 300 40`}
          className="rc-current-anim"
          style={{ animationDuration: `${animDur}s` }}
          aria-hidden="true"
        />
      )}
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function RcChargeView({
  ctx,
}: {
  ctx: RenderContext<RcState, RcResult>;
}) {
  const { state, result, setState } = ctx;
  const { R, C, Vs, mode } = state;
  const { tau, tau63, tau5 } = result;

  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const pausedElapsedRef = useRef<number>(0);

  const tEndMs = 5.2 * tau * 1000;

  // Current Vc at elapsed time
  const C_farads = C * 1e-6;
  const tauS = R * C_farads;
  const tS = elapsedMs / 1000;
  const Vc = mode === 'charge'
    ? Vs * (1 - Math.exp(-tS / tauS))
    : Vs * Math.exp(-tS / tauS);
  const fracDone = Math.min(elapsedMs / tEndMs, 1);

  // Animate
  const animate = useCallback((timestamp: number) => {
    const elapsed = pausedElapsedRef.current + (timestamp - startRef.current);
    setElapsedMs(elapsed);
    if (elapsed < tEndMs) {
      rafRef.current = requestAnimationFrame(animate);
    } else {
      setElapsedMs(tEndMs);
      setRunning(false);
    }
  }, [tEndMs]);

  useEffect(() => {
    if (running) {
      startRef.current = performance.now();
      rafRef.current = requestAnimationFrame(animate);
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running, animate]);

  function handleToggle() {
    if (running) {
      pausedElapsedRef.current = elapsedMs;
      setRunning(false);
    } else {
      if (elapsedMs >= tEndMs) {
        // reset
        pausedElapsedRef.current = 0;
        setElapsedMs(0);
      }
      setRunning(true);
    }
  }

  function handleReset() {
    setRunning(false);
    pausedElapsedRef.current = 0;
    setElapsedMs(0);
  }

  // Reset animation when params change
  useEffect(() => {
    setRunning(false);
    pausedElapsedRef.current = 0;
    setElapsedMs(0);
  }, [R, C, Vs, mode]);

  const { vcPts, iPts, tauMs } = buildSeries(R, C, Vs, mode);
  const tauLineX = tauMs;

  return (
    <div className="rc-layout">
      {/* ── Input zone ─── */}
      <div className="rc-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · circuit parameters
        </div>

        {/* Mode chips */}
        <div className="rc-chip-row" role="radiogroup" aria-label="charge mode">
          {(['charge', 'discharge'] as RcMode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              className={`rc-chip${mode === m ? ' rc-chip-active' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, mode: m }))}
            >
              {m}
            </button>
          ))}
        </div>

        {/* R slider */}
        <div className="rc-slider-group">
          <label className="rc-slider-label" htmlFor="rc-r">
            resistance (R)
            <span className="rc-slider-value">{fmtSliderR(R)}</span>
          </label>
          <input
            id="rc-r"
            type="range"
            min={100}
            max={100000}
            step={100}
            value={R}
            className="rc-slider"
            onChange={(e) => setState((prev) => ({ ...prev, R: Number(e.target.value) }))}
          />
        </div>

        {/* C slider */}
        <div className="rc-slider-group">
          <label className="rc-slider-label" htmlFor="rc-c">
            capacitance (C)
            <span className="rc-slider-value">{C} μF</span>
          </label>
          <input
            id="rc-c"
            type="range"
            min={1}
            max={1000}
            step={1}
            value={C}
            className="rc-slider"
            onChange={(e) => setState((prev) => ({ ...prev, C: Number(e.target.value) }))}
          />
        </div>

        {/* Vs slider */}
        <div className="rc-slider-group">
          <label className="rc-slider-label" htmlFor="rc-vs">
            source voltage (Vs)
            <span className="rc-slider-value">{Vs} V</span>
          </label>
          <input
            id="rc-vs"
            type="range"
            min={1}
            max={24}
            step={0.5}
            value={Vs}
            className="rc-slider"
            onChange={(e) => setState((prev) => ({ ...prev, Vs: Number(e.target.value) }))}
          />
        </div>

        {/* Tau callout */}
        <div className="rc-tau-panel">
          <span className="rc-tau-label">&#120591; = RC</span>
          <span className="rc-tau-value">{fmtTau(tau)}</span>
          <span className="rc-tau-note">63.2% at {fmtTau(tau)}</span>
        </div>
      </div>

      {/* ── Circuit diagram ─── */}
      <div className="rc-circuit-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · circuit
        </div>
        <div className="rc-circuit-wrap">
          <RcCircuitDiagram
            Vc={Vc}
            Vs={mode === 'charge' ? Vs : Vs}
            R={R}
            switchClosed={running || elapsedMs > 0}
            mode={mode}
          />
        </div>

        {/* Vc readout */}
        <div className="rc-vc-readout" aria-live="polite">
          <span className="rc-vc-label">V<sub>c</sub></span>
          <span className="rc-vc-val">{Vc.toFixed(3)} V</span>
          <span className="rc-vc-frac">
            {Vs > 0 ? `${((Vc / Vs) * 100).toFixed(1)}%` : '--'}
          </span>
        </div>

        {/* Controls */}
        <div className="rc-controls-row">
          <button
            type="button"
            className="rc-play-btn"
            onClick={handleToggle}
            aria-label={running ? 'pause simulation' : elapsedMs >= tEndMs ? 'restart simulation' : 'start simulation'}
          >
            {running ? 'pause' : elapsedMs >= tEndMs ? 'restart' : 'release switch'}
          </button>
          {elapsedMs > 0 && !running && (
            <button
              type="button"
              className="rc-reset-btn"
              onClick={handleReset}
            >
              reset
            </button>
          )}
          {running && (
            <span className="rc-time-readout" aria-live="polite">
              t = {(elapsedMs).toFixed(0)} ms
            </span>
          )}
        </div>
      </div>

      {/* ── Chart zone ─── */}
      <div className="rc-chart-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · voltage &amp; current over time
        </div>
        <LineChart
          series={[
            {
              name: 'Vₑ (V)',
              points: vcPts,
              color: 'var(--sage)',
            },
            {
              name: 'I (mA)',
              points: iPts,
              color: 'var(--sky)',
              dashed: true,
            },
          ]}
          width={520}
          height={220}
          xLabel="time (ms)"
          yLabel=""
          highlightX={Math.min(elapsedMs, tEndMs)}
          formatX={(n) => n.toFixed(0)}
          formatY={(n) => n.toPrecision(3)}
          ariaLabel="RC circuit charge and current over time"
        />

        {/* tau marker callout */}
        <div className="rc-marker-row">
          <div className="rc-marker-chip sage">
            <span className="rc-marker-label">&#120591;</span>
            <span className="rc-marker-val">{fmtTau(tau)}</span>
            <span className="rc-marker-note">63.2% V<sub>s</sub></span>
          </div>
          <div className="rc-marker-chip">
            <span className="rc-marker-label">5&#120591;</span>
            <span className="rc-marker-val">{fmtTau(tau * 5)}</span>
            <span className="rc-marker-note">99.3% (full)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
