'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type MaterialPreset = 'copper' | 'steel' | 'wood';

type HeatState = {
  T_left: number;
  T_right: number;
  alpha: number;
  material: MaterialPreset;
};

type HeatResult = {
  steadyStateProfile: number[];
  diffusionTime: number;
};

// ─── Material presets ─────────────────────────────────────────────────────────

const MATERIALS: Record<MaterialPreset, { alpha: number; label: string }> = {
  copper: { alpha: 1.17e-4, label: 'Copper' },
  steel:  { alpha: 1.2e-5,  label: 'Steel' },
  wood:   { alpha: 1.3e-7,  label: 'Wood' },
};

// ─── Simulation ───────────────────────────────────────────────────────────────

function makeInitialProfile(N: number, T_left: number, T_right: number): number[] {
  return Array.from({ length: N + 1 }, (_, i) => (i === 0 ? T_left : i === N ? T_right : (T_left + T_right) / 2));
}

// ─── Heat bar SVG ─────────────────────────────────────────────────────────────

function HeatBar({ profile, T_min, T_max }: { profile: number[]; T_min: number; T_max: number }) {
  const W = 520;
  const H = 56;
  const N = profile.length - 1;
  const cellW = W / N;
  const range = Math.max(T_max - T_min, 1);

  // Color: cold = var(--sky), hot = var(--peach) tinted red
  function tempColor(T: number): string {
    const frac = Math.max(0, Math.min(1, (T - T_min) / range));
    // Blend sky (#7eb6d9) → peach/hot (#e8a888)
    const r = Math.round(126 + frac * (232 - 126));
    const g = Math.round(182 + frac * (168 - 182));
    const b = Math.round(217 + frac * (136 - 217));
    return `rgb(${r},${g},${b})`;
  }

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label="Rod temperature heatmap"
      className="heat-bar-svg"
    >
      {profile.slice(0, -1).map((T, i) => (
        <rect
          key={i}
          x={i * cellW}
          y={4}
          width={cellW + 0.5}
          height={H - 8}
          fill={tempColor(T)}
          rx={i === 0 ? 6 : 0}
          style={{ transition: 'fill 0.05s' }}
        />
      ))}
      {/* Last cell */}
      <rect
        x={(N - 1) * cellW}
        y={4}
        width={cellW}
        height={H - 8}
        fill={tempColor(profile[N])}
        rx={6}
        style={{ transition: 'fill 0.05s' }}
      />
      {/* Left label */}
      <text x={8} y={H / 2 + 4} className="heat-bar-label" fill="var(--surface)">
        {profile[0].toFixed(0)}°C
      </text>
      {/* Right label */}
      <text x={W - 8} y={H / 2 + 4} className="heat-bar-label" textAnchor="end" fill="var(--surface)">
        {profile[N].toFixed(0)}°C
      </text>
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function HeatDiffusionView({
  ctx,
}: {
  ctx: RenderContext<HeatState, HeatResult>;
}) {
  const { state, result, setState } = ctx;
  const { T_left, T_right, alpha, material } = state;

  const N = 40;
  const L = 0.1;
  const dx = L / N;
  const dt = 0.4 * dx * dx / Math.max(alpha, 1e-10); // stability
  const [running, setRunning] = useState(false);
  const [profile, setProfile] = useState<number[]>(() => makeInitialProfile(N, T_left, T_right));
  const [timeSec, setTimeSec] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);
  const profileRef = useRef<number[]>(profile);
  const timeRef = useRef<number>(0);
  const stepsPerFrame = Math.max(1, Math.min(200, Math.floor(0.016 / dt)));

  // Reset on param change
  useEffect(() => {
    setRunning(false);
    const init = makeInitialProfile(N, T_left, T_right);
    setProfile(init);
    profileRef.current = [...init];
    timeRef.current = 0;
    setTimeSec(0);
    lastRef.current = 0;
  }, [T_left, T_right, alpha]);

  const animate = useCallback(() => {
    const T = profileRef.current;
    // Run multiple steps per frame
    for (let s = 0; s < stepsPerFrame; s++) {
      const Tnext = [...T];
      for (let i = 1; i < N; i++) {
        Tnext[i] = T[i] + alpha * dt / (dx * dx) * (T[i + 1] - 2 * T[i] + T[i - 1]);
      }
      Tnext[0] = T_left;
      Tnext[N] = T_right;
      profileRef.current = Tnext;
      timeRef.current += dt;
      T.splice(0, T.length, ...Tnext);
    }

    setProfile([...profileRef.current]);
    setTimeSec(timeRef.current);

    // Stop near steady state
    const maxErr = Math.max(
      ...profileRef.current.map((v, i) => Math.abs(v - result.steadyStateProfile[i])),
    );
    if (maxErr < 0.5) {
      setRunning(false);
      return;
    }
    rafRef.current = requestAnimationFrame(animate);
  }, [alpha, dt, dx, stepsPerFrame, T_left, T_right, result.steadyStateProfile]);

  useEffect(() => {
    if (running) {
      rafRef.current = requestAnimationFrame(animate);
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running, animate]);

  // Profile chart points
  const profilePts = profile.map((T, i) => ({ x: (i / N) * 100, y: T }));
  const steadyPts = result.steadyStateProfile.map((T, i) => ({ x: (i / N) * 100, y: T }));

  const T_min = Math.min(T_left, T_right);
  const T_max = Math.max(T_left, T_right);

  return (
    <div className="heat-layout">
      {/* ── Input zone ─── */}
      <div className="heat-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · boundary conditions
        </div>

        {/* Material chips */}
        <div className="heat-chip-row" role="radiogroup" aria-label="material">
          {(Object.keys(MATERIALS) as MaterialPreset[]).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={material === m}
              className={`heat-chip${material === m ? ' heat-chip-active' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, material: m, alpha: MATERIALS[m].alpha }))}
            >
              {MATERIALS[m].label}
            </button>
          ))}
        </div>

        {/* Left temperature */}
        <div className="heat-slider-group">
          <label className="heat-slider-label" htmlFor="heat-tl">
            left end (T_L)
            <span className="heat-slider-value">{T_left}°C</span>
          </label>
          <input
            id="heat-tl"
            type="range" min={-100} max={500} step={5} value={T_left}
            className="heat-slider"
            onChange={(e) => setState((prev) => ({ ...prev, T_left: Number(e.target.value) }))}
          />
        </div>

        {/* Right temperature */}
        <div className="heat-slider-group">
          <label className="heat-slider-label" htmlFor="heat-tr">
            right end (T_R)
            <span className="heat-slider-value">{T_right}°C</span>
          </label>
          <input
            id="heat-tr"
            type="range" min={-100} max={500} step={5} value={T_right}
            className="heat-slider"
            onChange={(e) => setState((prev) => ({ ...prev, T_right: Number(e.target.value) }))}
          />
        </div>

        {/* Alpha display */}
        <div className="heat-alpha-panel">
          <span className="heat-alpha-label">thermal diffusivity (&#945;)</span>
          <span className="heat-alpha-val">{alpha.toExponential(2)} m²/s</span>
        </div>

        {/* Diffusion time */}
        <div className="heat-params-panel">
          <div className="heat-param">
            <span className="heat-param-label">diffusion time scale</span>
            <span className="heat-param-val">{result.diffusionTime.toFixed(3)} s</span>
          </div>
          <div className="heat-param">
            <span className="heat-param-label">elapsed time</span>
            <span className="heat-param-val">{timeSec.toFixed(4)} s</span>
          </div>
        </div>

        {/* Controls */}
        <div className="heat-controls-row">
          <button
            type="button"
            className="heat-play-btn"
            onClick={() => setRunning((r) => !r)}
          >
            {running ? 'pause' : 'diffuse'}
          </button>
          <button
            type="button"
            className="heat-reset-btn"
            onClick={() => {
              setRunning(false);
              const init = makeInitialProfile(N, T_left, T_right);
              setProfile(init);
              profileRef.current = [...init];
              timeRef.current = 0;
              setTimeSec(0);
            }}
          >
            reset
          </button>
        </div>
      </div>

      {/* ── Visualization ─── */}
      <div className="heat-viz-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · rod heatmap
        </div>
        <div className="heat-bar-wrap">
          <HeatBar
            profile={profile}
            T_min={T_min - 5}
            T_max={T_max + 5}
          />
        </div>
        <div className="heat-bar-labels">
          <span className="heat-bar-end-label">0 cm</span>
          <span className="heat-bar-end-label">10 cm</span>
        </div>

        {/* Temperature profile chart */}
        <div className="zone-label mt-16">
          <span className="zone-dot sage" />
          output · temperature profile
        </div>
        <LineChart
          series={[
            { name: 'T(x) now', points: profilePts, color: 'var(--sage)' },
            { name: 'steady state', points: steadyPts, color: 'var(--text-tertiary)', dashed: true },
          ]}
          width={520}
          height={200}
          xLabel="position (% of rod)"
          yLabel=""
          formatX={(n) => `${n.toFixed(0)}%`}
          formatY={(n) => `${n.toFixed(0)}°C`}
          ariaLabel="Temperature profile along rod"
        />
      </div>
    </div>
  );
}
