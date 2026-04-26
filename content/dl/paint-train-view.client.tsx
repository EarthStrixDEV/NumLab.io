'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import PaintCanvas from '@numlab/viz/PaintCanvas';
import LineChart from '@numlab/viz/LineChart';
import type { PaintTrainState, PaintTrainResult, PaintPoint } from './paint-train.playground';
import { trainStep, initWeights, getActivation } from './paint-train.playground';

// ─── View component ───────────────────────────────────────────────────────────

interface PaintTrainViewProps {
  state: PaintTrainState;
  result: PaintTrainResult;
  setState: (s: PaintTrainState | ((p: PaintTrainState) => PaintTrainState)) => void;
}

export function PaintTrainView({ state, result, setState }: PaintTrainViewProps) {
  const [currentClass, setCurrentClass] = useState<0 | 1>(0);
  const [lossHistory, setLossHistory] = useState<{ x: number; y: number }[]>([]);
  const rafRef = useRef<number | null>(null);
  const trainingRef = useRef(false);

  // Training loop via rAF (step pattern — never blocks UI)
  useEffect(() => {
    trainingRef.current = state.isTraining;
    if (!state.isTraining) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    function step() {
      if (!trainingRef.current) return;
      setState((p) => {
        if (!p.isTraining || p.points.length < 2) return p;
        const activ = getActivation(p.activation);
        const { weights: newW, loss } = trainStep(p.points, p.weights, p.hiddenSize, p.learningRate, activ);
        const nextEpoch = p.epoch + 1;
        // Update loss history via functional ref (avoid stale closure)
        setLossHistory((prev) => {
          const next = [...prev, { x: nextEpoch, y: loss }];
          return next.length > 200 ? next.slice(-200) : next;
        });
        return { ...p, weights: newW, epoch: nextEpoch };
      });
      rafRef.current = requestAnimationFrame(step);
    }

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [state.isTraining, setState]);

  const handlePaint = useCallback((x: number, y: number, cls: 0 | 1) => {
    setState((p) => {
      // Avoid duplicate points too close together
      const last = p.points[p.points.length - 1];
      if (last && Math.abs(last.x - x) < 0.01 && Math.abs(last.y - y) < 0.01) return p;
      if (p.points.length >= 500) return p;
      const newPoint: PaintPoint = { x, y, cls };
      return { ...p, points: [...p.points, newPoint] };
    });
  }, [setState]);

  const clearPoints = useCallback(() => {
    setState((p) => ({ ...p, points: [], epoch: 0, isTraining: false }));
    setLossHistory([]);
  }, [setState]);

  const resetWeights = useCallback(() => {
    setState((p) => {
      const newSeed = p.initSeed + 1;
      return { ...p, weights: initWeights(p.hiddenSize, newSeed), initSeed: newSeed, epoch: 0 };
    });
    setLossHistory([]);
  }, [setState]);

  const toggleTraining = useCallback(() => {
    setState((p) => ({ ...p, isTraining: !p.isTraining }));
  }, [setState]);

  const lossChartSeries = lossHistory.length > 1
    ? [{ name: 'cross-entropy loss', points: lossHistory, color: 'var(--lilac)' }]
    : [];

  return (
    <div className="paint-train-layout">
      {/* Left: canvas + loss chart */}
      <div className="paint-train-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          canvas · paint class-0 (sky) or class-1 (peach)
        </div>

        {/* Class selector */}
        <div className="paint-class-row" role="group" aria-label="select paint class">
          <button
            type="button"
            className={`paint-class-btn cls-0${currentClass === 0 ? ' active' : ''}`}
            onClick={() => setCurrentClass(0)}
            aria-pressed={currentClass === 0}
          >
            class 0
          </button>
          <button
            type="button"
            className={`paint-class-btn cls-1${currentClass === 1 ? ' active' : ''}`}
            onClick={() => setCurrentClass(1)}
            aria-pressed={currentClass === 1}
          >
            class 1
          </button>
        </div>

        <PaintCanvas
          width={280}
          height={280}
          currentClass={currentClass}
          data={state.points}
          boundary={result.boundary}
          onPaint={handlePaint}
          ariaLabel="Paint canvas — click or drag to add class-0 (sky) or class-1 (peach) data points"
        />

        {/* Loss chart */}
        {lossChartSeries.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div className="zone-label" style={{ marginBottom: 4 }}>
              <span className="zone-dot lilac" />
              loss curve
            </div>
            <LineChart
              series={lossChartSeries}
              width={280}
              height={100}
              xLabel="epoch"
              yLabel="loss"
              ariaLabel="Training loss over time"
            />
          </div>
        )}
      </div>

      {/* Right: controls */}
      <div className="paint-train-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · network &amp; training
        </div>

        {/* Train / pause */}
        <div className="activation-section">
          <label className="activation-section-label">training</label>
          <div className="paint-train-btns">
            <button
              type="button"
              className={state.isTraining ? 'btn-secondary' : 'btn-primary'}
              onClick={toggleTraining}
              disabled={state.points.length < 2}
              aria-label={state.isTraining ? 'Pause training' : 'Start training'}
            >
              {state.isTraining ? 'pause' : 'train'}
            </button>
            <button type="button" className="btn-ghost" onClick={resetWeights}
              aria-label="Reset weights (keep data)">
              reset weights
            </button>
            <button type="button" className="btn-ghost" onClick={clearPoints}
              aria-label="Clear all data points">
              clear data
            </button>
          </div>
        </div>

        {/* Hidden size */}
        <div className="activation-section">
          <label className="activation-section-label" htmlFor="pt-hidden">
            hidden neurons
            <span className="gd-param-val">{state.hiddenSize}</span>
          </label>
          <input
            id="pt-hidden"
            type="range"
            className="gd-slider"
            min={2}
            max={8}
            step={1}
            value={state.hiddenSize}
            onChange={(e) => {
              const h = Number(e.target.value);
              setState((p) => ({
                ...p,
                hiddenSize: h,
                weights: initWeights(h, p.initSeed),
                epoch: 0,
                isTraining: false,
              }));
              setLossHistory([]);
            }}
            aria-label={`Hidden neurons: ${state.hiddenSize}`}
          />
          <div className="gd-slider-range"><span>2</span><span>8</span></div>
        </div>

        {/* Activation */}
        <div className="activation-section">
          <label className="activation-section-label">activation</label>
          <div className="activation-chips" role="group" aria-label="activation function">
            {(['sigmoid', 'tanh', 'relu'] as const).map((fn) => (
              <button
                key={fn}
                type="button"
                className={`gd-chip${state.activation === fn ? ' active' : ''}`}
                onClick={() => setState((p) => ({ ...p, activation: fn }))}
                aria-pressed={state.activation === fn}
              >
                {fn}
              </button>
            ))}
          </div>
        </div>

        {/* Learning rate */}
        <div className="activation-section">
          <label className="activation-section-label" htmlFor="pt-lr">
            learning rate
            <span className="gd-param-val">{state.learningRate.toFixed(3)}</span>
          </label>
          <input
            id="pt-lr"
            type="range"
            className="gd-slider"
            min={0.001}
            max={1.0}
            step={0.001}
            value={state.learningRate}
            onChange={(e) => setState((p) => ({ ...p, learningRate: Number(e.target.value) }))}
            aria-label={`Learning rate: ${state.learningRate}`}
          />
          <div className="gd-slider-range"><span>0.001</span><span>1.0</span></div>
        </div>

        {/* Stats */}
        <div className="activation-readout">
          <div className="stat-row">
            <span className="stat-label">points</span>
            <span className="stat-val">{state.points.length}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">epoch</span>
            <span className="stat-val">{state.epoch}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">loss</span>
            <span className="stat-val">
              {result.loss > 0 ? result.loss.toFixed(4) : '—'}
            </span>
          </div>
          <div className="stat-row">
            <span className="stat-label">accuracy</span>
            <span className="stat-val">
              {result.accuracy > 0 ? `${(result.accuracy * 100).toFixed(1)}%` : '—'}
            </span>
          </div>
        </div>

        {/* Help hint */}
        {state.points.length === 0 && (
          <div className="activation-formula-card">
            <div className="activation-formula-label">how to use</div>
            <div className="activation-formula-text" style={{ fontSize: 12, lineHeight: 1.6 }}>
              Select a class, then paint dots on the canvas. Add both classes, then press train.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
