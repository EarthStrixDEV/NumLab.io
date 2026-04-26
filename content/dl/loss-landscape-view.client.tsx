'use client';

import LossSurface from '@numlab/viz/LossSurface';
import type { LossLandscapeState, LossLandscapeResult, LossPreset } from './loss-landscape.playground';
import { getLossFn } from './loss-landscape.playground';

// ─── View component ───────────────────────────────────────────────────────────

interface LossLandscapeViewProps {
  state: LossLandscapeState;
  result: LossLandscapeResult;
  setState: (s: LossLandscapeState | ((p: LossLandscapeState) => LossLandscapeState)) => void;
}

const PRESET_OPTIONS: { key: LossPreset; label: string; desc: string }[] = [
  { key: 'bowl',       label: 'bowl',       desc: 'convex, one minimum' },
  { key: 'saddle',     label: 'saddle',     desc: 'min in x, max in y' },
  { key: 'ravine',     label: 'ravine',     desc: 'elongated valley' },
  { key: 'multimodal', label: 'multimodal', desc: 'multiple local minima' },
];

function fmtN(n: number, d = 4): string {
  if (!isFinite(n)) return String(n);
  return n.toFixed(d).replace(/\.?0+$/, '') || '0';
}

export function LossLandscapeView({ state, result, setState }: LossLandscapeViewProps) {
  const lossFn = getLossFn(state.preset);
  const DOMAIN = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };

  const trailPoints = result.trail.map((p) => ({ x: p.x, y: p.y }));

  return (
    <div className="loss-layout">
      {/* Left: surface */}
      <div className="loss-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · loss surface (click to move starting point)
        </div>
        <LossSurface
          lossFn={lossFn}
          domain={DOMAIN}
          ball={{ x: state.wx, y: state.wy }}
          trail={trailPoints}
          onBallDrag={(pos) => setState((p) => ({ ...p, wx: pos.x, wy: pos.y }))}
          width={420}
          height={320}
          targetPoint={result.minimum}
          ariaLabel="2D loss landscape — click to set starting point, gradient descent trail shown"
        />
        <div className="loss-trail-legend" aria-hidden="true">
          <span className="loss-trail-dot" />
          gradient descent trail ({result.trail.length} steps)
          <span className="loss-target-legend">
            <span className="loss-target-x" /> minimum found
          </span>
        </div>
      </div>

      {/* Right: controls */}
      <div className="loss-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · surface &amp; optimizer
        </div>

        {/* Preset selector */}
        <div className="activation-section">
          <label className="activation-section-label">loss surface</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {PRESET_OPTIONS.map(({ key, label, desc }) => (
              <button
                key={key}
                type="button"
                className={`gd-chip${state.preset === key ? ' active' : ''}`}
                style={{ justifyContent: 'flex-start', textAlign: 'left', gap: 8 }}
                onClick={() => setState((p) => ({ ...p, preset: key }))}
                aria-pressed={state.preset === key}
              >
                <span style={{ fontWeight: 500 }}>{label}</span>
                <span style={{ color: 'var(--text-tertiary)', fontSize: 11 }}>
                  — {desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Learning rate */}
        <div className="activation-section">
          <label className="activation-section-label" htmlFor="loss-lr">
            learning rate
            <span className="gd-param-val">{state.learningRate.toFixed(3)}</span>
          </label>
          <input
            id="loss-lr"
            type="range"
            className="gd-slider"
            min={0.001}
            max={1.0}
            step={0.001}
            value={state.learningRate}
            onChange={(e) => setState((p) => ({ ...p, learningRate: Number(e.target.value) }))}
            aria-label={`learning rate: ${state.learningRate}`}
          />
          <div className="gd-slider-range"><span>0.001</span><span>1.0</span></div>
        </div>

        {/* Steps */}
        <div className="activation-section">
          <label className="activation-section-label" htmlFor="loss-steps">
            steps
            <span className="gd-param-val">{state.steps}</span>
          </label>
          <input
            id="loss-steps"
            type="range"
            className="gd-slider"
            min={1}
            max={50}
            step={1}
            value={state.steps}
            onChange={(e) => setState((p) => ({ ...p, steps: Number(e.target.value) }))}
            aria-label={`steps: ${state.steps}`}
          />
          <div className="gd-slider-range"><span>1</span><span>50</span></div>
        </div>

        {/* Stats */}
        <div className="activation-readout">
          <div className="stat-row">
            <span className="stat-label">current loss</span>
            <span className="stat-val">{fmtN(result.currentLoss)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">grad x</span>
            <span className="stat-val">{fmtN(result.gradX)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">grad y</span>
            <span className="stat-val">{fmtN(result.gradY)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">min loss reached</span>
            <span className="stat-val">{fmtN(result.minimum.loss)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
