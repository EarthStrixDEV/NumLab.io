'use client';

import type { BatchNormState, BatchNormResult } from './batch-norm.playground';

// ─── Distribution bar ─────────────────────────────────────────────────────────

function DistributionBars({
  values,
  label,
  color,
  width = 260,
  height = 80,
}: {
  values: number[];
  label: string;
  color: string;
  width?: number;
  height?: number;
}) {
  if (!values.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const barW = width / values.length - 2;
  const mid = height / 2;

  return (
    <div>
      <div className="bn-dist-label">{label}</div>
      <svg width={width} height={height} style={{ overflow: 'visible', display: 'block' }}
        role="img" aria-label={`Distribution for ${label}`}>
        {/* Zero line */}
        <line x1={0} y1={mid} x2={width} y2={mid}
          stroke="var(--border)" strokeWidth={1} />
        {values.map((v, i) => {
          const norm = (v - min) / range;
          const barH = Math.abs(norm - 0.5) * (height - 4) + 2;
          const y = v >= 0 ? mid - barH : mid;
          return (
            <rect
              key={i}
              x={i * (barW + 2)}
              y={y < mid ? y : mid}
              width={barW}
              height={Math.abs(v) < 0.001 ? 2 : barH}
              fill={color}
              fillOpacity={0.7}
              rx={2}
              aria-label={`Value ${i + 1}: ${v.toFixed(3)}`}
            />
          );
        })}
      </svg>
    </div>
  );
}

// ─── Heatmap of values ────────────────────────────────────────────────────────

function ValuesHeatmap({
  raw,
  normalized,
  width = 260,
}: {
  raw: number[];
  normalized: number[];
  width?: number;
}) {
  const CELL = Math.floor(width / raw.length);
  const H = 48;

  const absMax = Math.max(...raw.map(Math.abs), 0.01);
  const normAbsMax = Math.max(...normalized.map(Math.abs), 0.01);

  return (
    <svg width={CELL * raw.length} height={H * 2 + 16}
      role="img" aria-label="Before / after batch normalization heatmap">
      {/* Row label */}
      <text x={0} y={H / 2 + 4} fontSize={9}
        fill="var(--text-tertiary)"
        fontFamily="var(--font-mono)">raw</text>
      <text x={0} y={H * 1.5 + 20} fontSize={9}
        fill="var(--text-tertiary)"
        fontFamily="var(--font-mono)">norm</text>

      {raw.map((val, i) => {
        const t = Math.abs(val) / absMax;
        return (
          <rect key={i} x={i * CELL} y={2} width={CELL - 2} height={H - 4}
            fill={val >= 0 ? 'var(--sage)' : 'var(--peach)'}
            fillOpacity={0.1 + t * 0.75} rx={3}
            aria-label={`Raw value ${i + 1}: ${val.toFixed(2)}`} />
        );
      })}
      {normalized.map((val, i) => {
        const t = Math.abs(val) / normAbsMax;
        return (
          <rect key={i} x={i * CELL} y={H + 12} width={CELL - 2} height={H - 4}
            fill={val >= 0 ? 'var(--lilac)' : 'var(--peach)'}
            fillOpacity={0.1 + t * 0.75} rx={3}
            aria-label={`Normalized value ${i + 1}: ${val.toFixed(2)}`} />
        );
      })}
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

interface BatchNormViewProps {
  state: BatchNormState;
  result: BatchNormResult;
  setState: (s: BatchNormState | ((p: BatchNormState) => BatchNormState)) => void;
}

function fmtN(n: number): string {
  if (!isFinite(n)) return String(n);
  return n.toFixed(4).replace(/\.?0+$/, '') || '0';
}

export function BatchNormView({ state, result, setState }: BatchNormViewProps) {
  function setInput(idx: number, val: number) {
    setState((p) => {
      const next = [...p.inputs];
      next[idx] = val;
      return { ...p, inputs: next };
    });
  }

  return (
    <div className="bn-layout">
      {/* Left: visualization */}
      <div className="bn-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · distribution comparison
        </div>

        <ValuesHeatmap raw={result.raw} normalized={result.yOut} />

        <div className="bn-dist-pair">
          <DistributionBars
            values={result.raw}
            label="before batch norm"
            color="var(--peach)"
          />
          <DistributionBars
            values={result.yOut}
            label="after batch norm"
            color="var(--lilac)"
          />
        </div>

        {/* Stats panel */}
        <div className="activation-readout" aria-label="batch statistics">
          <div className="stat-row">
            <span className="stat-label">mean μ</span>
            <span className="stat-val">{fmtN(result.mu)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">variance σ²</span>
            <span className="stat-val">{fmtN(result.variance)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">std dev σ</span>
            <span className="stat-val">{fmtN(result.stdDev)}</span>
          </div>
        </div>
      </div>

      {/* Right: controls */}
      <div className="bn-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Enable toggle */}
        <div className="activation-section">
          <label className="activation-section-label">batch normalization</label>
          <div className="activation-chips" role="group" aria-label="toggle batch norm">
            {([true, false] as const).map((v) => (
              <button
                key={String(v)}
                type="button"
                className={`gd-chip${state.enabled === v ? ' active' : ''}`}
                onClick={() => setState((p) => ({ ...p, enabled: v }))}
                aria-pressed={state.enabled === v}
              >
                {v ? 'on' : 'off'}
              </button>
            ))}
          </div>
        </div>

        {/* Input values */}
        <div className="activation-section">
          <label className="activation-section-label">input values (batch of 8)</label>
          <div className="bn-inputs-grid">
            {state.inputs.map((val, i) => (
              <div key={i} className="bn-input-cell">
                <label className="bn-input-label" htmlFor={`bn-in-${i}`}>x{i + 1}</label>
                <input
                  id={`bn-in-${i}`}
                  type="range"
                  className="gd-slider"
                  min={-10}
                  max={10}
                  step={0.1}
                  value={val}
                  onChange={(e) => setInput(i, Number(e.target.value))}
                  aria-label={`Input ${i + 1}: ${val}`}
                />
                <span className="gd-param-val">{val.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* gamma / beta */}
        {state.enabled && (
          <>
            {([
              { key: 'gamma', label: 'scale γ', min: 0.1, max: 5, step: 0.05 },
              { key: 'beta', label: 'shift β', min: -5, max: 5, step: 0.05 },
            ] as const).map(({ key, label, min, max, step }) => (
              <div key={key} className="activation-section">
                <label className="activation-section-label" htmlFor={`bn-${key}`}>
                  {label}
                  <span className="gd-param-val">{fmtN(state[key])}</span>
                </label>
                <input
                  id={`bn-${key}`}
                  type="range"
                  className="gd-slider"
                  min={min}
                  max={max}
                  step={step}
                  value={state[key]}
                  onChange={(e) => setState((p) => ({ ...p, [key]: Number(e.target.value) }))}
                  aria-label={`${label}: ${state[key]}`}
                />
                <div className="gd-slider-range">
                  <span>{min}</span>
                  <span>{max}</span>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
