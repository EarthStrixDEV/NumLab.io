'use client';

import React, { useState } from 'react';
import Trajectory from '@numlab/viz/Trajectory';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type GravityPreset = 'earth' | 'moon' | 'mars';

type ProjectileState = {
  speed: number;
  angle: number;
  gravityPreset: GravityPreset;
  customGravity: number;
  drag: number;
  showDrag: boolean;
};

type ProjectileResult = {
  gravity: number;
  maxHeight: number;
  range: number;
  flightTime: number;
  vx: number;
  vy0: number;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const GRAVITY_PRESETS: { id: GravityPreset; label: string; g: number }[] = [
  { id: 'earth', label: 'Earth', g: 9.81 },
  { id: 'moon',  label: 'Moon',  g: 1.62 },
  { id: 'mars',  label: 'Mars',  g: 3.71 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtVal(n: number, unit: string, digits = 3): string {
  if (!isFinite(n)) return '--';
  return `${parseFloat(n.toPrecision(digits))} ${unit}`;
}

// ─── View component ───────────────────────────────────────────────────────────

export default function ProjectileView({
  ctx,
}: {
  ctx: RenderContext<ProjectileState, ProjectileResult>;
}) {
  const { state, result, setState } = ctx;
  const [playing, setPlaying] = useState(false);
  const [tickData, setTickData] = useState({ t: 0, x: 0, y: 0, vx: 0, vy: 0 });

  function handleTick(t: number, x: number, y: number, vx: number, vy: number) {
    setTickData({ t, x, y, vx, vy });
    if (t > 0.1 && y <= 0) setPlaying(false);
  }

  const gravity = GRAVITY_PRESETS.find((p) => p.id === state.gravityPreset)?.g ?? 9.81;

  return (
    <div className="projectile-layout">
      {/* ── Controls ─── */}
      <div className="projectile-controls">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · launch parameters
        </div>

        {/* Speed slider */}
        <div className="projectile-slider-group">
          <label className="projectile-slider-label" htmlFor="proj-speed">
            initial speed
            <span className="projectile-slider-value">{state.speed} m/s</span>
          </label>
          <input
            id="proj-speed"
            type="range"
            min={1}
            max={50}
            step={1}
            value={state.speed}
            className="projectile-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, speed: Number(e.target.value) }))
            }
          />
        </div>

        {/* Angle slider */}
        <div className="projectile-slider-group">
          <label className="projectile-slider-label" htmlFor="proj-angle">
            launch angle
            <span className="projectile-slider-value">{state.angle}&deg;</span>
          </label>
          <input
            id="proj-angle"
            type="range"
            min={1}
            max={89}
            step={1}
            value={state.angle}
            className="projectile-slider"
            onChange={(e) =>
              setState((prev) => ({ ...prev, angle: Number(e.target.value) }))
            }
          />
        </div>

        {/* Gravity preset chips */}
        <div className="projectile-slider-group">
          <span className="projectile-slider-label">gravity</span>
          <div className="projectile-chip-row" role="radiogroup" aria-label="gravity preset">
            {GRAVITY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={state.gravityPreset === preset.id}
                className={`projectile-chip${state.gravityPreset === preset.id ? ' projectile-chip-active' : ''}`}
                onClick={() =>
                  setState((prev) => ({ ...prev, gravityPreset: preset.id }))
                }
              >
                {preset.label} {preset.g} m/s&#178;
              </button>
            ))}
          </div>
        </div>

        {/* Air resistance toggle */}
        <div className="projectile-slider-group">
          <label className="projectile-slider-label" htmlFor="proj-drag-toggle">
            air resistance
          </label>
          <div className="projectile-drag-row">
            <button
              type="button"
              id="proj-drag-toggle"
              role="switch"
              aria-checked={state.showDrag}
              className={`projectile-toggle${state.showDrag ? ' projectile-toggle-on' : ''}`}
              onClick={() =>
                setState((prev) => ({ ...prev, showDrag: !prev.showDrag }))
              }
            >
              {state.showDrag ? 'on' : 'off'}
            </button>
            {state.showDrag && (
              <>
                <input
                  type="range"
                  min={0}
                  max={0.1}
                  step={0.005}
                  value={state.drag}
                  className="projectile-slider"
                  aria-label="drag coefficient"
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, drag: Number(e.target.value) }))
                  }
                />
                <span className="projectile-slider-value">{state.drag.toFixed(3)}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Trajectory viz ─── */}
      <div className="projectile-viz">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · trajectory
        </div>
        <Trajectory
          initialSpeed={state.speed}
          angleDeg={state.angle}
          gravity={gravity}
          dragCoeff={state.showDrag ? state.drag : 0}
          width={520}
          height={280}
          playing={playing}
          onTick={handleTick}
          showVelocityArrows
        />
        <div className="projectile-play-row">
          <button
            type="button"
            className="projectile-play-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'pause animation' : 'launch projectile'}
          >
            {playing ? 'pause' : 'launch'}
          </button>
          {playing && (
            <span className="projectile-tick-readout" aria-live="polite">
              t = {tickData.t.toFixed(2)} s &nbsp;|&nbsp;
              x = {tickData.x.toFixed(1)} m &nbsp;|&nbsp;
              y = {tickData.y.toFixed(1)} m
            </span>
          )}
        </div>
      </div>

      {/* ── Stats panel ─── */}
      <div className="projectile-stats">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · key values
        </div>
        <div className="projectile-stat-grid">
          <div className="projectile-stat">
            <span className="projectile-stat-label">max height</span>
            <span className="projectile-stat-val">{fmtVal(result.maxHeight, 'm')}</span>
          </div>
          <div className="projectile-stat">
            <span className="projectile-stat-label">range</span>
            <span className="projectile-stat-val">{fmtVal(result.range, 'm')}</span>
          </div>
          <div className="projectile-stat">
            <span className="projectile-stat-label">flight time</span>
            <span className="projectile-stat-val">{fmtVal(result.flightTime, 's')}</span>
          </div>
          <div className="projectile-stat">
            <span className="projectile-stat-label">v&#x2093; (constant)</span>
            <span className="projectile-stat-val sky-val">{fmtVal(result.vx, 'm/s')}</span>
          </div>
          <div className="projectile-stat">
            <span className="projectile-stat-label">v&#x1D67; initial</span>
            <span className="projectile-stat-val peach-val">{fmtVal(result.vy0, 'm/s')}</span>
          </div>
          <div className="projectile-stat">
            <span className="projectile-stat-label">gravity</span>
            <span className="projectile-stat-val">{result.gravity.toFixed(2)} m/s&#178;</span>
          </div>
        </div>
      </div>
    </div>
  );
}
