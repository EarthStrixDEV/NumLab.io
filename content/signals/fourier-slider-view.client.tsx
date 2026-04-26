'use client';

import React, { useCallback } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type Harmonic = {
  amplitude: number;
  phase: number;
  enabled: boolean;
};

type FourierState = {
  harmonics: [Harmonic, Harmonic, Harmonic, Harmonic, Harmonic];
  preset: string;
};

type WavePoint = { x: number; y: number };

type FourierResult = {
  outputWave: WavePoint[];
  harmonicWaves: WavePoint[][];
  maxAmplitude: number;
};

// ─── Preset definitions ───────────────────────────────────────────────────────

type PresetHarmonic = { amplitude: number; phase: number; enabled: boolean };

const PRESETS: { label: string; key: string; harmonics: [PresetHarmonic, PresetHarmonic, PresetHarmonic, PresetHarmonic, PresetHarmonic] }[] = [
  {
    label: 'Square',
    key: 'square',
    harmonics: [
      { amplitude: 1,    phase: 0, enabled: true },
      { amplitude: 0,    phase: 0, enabled: true },
      { amplitude: 0.33, phase: 0, enabled: true },
      { amplitude: 0,    phase: 0, enabled: true },
      { amplitude: 0.2,  phase: 0, enabled: true },
    ],
  },
  {
    label: 'Sawtooth',
    key: 'sawtooth',
    harmonics: [
      { amplitude: 1,    phase: 0, enabled: true },
      { amplitude: 0.5,  phase: 0, enabled: true },
      { amplitude: 0.33, phase: 0, enabled: true },
      { amplitude: 0.25, phase: 0, enabled: true },
      { amplitude: 0.2,  phase: 0, enabled: true },
    ],
  },
  {
    label: 'Triangle',
    key: 'triangle',
    harmonics: [
      { amplitude: 1,    phase: 0,           enabled: true },
      { amplitude: 0,    phase: 0,           enabled: true },
      { amplitude: 0.11, phase: Math.PI,     enabled: true },
      { amplitude: 0,    phase: 0,           enabled: true },
      { amplitude: 0.04, phase: 0,           enabled: true },
    ],
  },
  {
    label: 'Sine only',
    key: 'sine',
    harmonics: [
      { amplitude: 1, phase: 0, enabled: true },
      { amplitude: 0, phase: 0, enabled: true },
      { amplitude: 0, phase: 0, enabled: true },
      { amplitude: 0, phase: 0, enabled: true },
      { amplitude: 0, phase: 0, enabled: true },
    ],
  },
];

// ─── Harmonic colors ──────────────────────────────────────────────────────────

const HARMONIC_COLORS = [
  'var(--sky)',
  'var(--peach)',
  'var(--sage)',
  'var(--lilac)',
  'var(--gold)',
];

// ─── SVG Wave Plot ────────────────────────────────────────────────────────────

const PLOT_W = 480;
const PLOT_H = 180;
const PAD_X = 32;
const PAD_Y = 16;

function buildSvgPath(points: WavePoint[], maxAmp: number): string {
  const innerW = PLOT_W - PAD_X * 2;
  const innerH = PLOT_H - PAD_Y * 2;
  const scaleX = innerW / (Math.PI * 2);
  const scaleY = innerH / 2 / Math.max(maxAmp, 0.1);
  const midY = PAD_Y + innerH / 2;

  let d = '';
  points.forEach((p, i) => {
    const sx = PAD_X + p.x * scaleX;
    const sy = midY - p.y * scaleY;
    d += i === 0 ? `M${sx.toFixed(1)},${sy.toFixed(1)}` : `L${sx.toFixed(1)},${sy.toFixed(1)}`;
  });
  return d;
}

interface WavePlotProps {
  outputWave: WavePoint[];
  harmonicWaves: WavePoint[][];
  harmonics: Harmonic[];
  maxAmplitude: number;
}

