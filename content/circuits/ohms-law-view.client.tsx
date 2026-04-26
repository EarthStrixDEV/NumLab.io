'use client';

import React from 'react';
import CircuitCanvas from '@numlab/viz/CircuitCanvas';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type SolveFor = 'V' | 'I' | 'R';

type OhmsState = {
  solveFor: SolveFor;
  V: number;
  I: number;
  R: number;
};

type OhmsResult = {
  V: number;
  I: number;
  R: number;
  P: number;
};

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS: { label: string; V: number; I: number; R: number }[] = [
  { label: 'LED circuit',    V: 3.3,  I: 0.02,  R: 165 },
  { label: 'Phone charger',  V: 5,    I: 1,      R: 5 },
  { label: 'Appliance',      V: 120,  I: 10,     R: 12 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtPower(P: number): string {
  if (!isFinite(P)) return '--';
  if (P >= 1000) return `${(P / 1000).toPrecision(3)} kW`;
  if (P < 1) return `${(P * 1000).toPrecision(3)} mW`;
  return `${P.toPrecision(3)} W`;
}

function fmtNum(n: number, digits = 4): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  const s = n.toPrecision(digits);
  return s.replace(/\.?0+$/, '');
}

// ─── NumericField sub-component ───────────────────────────────────────────────

function NumericField({
  label,
  unit,
  value,
  disabled,
  computed,
  onChange,
  min = 0,
  step = 0.1,
}: {
  label: string;
  unit: string;
  value: number;
  disabled: boolean;
  computed: boolean;
  onChange: (v: number) => void;
  min?: number;
  step?: number;
}) {
  return (
    <div className={`ohms-field${computed ? ' ohms-field-computed' : ''}`}>
      <span className="ohms-field-label">
        {label}
        <span className="ohms-field-unit">{unit}</span>
      </span>
      <input
        type="number"
        className="ohms-field-input"
        value={disabled ? fmtNum(value) : value}
        disabled={disabled}
        min={min}
        step={step}
        aria-label={`${label} in ${unit}`}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          if (isFinite(v)) onChange(v);
        }}
      />
      {computed && (
        <span className="ohms-field-computed-badge">auto</span>
      )}
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function OhmsLawView({
  ctx,
}: {
  ctx: RenderContext<OhmsState, OhmsResult>;
}) {
  const { state, result, setState } = ctx;

  return (
    <div className="ohms-layout">
      {/* ── Solve-for chips ─── */}
      <div className="ohms-section">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · solve for
        </div>
        <div className="ohms-chip-row" role="radiogroup" aria-label="solve for">
          {(['V', 'I', 'R'] as SolveFor[]).map((field) => (
            <button
              key={field}
              type="button"
              role="radio"
              aria-checked={state.solveFor === field}
              className={`ohms-chip${state.solveFor === field ? ' ohms-chip-active' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, solveFor: field }))}
            >
              solve for {field}
            </button>
          ))}
        </div>
      </div>

      {/* ── Numeric inputs ─── */}
      <div className="ohms-section">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · values
        </div>
        <div className="ohms-fields">
          <NumericField
            label="V"
            unit="V"
            value={result.V}
            disabled={state.solveFor === 'V'}
            computed={state.solveFor === 'V'}
            step={0.1}
            onChange={(v) => setState((prev) => ({ ...prev, V: v }))}
          />
          <NumericField
            label="I"
            unit="A"
            value={result.I}
            disabled={state.solveFor === 'I'}
            computed={state.solveFor === 'I'}
            step={0.001}
            min={0}
            onChange={(v) => setState((prev) => ({ ...prev, I: v }))}
          />
          <NumericField
            label="R"
            unit="&#937;"
            value={result.R}
            disabled={state.solveFor === 'R'}
            computed={state.solveFor === 'R'}
            step={1}
            min={0}
            onChange={(v) => setState((prev) => ({ ...prev, R: v }))}
          />
        </div>
      </div>

      {/* ── Circuit diagram ─── */}
      <div className="ohms-section">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · circuit diagram
        </div>
        <div className="ohms-circuit-wrap">
          <CircuitCanvas
            voltage={result.V}
            current={result.I}
            resistance={result.R}
            computedField={state.solveFor}
            width={360}
            height={200}
          />
        </div>
      </div>

      {/* ── Power panel ─── */}
      <div className="ohms-section">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · power
        </div>
        <div className="ohms-power-panel">
          <div className="ohms-power-formula">P = V &times; I</div>
          <div className="ohms-power-value">{fmtPower(result.P)}</div>
        </div>
      </div>

      {/* ── Presets ─── */}
      <div className="ohms-section">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · presets
        </div>
        <div className="ohms-preset-row">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="ohms-preset-btn"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  V: p.V,
                  I: p.I,
                  R: p.R,
                }))
              }
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
