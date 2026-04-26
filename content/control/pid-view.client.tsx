'use client';

import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import LineChart from '@numlab/viz/LineChart';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type PlantOrder = 'first' | 'second';

type PidState = {
  Kp: number;
  Ki: number;
  Kd: number;
  setpoint: number;
  plantOrder: PlantOrder;
  plantTau: number;
  plantWn: number;
  plantZeta: number;
};

type PidResult = {
  overshoot: number;
  riseTime: number;
  settlingTime: number;
  steadyStateError: number;
};

// ─── Simulation ───────────────────────────────────────────────────────────────

function simulatePid(
  Kp: number, Ki: number, Kd: number,
  setpoint: number,
  plantOrder: PlantOrder,
  plantTau: number,
  plantWn: number,
  plantZeta: number,
  T = 10,
  dt = 0.02,
): { t: number; y: number; u: number; e: number }[] {
  const steps = Math.ceil(T / dt);
  const result: { t: number; y: number; u: number; e: number }[] = [];
  let y = 0, dy = 0, integral = 0, prevError = 0;

  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const e = setpoint - y;
    integral += e * dt;
    const derivative = (e - prevError) / dt;
    const u = Kp * e + Ki * integral + Kd * derivative;
    prevError = e;

    if (plantOrder === 'first') {
      y += ((u - y) / plantTau) * dt;
    } else {
      const ddy = plantWn * plantWn * (u - y) - 2 * plantZeta * plantWn * dy;
      dy += ddy * dt;
      y += dy * dt;
    }

    result.push({ t, y, u: Math.max(-100, Math.min(100, u)), e });
  }
  return result;
}

// ─── PID presets ──────────────────────────────────────────────────────────────

const PID_PRESETS: { label: string; Kp: number; Ki: number; Kd: number }[] = [
  { label: 'underdamped', Kp: 10, Ki: 0.1, Kd: 0 },
  { label: 'overdamped', Kp: 0.5, Ki: 0.1, Kd: 0.5 },
  { label: 'critical', Kp: 2, Ki: 0.5, Kd: 0.1 },
  { label: 'unstable', Kp: 20, Ki: 5, Kd: 0 },
];

// ─── View component ───────────────────────────────────────────────────────────