function WavePlot({ outputWave, harmonicWaves, harmonics, maxAmplitude }: WavePlotProps) {
  const innerH = PLOT_H - PAD_Y * 2;
  const midY = PAD_Y + innerH / 2;
  const innerW = PLOT_W - PAD_X * 2;

  return (
    <svg
      width={PLOT_W}
      height={PLOT_H}
      viewBox={`0 0 ${PLOT_W} ${PLOT_H}`}
      role="img"
      aria-label="Waveform output — sum of selected harmonics"
      className="fourier-wave-svg"
    >
      {/* Background */}
      <rect x={PAD_X} y={PAD_Y} width={innerW} height={innerH} className="fp-bg" aria-hidden="true" />

      {/* Zero line */}
      <line x1={PAD_X} y1={midY} x2={PAD_X + innerW} y2={midY} className="fourier-zero-line" aria-hidden="true" />

      {/* Period markers */}
      <line x1={PAD_X} y1={PAD_Y} x2={PAD_X} y2={PAD_Y + innerH} className="fourier-period-mark" aria-hidden="true" />
      <line x1={PAD_X + innerW} y1={PAD_Y} x2={PAD_X + innerW} y2={PAD_Y + innerH} className="fourier-period-mark" aria-hidden="true" />
      <text x={PAD_X} y={PAD_Y + innerH + 14} className="fourier-axis-label" aria-hidden="true">0</text>
      <text x={PAD_X + innerW} y={PAD_Y + innerH + 14} className="fourier-axis-label" textAnchor="end" aria-hidden="true">2&pi;</text>

      {/* Individual harmonics (faint) */}
      {harmonicWaves.map((wave, i) => {
        if (!harmonics[i].enabled || harmonics[i].amplitude < 0.01) return null;
        const d = buildSvgPath(wave, maxAmplitude);
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={HARMONIC_COLORS[i]}
            strokeWidth={1}
            strokeDasharray="4 3"
            opacity={0.35}
            aria-hidden="true"
          />
        );
      })}

      {/* Output wave (bold) */}
      {outputWave.length > 0 && (
        <path
          d={buildSvgPath(outputWave, maxAmplitude)}
          fill="none"
          stroke="var(--text)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-label="Sum of all enabled harmonics"
        />
      )}
    </svg>
  );
}

// ─── Frequency spectrum bar chart ─────────────────────────────────────────────

