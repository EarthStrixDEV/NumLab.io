'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type DampingMode = 'underdamped' | 'critical' | 'overdamped';

type ShmState = {
  amplitude: number;
  mass: number;
  k: number;
  b: number;
  dampingMode: DampingMode;
};

type ShmResult = {
  omega0: number;
  omegaD: number;
  period: number;
  critB: number;
  zetaRatio: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function computeX(t: number, A: number, mass: number, k: number, b: number): number {
  const omega0 = Math.sqrt(k / mass);
  const critB = 2 * Math.sqrt(mass * k);
  const zeta = b / critB;

  if (zeta < 1) {
    // underdamped
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    return A * Math.exp(-(b / (2 * mass)) * t) * Math.cos(omegaD * t);
  } else if (Math.abs(zeta - 1) < 0.01) {
    // critically damped
    return A * (1 + omega0 * t) * Math.exp(-omega0 * t);
  } else {
    // overdamped
    const r = Math.sqrt(zeta * zeta - 1);
    const r1 = -omega0 * (zeta - r);
    const r2 = -omega0 * (zeta + r);
    const C1 = A * r2 / (r2 - r1);
    const C2 = A - C1;
    return C1 * Math.exp(r1 * t) + C2 * Math.exp(r2 * t);
  }
}

function buildChartData(A: number, mass: number, k: number, b: number, tEnd: number) {
  const N = 200;
  const xPts: { x: number; y: number }[] = [];
  const vPts: { x: number; y: number }[] = [];
  const kePts: { x: number; y: number }[] = [];
  const pePts: { x: number; y: number }[] = [];
  const totalPts: { x: number; y: number }[] = [];
  const dt = tEnd / N;

  for (let i = 0; i <= N; i++) {
    const t = i * dt;
    const x = computeX(t, A, mass, k, b);
    const x1 = i > 0 ? computeX(t - dt, A, mass, k, b) : x;
    const v = (x - x1) / dt;
    const KE = 0.5 * mass * v * v;
    const PE = 0.5 * k * x * x;
    xPts.push({ x: t, y: x });
    vPts.push({ x: t, y: v });
    kePts.push({ x: t, y: KE });
    pePts.push({ x: t, y: PE });
    totalPts.push({ x: t, y: KE + PE });
  }
  return { xPts, vPts, kePts, pePts, totalPts };
}

// ─── Spring-Mass SVG ──────────────────────────────────────────────────────────

function SpringMassViz({
  x: displacement,
  A,
  k,
  mass: massKg,
}: {
  x: number;
  A: number;
  k: number;
  mass: number;
}) {
  const W = 200;
  const ceilY = 20;
  const restY = 160;
  // Map displacement to pixel (positive x = downward in vertical spring)
  const maxPx = 80;
  const pxPerM = Math.min(maxPx / (A || 1), 60);
  const massY = restY + displacement * pxPerM;
  const massSize = 36;
  const cx = W / 2;

  // Spring coils between ceiling and top of mass
  const springTop = ceilY + 10;
  const springBot = massY - massSize / 2;
  const coils = 10;
  const coilW = 14;

  function springPath(): string {
    const segH = (springBot - springTop) / (coils * 2);
    let d = `M ${cx} ${springTop}`;
    for (let i = 0; i < coils * 2; i++) {
      const y = springTop + (i + 1) * segH;
      const x = cx + (i % 2 === 0 ? coilW : -coilW);
      d += ` L ${x} ${y}`;
    }
    d += ` L ${cx} ${springBot}`;
    return d;
  }

  // Color based on compression/stretch
  const stretch = displacement / (A || 1);
  const springColor = stretch > 0.1
    ? 'var(--peach)'
    : stretch < -0.1
      ? 'var(--sky)'
      : 'var(--sage)';

  return (
    <svg
      width={W}
      height={260}
      role="img"
      aria-label={`Spring-mass system. Displacement ${displacement.toFixed(3)} m`}
      className="shm-spring-svg"
    >
      {/* Ceiling */}
      <rect x={cx - 30} y={ceilY - 8} width={60} height={8} className="shm-ceiling" />
      <line x1={cx - 30} y1={ceilY} x2={cx + 30} y2={ceilY} className="shm-ceiling-line" />

      {/* Spring */}
      <path d={springPath()} fill="none" stroke={springColor} strokeWidth={2} strokeLinecap="round" />

      {/* Mass block */}
      <rect
        x={cx - massSize / 2}
        y={massY - massSize / 2}
        width={massSize}
        height={massSize}
        rx={6}
        className="shm-mass"
      />
      <text x={cx} y={massY + 5} className="shm-mass-label" textAnchor="middle">
        {massKg.toFixed(1)} kg
      </text>

      {/* Equilibrium line */}
      <line x1={cx - 50} y1={restY} x2={cx + 50} y2={restY} className="shm-equilibrium" />
      <text x={cx + 55} y={restY + 4} className="shm-eq-label">eq.</text>

      {/* Displacement arrow */}
      {Math.abs(displacement) > 0.01 && (
        <line
          x1={cx + 30}
          y1={restY}
          x2={cx + 30}
          y2={massY}
          stroke="var(--gold)"
          strokeWidth={2}
          strokeDasharray="4 2"
        />
      )}
      <text x={cx + 38} y={(restY + massY) / 2 + 4} className="shm-disp-label">
        x = {displacement.toFixed(3)} m
      </text>
    </svg>
  );
}

// ─── Energy bar ───────────────────────────────────────────────────────────────

function EnergyBar({ KE, PE }: { KE: number; PE: number }) {
  const total = KE + PE;
  const keFrac = total > 0 ? KE / total : 0;
  const peFrac = total > 0 ? PE / total : 0;

  return (
    <div className="shm-energy-bar-wrap">
      <div className="shm-energy-bar-track">
        <div className="shm-energy-bar-ke" style={{ width: `${keFrac * 100}%` }} />
        <div className="shm-energy-bar-pe" style={{ width: `${peFrac * 100}%` }} />
      </div>
      <div className="shm-energy-legend">
        <span className="shm-energy-dot peach" />
        <span className="shm-energy-label">KE = {KE.toFixed(3)} J</span>
        <span className="shm-energy-dot sky" />
        <span className="shm-energy-label">PE = {PE.toFixed(3)} J</span>
        <span className="shm-energy-dot sage" />
        <span className="shm-energy-label">E = {total.toFixed(3)} J</span>
      </div>
    </div>
  );
}

const DAMPING_B: Record<DampingMode, (critB: number) => number> = {
  underdamped: (c) => c * 0.2,
  critical: (c) => c,
  overdamped: (c) => c * 2.5,
};

// ─── View component ───────────────────────────────────────────────────────────

export default function ShmView({
  ctx,
}: {
  ctx: RenderContext<ShmState, ShmResult>;
}) {
  const { state, result, setState } = ctx;
  const { amplitude, mass, k, b, dampingMode } = state;

  const [running, setRunning] = useState(false);
  const [tSec, setTSec] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  const tEnd = Math.max(result.period * 4, 5);
  const x = computeX(tSec, amplitude, mass, k, b);
  const xPrev = computeX(Math.max(0, tSec - 0.016), amplitude, mass, k, b);
  const v = (x - xPrev) / 0.016;
  const KE = 0.5 * mass * v * v;
  const PE = 0.5 * k * x * x;

  const { xPts, kePts, pePts, totalPts } = buildChartData(amplitude, mass, k, b, tEnd);

  const animate = useCallback((ts: number) => {
    if (lastRef.current === 0) lastRef.current = ts;
    const dt = (ts - lastRef.current) / 1000;
    lastRef.current = ts;
    setTSec((prev) => {
      const next = prev + dt;
      if (next >= tEnd) { setRunning(false); return tEnd; }
      return next;
    });
    rafRef.current = requestAnimationFrame(animate);
  }, [tEnd]);

  useEffect(() => {
    if (running) {
      lastRef.current = 0;
      rafRef.current = requestAnimationFrame(animate);
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running, animate]);

  // Reset on param change
  useEffect(() => {
    setRunning(false);
    setTSec(0);
    lastRef.current = 0;
  }, [amplitude, mass, k, b, dampingMode]);

  // Sync b when mode changes
  function setDampingMode(m: DampingMode) {
    const newB = DAMPING_B[m](result.critB);
    setState((prev) => ({ ...prev, dampingMode: m, b: parseFloat(newB.toFixed(3)) }));
  }

  return (
    <div className="shm-layout">
      {/* ── Input zone ─── */}
      <div className="shm-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · spring parameters
        </div>

        {/* Damping mode chips */}
        <div className="shm-chip-row" role="radiogroup" aria-label="damping mode">
          {(['underdamped', 'critical', 'overdamped'] as DampingMode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={dampingMode === m}
              className={`shm-chip${dampingMode === m ? ' shm-chip-active' : ''}`}
              onClick={() => setDampingMode(m)}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Amplitude */}
        <div className="shm-slider-group">
          <label className="shm-slider-label" htmlFor="shm-amp">
            amplitude (A)
            <span className="shm-slider-value">{amplitude.toFixed(1)} m</span>
          </label>
          <input
            id="shm-amp"
            type="range" min={0.1} max={2} step={0.1} value={amplitude}
            className="shm-slider"
            onChange={(e) => setState((prev) => ({ ...prev, amplitude: Number(e.target.value) }))}
          />
        </div>

        {/* Mass */}
        <div className="shm-slider-group">
          <label className="shm-slider-label" htmlFor="shm-mass">
            mass (m)
            <span className="shm-slider-value">{mass.toFixed(1)} kg</span>
          </label>
          <input
            id="shm-mass"
            type="range" min={0.1} max={10} step={0.1} value={mass}
            className="shm-slider"
            onChange={(e) => setState((prev) => ({ ...prev, mass: Number(e.target.value) }))}
          />
        </div>

        {/* Spring constant */}
        <div className="shm-slider-group">
          <label className="shm-slider-label" htmlFor="shm-k">
            spring constant (k)
            <span className="shm-slider-value">{k} N/m</span>
          </label>
          <input
            id="shm-k"
            type="range" min={1} max={100} step={1} value={k}
            className="shm-slider"
            onChange={(e) => setState((prev) => ({ ...prev, k: Number(e.target.value) }))}
          />
        </div>

        {/* Damping b */}
        <div className="shm-slider-group">
          <label className="shm-slider-label" htmlFor="shm-b">
            damping (b)
            <span className="shm-slider-value">{b.toFixed(2)} kg/s</span>
          </label>
          <input
            id="shm-b"
            type="range" min={0} max={20} step={0.05} value={b}
            className="shm-slider"
            onChange={(e) => setState((prev) => ({ ...prev, b: Number(e.target.value) }))}
          />
        </div>

        {/* Params summary */}
        <div className="shm-params-panel">
          <div className="shm-param">
            <span className="shm-param-label">&#969;&#8320;</span>
            <span className="shm-param-val">{result.omega0.toFixed(3)} rad/s</span>
          </div>
          <div className="shm-param">
            <span className="shm-param-label">period T</span>
            <span className="shm-param-val">
              {isFinite(result.period) ? `${result.period.toFixed(3)} s` : '—'}
            </span>
          </div>
          <div className="shm-param">
            <span className="shm-param-label">&#950; = b/b_c</span>
            <span className="shm-param-val">{result.zetaRatio.toFixed(3)}</span>
          </div>
        </div>
      </div>

      {/* ── Spring viz ─── */}
      <div className="shm-viz-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · spring-mass system
        </div>
        <div className="shm-spring-wrap">
          <SpringMassViz x={x} A={amplitude} k={k} mass={mass} />
        </div>

        {/* Energy bar */}
        <EnergyBar KE={KE} PE={PE} />

        {/* Controls */}
        <div className="shm-controls-row">
          <button
            type="button"
            className="shm-play-btn"
            onClick={() => {
              if (tSec >= tEnd) setTSec(0);
              setRunning((r) => !r);
            }}
          >
            {running ? 'pause' : tSec >= tEnd ? 'replay' : 'release'}
          </button>
          {tSec > 0 && !running && (
            <button
              type="button"
              className="shm-reset-btn"
              onClick={() => setTSec(0)}
            >
              reset
            </button>
          )}
          <span className="shm-time-readout" aria-live="polite">
            t = {tSec.toFixed(2)} s
          </span>
        </div>
      </div>

      {/* ── Chart ─── */}
      <div className="shm-chart-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · position &amp; energy over time
        </div>
        <LineChart
          series={[
            { name: 'x (m)', points: xPts, color: 'var(--sage)' },
          ]}
          width={520}
          height={180}
          xLabel="time (s)"
          highlightX={tSec}
          formatX={(n) => n.toFixed(1)}
          formatY={(n) => n.toFixed(2)}
          ariaLabel="Position vs time"
        />
        <LineChart
          series={[
            { name: 'KE (J)', points: kePts, color: 'var(--peach)' },
            { name: 'PE (J)', points: pePts, color: 'var(--sky)' },
            { name: 'E total (J)', points: totalPts, color: 'var(--sage)', dashed: true },
          ]}
          width={520}
          height={160}
          xLabel="time (s)"
          highlightX={tSec}
          formatX={(n) => n.toFixed(1)}
          formatY={(n) => n.toFixed(3)}
          ariaLabel="Energy vs time"
        />
      </div>
    </div>
  );
}
