'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import type { BackpropState, BackpropResult, BackpropPhase } from './backprop.playground';

// ─── Network SVG diagram ──────────────────────────────────────────────────────

interface NeuralNode {
  id: string;
  cx: number;
  cy: number;
  label: string;
  value?: number;
  gradient?: number;
  type: 'input' | 'hidden' | 'output';
}

interface NeuralEdge {
  from: string;
  to: string;
  weight: number;
  gradient?: number;
  weightIdx: number;
}

function BackpropDiagram({
  state,
  result,
}: {
  state: BackpropState;
  result: BackpropResult;
}) {
  const W = 400;
  const H = 240;
  const R = 22;

  const { activations } = result;
  const { phase } = state;
  const showForward = phase === 'forward' || phase === 'backward' || phase === 'update';
  const showBackward = phase === 'backward' || phase === 'update';

  const nodes: NeuralNode[] = [
    { id: 'x1',  cx: 48,  cy: 70,  label: 'x₁', value: activations.x1,  type: 'input' },
    { id: 'x2',  cx: 48,  cy: 170, label: 'x₂', value: activations.x2,  type: 'input' },
    { id: 'h1',  cx: 190, cy: 70,  label: 'h₁', value: activations.h1,  type: 'hidden' },
    { id: 'h2',  cx: 190, cy: 170, label: 'h₂', value: activations.h2,  type: 'hidden' },
    { id: 'out', cx: 352, cy: 120, label: 'out', value: activations.out, type: 'output' },
  ];

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const edges: NeuralEdge[] = [
    { from: 'x1', to: 'h1', weight: state.weights[0], gradient: result.gradients?.dW[0], weightIdx: 0 },
    { from: 'x2', to: 'h1', weight: state.weights[1], gradient: result.gradients?.dW[1], weightIdx: 1 },
    { from: 'x1', to: 'h2', weight: state.weights[2], gradient: result.gradients?.dW[2], weightIdx: 2 },
    { from: 'x2', to: 'h2', weight: state.weights[3], gradient: result.gradients?.dW[3], weightIdx: 3 },
    { from: 'h1', to: 'out', weight: state.weights[4], gradient: result.gradients?.dW[4], weightIdx: 4 },
    { from: 'h2', to: 'out', weight: state.weights[5], gradient: result.gradients?.dW[5], weightIdx: 5 },
  ];

  function fmtSmall(n: number): string {
    if (!isFinite(n)) return '?';
    return Math.abs(n) < 0.001 ? n.toExponential(1) : n.toFixed(3);
  }

  const nodeColor = (n: NeuralNode) => {
    if (n.type === 'input') return 'var(--sky)';
    if (n.type === 'hidden') return 'var(--lilac)';
    return 'var(--sage)';
  };

  const nodeBg = (n: NeuralNode) => {
    if (n.type === 'input') return 'var(--sky-bg)';
    if (n.type === 'hidden') return 'var(--lilac-bg)';
    return 'var(--sage-bg)';
  };

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Neural network backpropagation diagram"
      style={{ display: 'block', maxWidth: '100%' }}
    >
      {/* Edges */}
      {edges.map((e) => {
        const a = nodeMap[e.from];
        const b = nodeMap[e.to];
        if (!a || !b) return null;
        const isBackward = showBackward && e.gradient !== undefined;
        const fwdColor = e.weight > 0 ? 'var(--sky)' : 'var(--peach)';
        const bwdColor = (e.gradient ?? 0) < 0 ? 'var(--sage)' : 'var(--peach)';

        return (
          <g key={`${e.from}-${e.to}`} aria-label={`weight ${e.weightIdx}: ${e.weight.toFixed(2)}`}>
            {/* Forward edge */}
            <line
              x1={a.cx + R} y1={a.cy}
              x2={b.cx - R} y2={b.cy}
              stroke={showForward ? fwdColor : 'var(--border)'}
              strokeWidth={showForward ? Math.abs(e.weight) * 2 + 1 : 1.5}
              strokeOpacity={showForward ? 0.6 : 0.3}
            />
            {/* Backward arrow (gradient) */}
            {isBackward && (
              <line
                x1={b.cx - R} y1={b.cy + 4}
                x2={a.cx + R} y2={a.cy + 4}
                stroke={bwdColor}
                strokeWidth={1.5}
                strokeDasharray="4 2"
                strokeOpacity={0.8}
              />
            )}
            {/* Weight label */}
            <text
              x={(a.cx + b.cx) / 2}
              y={(a.cy + b.cy) / 2 - 6}
              textAnchor="middle"
              fontSize={9}
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
            >
              w={e.weight.toFixed(2)}
            </text>
            {/* Gradient label */}
            {isBackward && e.gradient !== undefined && (
              <text
                x={(a.cx + b.cx) / 2}
                y={(a.cy + b.cy) / 2 + 14}
                textAnchor="middle"
                fontSize={9}
                fill={bwdColor}
                fontFamily="var(--font-mono)"
              >
                ∂={fmtSmall(e.gradient)}
              </text>
            )}
          </g>
        );
      })}

      {/* Nodes */}
      {nodes.map((n) => (
        <g key={n.id} aria-label={`${n.label}: ${n.value?.toFixed(3)}`}>
          <circle
            cx={n.cx} cy={n.cy} r={R}
            fill={nodeBg(n)}
            stroke={nodeColor(n)}
            strokeWidth={2}
          />
          <text
            x={n.cx} y={n.cy - 4}
            textAnchor="middle"
            fontSize={10}
            fill={nodeColor(n)}
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            {n.label}
          </text>
          {showForward && n.value !== undefined && (
            <text
              x={n.cx} y={n.cy + 10}
              textAnchor="middle"
              fontSize={9}
              fill="var(--text-secondary)"
              fontFamily="var(--font-mono)"
            >
              {n.value.toFixed(2)}
            </text>
          )}
        </g>
      ))}

      {/* Target + Loss */}
      {showForward && (
        <g aria-label={`target: ${state.target.toFixed(2)}, loss: ${result.loss.toFixed(4)}`}>
          <text x={352} y={160} textAnchor="middle" fontSize={10}
            fill="var(--peach)"
            fontFamily="var(--font-mono)">
            target={state.target.toFixed(2)}
          </text>
          <text x={352} y={175} textAnchor="middle" fontSize={10}
            fill="var(--peach)"
            fontFamily="var(--font-mono)">
            loss={result.loss.toFixed(4)}
          </text>
        </g>
      )}

      {/* Phase labels */}
      {showForward && (
        <text x={W / 2} y={H - 4} textAnchor="middle" fontSize={9}
          fill="var(--text-tertiary)"
          fontFamily="var(--font-mono)">
          {showBackward
            ? '← backward (gradients, dashed peach/sage)'
            : '→ forward (activations, solid blue/lilac)'}
        </text>
      )}
    </svg>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

interface BackpropViewProps {
  state: BackpropState;
  result: BackpropResult;
  setState: (s: BackpropState | ((p: BackpropState) => BackpropState)) => void;
}

const PHASE_ORDER: BackpropPhase[] = ['idle', 'forward', 'backward', 'update'];

function fmtN(n: number, d = 4): string {
  if (!isFinite(n)) return String(n);
  return n.toFixed(d).replace(/\.?0+$/, '') || '0';
}

export function BackpropView({ state, result, setState }: BackpropViewProps) {
  // Auto-advance phases with animation
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const advance = useCallback(() => {
    setState((p) => {
      const idx = PHASE_ORDER.indexOf(p.phase);
      const next = PHASE_ORDER[(idx + 1) % PHASE_ORDER.length];
      // If going back to idle, apply updated weights
      if (next === 'idle' && p.phase === 'update' && result.updatedWeights) {
        return { ...p, phase: next, weights: result.updatedWeights };
      }
      return { ...p, phase: next };
    });
  }, [setState, result.updatedWeights]);

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }
    timerRef.current = setTimeout(() => {
      setState((p) => {
        const idx = PHASE_ORDER.indexOf(p.phase);
        const next = PHASE_ORDER[(idx + 1) % PHASE_ORDER.length];
        if (next === 'idle') {
          setIsPlaying(false);
          if (result.updatedWeights) return { ...p, phase: next, weights: result.updatedWeights };
        }
        return { ...p, phase: next };
      });
    }, 1200);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [isPlaying, state.phase, setState, result.updatedWeights]);

  function reset() {
    setIsPlaying(false);
    setState((p) => ({ ...p, phase: 'idle' }));
  }

  return (
    <div className="backprop-layout">
      {/* Left: network diagram */}
      <div className="backprop-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · network ({state.phase})
        </div>

        <BackpropDiagram state={state} result={result} />

        {/* Phase stepper */}
        <div className="backprop-phase-controls">
          <button
            type="button"
            className="btn-primary"
            onClick={advance}
            aria-label={`Advance to next phase (current: ${state.phase})`}
          >
            {state.phase === 'idle' ? 'forward pass' :
             state.phase === 'forward' ? 'backward pass' :
             state.phase === 'backward' ? 'apply update' :
             'reset'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => { setIsPlaying((p) => !p); }}
            aria-label={isPlaying ? 'Pause auto-play' : 'Auto-play all phases'}
          >
            {isPlaying ? 'pause' : 'auto-play'}
          </button>
          <button type="button" className="btn-ghost" onClick={reset} aria-label="Reset">
            reset
          </button>
        </div>

        {/* Stats */}
        <div className="activation-readout">
          <div className="stat-row">
            <span className="stat-label">output</span>
            <span className="stat-val">{fmtN(result.activations.out)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">target</span>
            <span className="stat-val">{fmtN(state.target)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">loss</span>
            <span className="stat-val">{fmtN(result.loss)}</span>
          </div>
        </div>
      </div>

      {/* Right: controls */}
      <div className="backprop-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Loss fn */}
        <div className="activation-section">
          <label className="activation-section-label">loss function</label>
          <div className="activation-chips" role="group" aria-label="loss function">
            {(['mse', 'cross_entropy'] as const).map((fn) => (
              <button key={fn} type="button"
                className={`gd-chip${state.lossFn === fn ? ' active' : ''}`}
                onClick={() => setState((p) => ({ ...p, lossFn: fn }))}
                aria-pressed={state.lossFn === fn}>
                {fn === 'mse' ? 'MSE' : 'cross-entropy'}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
        {([
          { key: 'x1', label: 'input x₁', min: 0, max: 1, step: 0.05 },
          { key: 'x2', label: 'input x₂', min: 0, max: 1, step: 0.05 },
          { key: 'target', label: 'target', min: 0, max: 1, step: 0.05 },
          { key: 'learningRate', label: 'learning rate', min: 0.01, max: 2.0, step: 0.01 },
        ] as const).map(({ key, label, min, max, step }) => (
          <div key={key} className="activation-section">
            <label className="activation-section-label" htmlFor={`bp-${key}`}>
              {label}
              <span className="gd-param-val">{fmtN(state[key], 2)}</span>
            </label>
            <input
              id={`bp-${key}`}
              type="range"
              className="gd-slider"
              min={min}
              max={max}
              step={step}
              value={state[key]}
              onChange={(e) =>
                setState((p) => ({ ...p, [key]: Number(e.target.value), phase: 'idle' }))
              }
              aria-label={`${label}: ${state[key]}`}
            />
            <div className="gd-slider-range"><span>{min}</span><span>{max}</span></div>
          </div>
        ))}

        {/* Gradient display (backward phase) */}
        {result.gradients && (
          <div className="activation-readout">
            <div className="stat-row">
              <span className="stat-label">∂L/∂out</span>
              <span className="stat-val">{fmtN(result.gradients.dOut)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">∂L/∂h₁</span>
              <span className="stat-val">{fmtN(result.gradients.dH1)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">∂L/∂h₂</span>
              <span className="stat-val">{fmtN(result.gradients.dH2)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