function SpectrumBars({ harmonics }: { harmonics: Harmonic[] }) {
  const maxAmp = Math.max(...harmonics.map((h) => (h.enabled ? h.amplitude : 0)), 0.01);
  const barW = 28;
  const barH = 60;

  return (
    <svg
      width={harmonics.length * (barW + 8) + 16}
      height={barH + 24}
      role="img"
      aria-label="Amplitude spectrum of harmonics"
      className="fourier-spectrum-svg"
    >
      {harmonics.map((h, i) => {
        const amp = h.enabled ? h.amplitude : 0;
        const filled = (amp / maxAmp) * barH;
        const x = 8 + i * (barW + 8);
        return (
          <g key={i}>
            <rect
              x={x}
              y={barH - filled}
              width={barW}
              height={filled}
              fill={HARMONIC_COLORS[i]}
              opacity={h.enabled ? 0.8 : 0.2}
              rx={4}
              aria-label={`Harmonic ${i + 1}: amplitude ${amp.toFixed(2)}`}
            />
            <rect
              x={x}
              y={0}
              width={barW}
              height={barH}
              fill="none"
              stroke="var(--border)"
              rx={4}
              aria-hidden="true"
            />
            <text
              x={x + barW / 2}
              y={barH + 16}
              textAnchor="middle"
              className="fourier-axis-label"
              aria-hidden="true"
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ─── Harmonic control row ─────────────────────────────────────────────────────

interface HarmonicControlProps {
  index: number;
  harmonic: Harmonic;
  color: string;
  onChange: (h: Harmonic) => void;
}

function HarmonicControl({ index, harmonic, color, onChange }: HarmonicControlProps) {
  return (
    <div className="fourier-harmonic-row" aria-label={`Harmonic ${index + 1} controls`}>
      {/* Toggle */}
      <button
        type="button"
        className={`fourier-harmonic-toggle${harmonic.enabled ? ' enabled' : ''}`}
        style={harmonic.enabled ? { borderColor: color, color } : {}}
        onClick={() => onChange({ ...harmonic, enabled: !harmonic.enabled })}
        aria-pressed={harmonic.enabled}
        aria-label={`${harmonic.enabled ? 'Disable' : 'Enable'} harmonic ${index + 1}`}
      >
        {index + 1}
      </button>

      {/* Amplitude slider */}
      <div className="fourier-slider-group">
        <span className="fourier-slider-label">amp</span>
        <input
          type="range"
          className="fourier-slider fourier-slider-amp"
          min={0}
          max={1}
          step={0.01}
          value={harmonic.amplitude}
          disabled={!harmonic.enabled}
          style={{ '--accent': color } as React.CSSProperties}
          onChange={(e) => onChange({ ...harmonic, amplitude: parseFloat(e.target.value) })}
          aria-label={`Harmonic ${index + 1} amplitude`}
        />
        <span className="fourier-slider-val">{harmonic.amplitude.toFixed(2)}</span>
      </div>

      {/* Phase slider */}
      <div className="fourier-slider-group">
        <span className="fourier-slider-label">phase</span>
        <input
          type="range"
          className="fourier-slider fourier-slider-phase"
          min={0}
          max={6.28}
          step={0.01}
          value={harmonic.phase}
          disabled={!harmonic.enabled}
          style={{ '--accent': color } as React.CSSProperties}
          onChange={(e) => onChange({ ...harmonic, phase: parseFloat(e.target.value) })}
          aria-label={`Harmonic ${index + 1} phase`}
        />
        <span className="fourier-slider-val">{harmonic.phase.toFixed(2)}</span>
      </div>
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function FourierSliderView({
  ctx,
}: {
  ctx: RenderContext<FourierState, FourierResult>;
}) {
  const { state, result, setState } = ctx;

  const updateHarmonic = useCallback(
    (i: number, h: Harmonic) => {
      setState((prev) => {
        const next = [...prev.harmonics] as typeof prev.harmonics;
        next[i] = h;
        return { ...prev, harmonics: next, preset: 'custom' };
      });
    },
    [setState]
  );

  return (
    <div className="fourier-layout">
      {/* ── Input zone ─────────────────────────────── */}
      <div className="fourier-input-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · harmonics
        </div>

        {/* Presets */}
        <div className="fourier-presets" role="group" aria-label="waveform presets">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`fourier-preset-btn${state.preset === p.key ? ' active' : ''}`}
              onClick={() =>
                setState({ harmonics: p.harmonics as FourierState['harmonics'], preset: p.key })
              }
              aria-pressed={state.preset === p.key}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Harmonic sliders */}
        <div className="fourier-controls">
          {state.harmonics.map((h, i) => (
            <HarmonicControl
              key={i}
              index={i}
              harmonic={h}
              color={HARMONIC_COLORS[i]}
              onChange={(next) => updateHarmonic(i, next)}
            />
          ))}
        </div>

        {/* Frequency spectrum */}
        <div className="fourier-spectrum-area">
          <span className="fourier-spectrum-title">amplitude spectrum</span>
          <SpectrumBars harmonics={state.harmonics} />
        </div>
      </div>

      {/* ── Output zone ────────────────────────────── */}
      <div className="fourier-output-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · composite waveform
        </div>

        <WavePlot
          outputWave={result.outputWave}
          harmonicWaves={result.harmonicWaves}
          harmonics={state.harmonics}
          maxAmplitude={result.maxAmplitude}
        />

        <div className="fourier-legend" aria-label="color legend">
          {state.harmonics.map((h, i) => (
            <span key={i} className={`fourier-legend-item${h.enabled ? '' : ' disabled'}`}>
              <span
                className="fourier-legend-swatch"
                style={{ background: HARMONIC_COLORS[i] }}
              />
              n={i + 1}
            </span>
          ))}
          <span className="fourier-legend-item">
            <span className="fourier-legend-swatch" style={{ background: 'var(--text)', borderRadius: 1 }} />
            sum
          </span>
        </div>
      </div>

      <style>{`
        .fourier-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .fourier-input-zone, .fourier-output-zone {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .fourier-presets {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .fourier-preset-btn {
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
        .fourier-preset-btn:hover {
          border-color: var(--border-strong);
          color: var(--text);
        }
        .fourier-preset-btn.active {
          background: var(--sky-bg);
          border-color: var(--sky);
          color: var(--text);
        }
        .fourier-controls {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .fourier-harmonic-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .fourier-harmonic-toggle {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 2px solid var(--border);
          background: var(--surface-2);
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 600;
          color: var(--text-tertiary);
          cursor: pointer;
          flex-shrink: 0;
          transition: border-color var(--duration-fast), color var(--duration-fast);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .fourier-harmonic-toggle.enabled {
          background: transparent;
        }
        .fourier-slider-group {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .fourier-slider-label {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-tertiary);
          width: 28px;
        }
        .fourier-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 120px;
          height: 4px;
          border-radius: 2px;
          background: var(--border);
          outline: none;
          cursor: pointer;
        }
        .fourier-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--accent, var(--sky));
          cursor: pointer;
        }
        .fourier-slider:disabled {
          opacity: 0.3;
          cursor: default;
        }
        .fourier-slider-val {
          font-family: var(--font-mono);
          font-size: 11px;
          font-variant-numeric: tabular-nums;
          color: var(--text-secondary);
          width: 36px;
          text-align: right;
        }
        .fourier-spectrum-area {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .fourier-spectrum-title {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .fourier-wave-svg {
          display: block;
        }
        .fourier-zero-line {
          stroke: var(--border-strong);
          stroke-width: 1;
        }
        .fourier-period-mark {
          stroke: var(--border);
          stroke-width: 1;
          stroke-dasharray: 3 3;
        }
        .fourier-axis-label {
          font-family: var(--font-mono);
          font-size: 10px;
          fill: var(--text-tertiary);
        }
        .fourier-spectrum-svg {
          display: block;
        }
        .fourier-legend {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        .fourier-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-secondary);
        }
        .fourier-legend-item.disabled {
          opacity: 0.4;
        }
        .fourier-legend-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