export default function PidView({
  ctx,
}: {
  ctx: RenderContext<PidState, PidResult>;
}) {
  const { state, result, setState } = ctx;
  const { Kp, Ki, Kd, setpoint, plantOrder, plantTau, plantWn, plantZeta } = state;

  const [playing, setPlaying] = useState(false);
  const [tNow, setTNow] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);
  const T = 10;

  // Full pre-computed data
  const fullData = useMemo(
    () => simulatePid(Kp, Ki, Kd, setpoint, plantOrder, plantTau, plantWn, plantZeta),
    [Kp, Ki, Kd, setpoint, plantOrder, plantTau, plantWn, plantZeta],
  );

  const animate = useCallback((ts: number) => {
    if (lastRef.current === 0) lastRef.current = ts;
    const dt = (ts - lastRef.current) / 1000;
    lastRef.current = ts;
    setTNow((prev) => {
      const next = prev + dt * 2; // 2× speed for better UX
      if (next >= T) { setPlaying(false); return T; }
      return next;
    });
    rafRef.current = requestAnimationFrame(animate);
  }, [T]);

  useEffect(() => {
    if (playing) {
      lastRef.current = 0;
      rafRef.current = requestAnimationFrame(animate);
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [playing, animate]);

  // Reset on param change
  useEffect(() => {
    setPlaying(false);
    setTNow(0);
    lastRef.current = 0;
  }, [Kp, Ki, Kd, setpoint, plantOrder, plantTau, plantWn, plantZeta]);

  // Points up to tNow for animation, or full data when not playing
  const visibleData = playing || tNow > 0
    ? fullData.filter((d) => d.t <= tNow)
    : fullData;

  const yPts = visibleData.map((d) => ({ x: d.t, y: d.y }));
  const uPts = visibleData.map((d) => ({ x: d.t, y: d.u }));
  const setpointPts = [{ x: 0, y: setpoint }, { x: T, y: setpoint }];

  // Current value at tNow
  const lastPoint = visibleData[visibleData.length - 1];

  return (
    <div className="pid-layout">
      {/* ── Input zone ─── */}
      <div className="pid-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · PID gains
        </div>

        {/* PID gains */}
        <div className="pid-slider-group">
          <label className="pid-slider-label" htmlFor="pid-kp">
            Kp (proportional)
            <span className="pid-slider-value">{Kp.toFixed(2)}</span>
          </label>
          <input
            id="pid-kp"
            type="range" min={0} max={50} step={0.1} value={Kp}
            className="pid-slider"
            onChange={(e) => setState((prev) => ({ ...prev, Kp: Number(e.target.value) }))}
          />
        </div>

        <div className="pid-slider-group">
          <label className="pid-slider-label" htmlFor="pid-ki">
            Ki (integral)
            <span className="pid-slider-value">{Ki.toFixed(2)}</span>
          </label>
          <input
            id="pid-ki"
            type="range" min={0} max={20} step={0.05} value={Ki}
            className="pid-slider"
            onChange={(e) => setState((prev) => ({ ...prev, Ki: Number(e.target.value) }))}
          />
        </div>

        <div className="pid-slider-group">
          <label className="pid-slider-label" htmlFor="pid-kd">
            Kd (derivative)
            <span className="pid-slider-value">{Kd.toFixed(2)}</span>
          </label>
          <input
            id="pid-kd"
            type="range" min={0} max={10} step={0.05} value={Kd}
            className="pid-slider"
            onChange={(e) => setState((prev) => ({ ...prev, Kd: Number(e.target.value) }))}
          />
        </div>

        {/* Setpoint */}
        <div className="pid-slider-group">
          <label className="pid-slider-label" htmlFor="pid-sp">
            setpoint
            <span className="pid-slider-value">{setpoint.toFixed(1)}</span>
          </label>
          <input
            id="pid-sp"
            type="range" min={0.1} max={5} step={0.1} value={setpoint}
            className="pid-slider"
            onChange={(e) => setState((prev) => ({ ...prev, setpoint: Number(e.target.value) }))}
          />
        </div>

        {/* Presets */}
        <div className="pid-preset-row">
          {PID_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="pid-preset-btn"
              onClick={() => setState((prev) => ({ ...prev, Kp: p.Kp, Ki: p.Ki, Kd: p.Kd }))}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Plant model */}
        <div className="pid-section-head">plant model</div>
        <div className="pid-chip-row" role="radiogroup" aria-label="plant order">
          {(['first', 'second'] as PlantOrder[]).map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={plantOrder === o}
              className={`pid-chip${plantOrder === o ? ' pid-chip-active' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, plantOrder: o }))}
            >
              {o}-order
            </button>
          ))}
        </div>

        {plantOrder === 'first' && (
          <div className="pid-slider-group">
            <label className="pid-slider-label" htmlFor="pid-tau">
              &#120591; (time constant)
              <span className="pid-slider-value">{plantTau.toFixed(1)} s</span>
            </label>
            <input
              id="pid-tau"
              type="range" min={0.1} max={5} step={0.1} value={plantTau}
              className="pid-slider"
              onChange={(e) => setState((prev) => ({ ...prev, plantTau: Number(e.target.value) }))}
            />
          </div>
        )}

        {plantOrder === 'second' && (
          <>
            <div className="pid-slider-group">
              <label className="pid-slider-label" htmlFor="pid-wn">
                &#969;<sub>n</sub> (natural freq)
                <span className="pid-slider-value">{plantWn.toFixed(1)} rad/s</span>
              </label>
              <input
                id="pid-wn"
                type="range" min={0.5} max={20} step={0.5} value={plantWn}
                className="pid-slider"
                onChange={(e) => setState((prev) => ({ ...prev, plantWn: Number(e.target.value) }))}
              />
            </div>
            <div className="pid-slider-group">
              <label className="pid-slider-label" htmlFor="pid-zeta">
                &#950; (damping ratio)
                <span className="pid-slider-value">{plantZeta.toFixed(2)}</span>
              </label>
              <input
                id="pid-zeta"
                type="range" min={0} max={2} step={0.05} value={plantZeta}
                className="pid-slider"
                onChange={(e) => setState((prev) => ({ ...prev, plantZeta: Number(e.target.value) }))}
              />
            </div>
          </>
        )}

        {/* Metrics */}
        <div className="pid-metrics-panel">
          <div className="pid-metric">
            <span className="pid-metric-label">overshoot</span>
            <span className="pid-metric-val peach-val">{result.overshoot.toFixed(1)}%</span>
          </div>
          <div className="pid-metric">
            <span className="pid-metric-label">rise time</span>
            <span className="pid-metric-val">{result.riseTime.toFixed(2)} s</span>
          </div>
          <div className="pid-metric">
            <span className="pid-metric-label">settling time</span>
            <span className="pid-metric-val sky-val">{result.settlingTime.toFixed(2)} s</span>
          </div>
          <div className="pid-metric">
            <span className="pid-metric-label">SS error</span>
            <span className={`pid-metric-val${result.steadyStateError > 0.01 ? ' peach-val' : ' sage-val'}`}>
              {result.steadyStateError.toFixed(4)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Response chart ─── */}
      <div className="pid-viz-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · step response
        </div>
        <LineChart
          series={[
            { name: 'setpoint', points: setpointPts, color: 'var(--text-tertiary)', dashed: true },
            { name: 'output y(t)', points: yPts, color: 'var(--sage)' },
          ]}
          width={520}
          height={240}
          xLabel="time (s)"
          yLabel=""
          highlightX={tNow}
          formatX={(n) => n.toFixed(1)}
          formatY={(n) => n.toFixed(2)}
          ariaLabel="PID step response — output vs time"
        />

        <div className="pid-controls-row">
          <button
            type="button"
            className="pid-play-btn"
            onClick={() => {
              if (tNow >= T) setTNow(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? 'pause' : tNow >= T ? 'replay' : 'step response'}
          </button>
          {tNow > 0 && !playing && (
            <button type="button" className="pid-reset-btn" onClick={() => setTNow(0)}>
              reset
            </button>
          )}
          {lastPoint && (
            <span className="pid-readout" aria-live="polite">
              t = {lastPoint.t.toFixed(2)} s &nbsp;|&nbsp; y = {lastPoint.y.toFixed(3)}
            </span>
          )}
        </div>

        {/* Control signal chart */}
        <div className="zone-label mt-16">
          <span className="zone-dot sage" />
          output · control signal u(t)
        </div>
        <LineChart
          series={[
            { name: 'u(t)', points: uPts, color: 'var(--sky)' },
          ]}
          width={520}
          height={140}
          xLabel="time (s)"
          highlightX={tNow}
          formatX={(n) => n.toFixed(1)}
          formatY={(n) => n.toFixed(1)}
          ariaLabel="PID control signal over time"
        />
      </div>
    </div>
  );
}
