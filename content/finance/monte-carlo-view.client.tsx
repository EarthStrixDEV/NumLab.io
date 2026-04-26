'use client';

import React, { useMemo } from 'react';
import type { RenderContext } from '@numlab/playground';
import type { MonteCarloState, MonteCarloResult } from './monte-carlo.playground';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtUSD(n: number): string {
  if (!isFinite(n) || isNaN(n)) return '--';
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000)     return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
}

// ─── Spaghetti + Band Chart SVG ───────────────────────────────────────────────

interface SpaghettiChartProps {
  result: MonteCarloResult;
  years: number;
}

function SpaghettiChart({ result, years }: SpaghettiChartProps) {
  const W = 500;
  const H = 300;
  const PAD = { top: 24, right: 20, bottom: 48, left: 64 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const nMonths = years * 12;

  // Y range: 0 to max of p90 final value (with some headroom)
  const yMax = Math.max(result.p90[nMonths] * 1.05, result.initialValue * 2);
  const yMin = 0;

  const toX = (month: number) => PAD.left + (month / nMonths) * innerW;
  const toY = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * innerH;

  // X axis ticks (years)
  const xTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let y = 0; y <= years; y++) ticks.push(y * 12);
    return ticks;
  }, [years]);

  // Y ticks
  const yStep = yMax > 100000 ? 50000 : yMax > 20000 ? 10000 : 5000;
  const yTicks: number[] = [];
  for (let v = 0; v <= yMax; v += yStep) yTicks.push(v);

  // Percentile band (filled area between p10 and p90)
  const bandTop = result.p90.map((v, i) => ({ x: toX(i), y: toY(v) }));
  const bandBot = result.p10.map((v, i) => ({ x: toX(i), y: toY(v) })).reverse();
  const bandPath = [
    ...bandTop.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    ...bandBot.map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    'Z',
  ].join(' ');

  // Spaghetti paths (20 sample paths, very low opacity)
  const spagPaths = result.samplePaths.map((path) =>
    path.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ')
  );

  // Median and percentile lines
  const linePath = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');

  // Initial value reference line
  const refY = toY(result.initialValue);

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label="Monte Carlo simulation paths with percentile bands"
      style={{ overflow: 'visible' }}
    >
      {/* Grid */}
      {yTicks.map((v, i) => (
        <line key={i} x1={PAD.left} x2={PAD.left + innerW} y1={toY(v)} y2={toY(v)} className="line-chart-grid" />
      ))}

      {/* Axes */}
      <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={PAD.top + innerH} className="line-chart-axis" />
      <line x1={PAD.left} x2={PAD.left + innerW} y1={PAD.top + innerH} y2={PAD.top + innerH} className="line-chart-axis" />

      {/* Tick labels */}
      {xTicks.map((m, i) => (
        <text key={i} x={toX(m)} y={PAD.top + innerH + 16} textAnchor="middle" className="line-chart-tick-label">
          {m / 12}yr
        </text>
      ))}
      {yTicks.map((v, i) => (
        <text key={i} x={PAD.left - 8} y={toY(v) + 4} textAnchor="end" className="line-chart-tick-label">
          {fmtUSD(v)}
        </text>
      ))}

      {/* Axis labels */}
      <text x={PAD.left + innerW / 2} y={H - 4} textAnchor="middle" className="line-chart-axis-label">
        Time (years)
      </text>
      <text
        x={16}
        y={PAD.top + innerH / 2}
        textAnchor="middle"
        className="line-chart-axis-label"
        transform={`rotate(-90, 16, ${PAD.top + innerH / 2})`}
      >
        Portfolio Value ($)
      </text>

      {/* P10-P90 band */}
      <path d={bandPath} fill="var(--gold)" opacity={0.12} />

      {/* Spaghetti paths */}
      {spagPaths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="var(--gold)" strokeWidth={0.6} opacity={0.25} />
      ))}

      {/* Initial value reference */}
      <line
        x1={PAD.left}
        x2={PAD.left + innerW}
        y1={refY}
        y2={refY}
        stroke="var(--text-tertiary)"
        strokeWidth={1}
        strokeDasharray="4 3"
      />

      {/* P10 line */}
      <path d={linePath(result.p10)} fill="none" stroke="var(--peach)" strokeWidth={1.5} strokeDasharray="5 2" />

      {/* P90 line */}
      <path d={linePath(result.p90)} fill="none" stroke="var(--sage)" strokeWidth={1.5} strokeDasharray="5 2" />

      {/* Median line */}
      <path d={linePath(result.p50)} fill="none" stroke="var(--gold)" strokeWidth={2.5} />

      {/* Legend */}
      <g transform={`translate(${PAD.left + 8}, ${PAD.top + 8})`}>
        <line x1={0} x2={16} y1={6} y2={6} stroke="var(--gold)" strokeWidth={2.5} />
        <text x={20} y={10} className="line-chart-legend-text">P50 (median)</text>
        <g transform="translate(110, 0)">
          <line x1={0} x2={16} y1={6} y2={6} stroke="var(--sage)" strokeWidth={1.5} strokeDasharray="5 2" />
          <text x={20} y={10} className="line-chart-legend-text">P90</text>
        </g>
        <g transform="translate(160, 0)">
          <line x1={0} x2={16} y1={6} y2={6} stroke="var(--peach)" strokeWidth={1.5} strokeDasharray="5 2" />
          <text x={20} y={10} className="line-chart-legend-text">P10</text>
        </g>
      </g>
    </svg>
  );
}

// ─── Distribution Histogram SVG ───────────────────────────────────────────────

interface HistogramProps {
  values: number[];
  initialValue: number;
}

function FinalValueHistogram({ values, initialValue }: HistogramProps) {
  const W = 240;
  const H = 160;
  const PAD = { top: 12, right: 16, bottom: 32, left: 8 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const sorted = [...values].sort((a, b) => a - b);
  const minV = sorted[0];
  const maxV = sorted[sorted.length - 1];
  const N_BINS = 20;
  const binWidth = (maxV - minV) / N_BINS;

  const bins: number[] = Array(N_BINS).fill(0);
  for (const v of values) {
    const idx = Math.min(Math.floor((v - minV) / binWidth), N_BINS - 1);
    bins[idx]++;
  }
  const maxCount = Math.max(...bins, 1);

  const toX = (i: number) => PAD.left + (i / N_BINS) * innerW;
  const toH = (count: number) => (count / maxCount) * innerH;

  const doubleX = PAD.left + ((initialValue * 2 - minV) / (maxV - minV)) * innerW;
  const initX   = PAD.left + ((initialValue - minV) / (maxV - minV)) * innerW;

  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label="Distribution of final portfolio values across 1000 simulations"
      style={{ overflow: 'visible' }}
    >
      {/* Bars */}
      {bins.map((count, i) => {
        const x = toX(i);
        const bw = Math.max(1, innerW / N_BINS - 1);
        const h = toH(count);
        const midV = minV + (i + 0.5) * binWidth;
        const fill = midV >= initialValue * 2
          ? 'var(--sage)'
          : midV < initialValue
          ? 'var(--peach)'
          : 'var(--gold)';
        return (
          <rect
            key={i}
            x={x}
            y={PAD.top + innerH - h}
            width={bw}
            height={h}
            fill={fill}
            opacity={0.8}
            rx={1}
            aria-label={`Bin ${i + 1}: ${count} paths`}
          />
        );
      })}

      {/* Initial value marker */}
      {initX >= PAD.left && initX <= PAD.left + innerW && (
        <>
          <line
            x1={initX}
            x2={initX}
            y1={PAD.top}
            y2={PAD.top + innerH}
            stroke="var(--text-tertiary)"
            strokeWidth={1}
            strokeDasharray="3 2"
          />
          <text
            x={initX}
            y={PAD.top - 2}
            textAnchor="middle"
            className="line-chart-tick-label"
            fill="var(--text-tertiary)"
            fontSize="9"
          >
            initial
          </text>
        </>
      )}

      {/* 2x marker */}
      {doubleX >= PAD.left && doubleX <= PAD.left + innerW && (
        <>
          <line
            x1={doubleX}
            x2={doubleX}
            y1={PAD.top}
            y2={PAD.top + innerH}
            stroke="var(--sage)"
            strokeWidth={1}
            strokeDasharray="3 2"
          />
          <text
            x={doubleX}
            y={PAD.top - 2}
            textAnchor="middle"
            className="line-chart-tick-label"
            fill="var(--sage)"
            fontSize="9"
          >
            2x
          </text>
        </>
      )}

      {/* Baseline */}
      <line x1={PAD.left} x2={PAD.left + innerW} y1={PAD.top + innerH} y2={PAD.top + innerH} className="line-chart-axis" />

      {/* Min/Max labels */}
      <text x={PAD.left} y={H - 4} textAnchor="start" className="line-chart-tick-label">
        {fmtUSD(minV)}
      </text>
      <text x={PAD.left + innerW} y={H - 4} textAnchor="end" className="line-chart-tick-label">
        {fmtUSD(maxV)}
      </text>
    </svg>
  );
}

// ─── View ─────────────────────────────────────────────────────────────────────

export default function MonteCarloView({
  ctx,
}: {
  ctx: RenderContext<MonteCarloState, MonteCarloResult>;
}) {
  const { state, result, setState } = ctx;

  function reseed() {
    setState((p) => ({ ...p, seed: (p.seed + 1) % 10000 }));
  }

  return (
    <div className="mc-layout">
      {/* ── Controls ─── */}
      <div className="mc-controls">
        <div className="zone-label">
          <span className="zone-dot gold" />
          input · simulation parameters
        </div>

        {/* Initial value */}
        <div className="mc-slider-group">
          <label className="mc-slider-label" htmlFor="mc-init">
            initial investment
            <span className="mc-slider-value">{fmtUSD(state.initialValue)}</span>
          </label>
          <input
            id="mc-init"
            type="range"
            min={1000}
            max={100000}
            step={1000}
            value={state.initialValue}
            className="mc-slider"
            onChange={(e) => setState((p) => ({ ...p, initialValue: Number(e.target.value) }))}
          />
        </div>

        {/* Annual return */}
        <div className="mc-slider-group">
          <label className="mc-slider-label" htmlFor="mc-mu">
            expected annual return (mu)
            <span className="mc-slider-value">{state.annualReturn.toFixed(1)}%</span>
          </label>
          <input
            id="mc-mu"
            type="range"
            min={-5}
            max={25}
            step={0.5}
            value={state.annualReturn}
            className="mc-slider"
            onChange={(e) => setState((p) => ({ ...p, annualReturn: Number(e.target.value) }))}
          />
        </div>

        {/* Volatility */}
        <div className="mc-slider-group">
          <label className="mc-slider-label" htmlFor="mc-vol">
            annual volatility (sigma)
            <span className="mc-slider-value">{state.annualVol.toFixed(0)}%</span>
          </label>
          <input
            id="mc-vol"
            type="range"
            min={1}
            max={60}
            step={1}
            value={state.annualVol}
            className="mc-slider"
            onChange={(e) => setState((p) => ({ ...p, annualVol: Number(e.target.value) }))}
          />
        </div>

        {/* Years */}
        <div className="mc-slider-group">
          <label className="mc-slider-label" htmlFor="mc-years">
            time horizon
            <span className="mc-slider-value">{state.years} yr</span>
          </label>
          <input
            id="mc-years"
            type="range"
            min={1}
            max={30}
            step={1}
            value={state.years}
            className="mc-slider"
            onChange={(e) => setState((p) => ({ ...p, years: Number(e.target.value) }))}
          />
        </div>

        {/* Reseed button */}
        <button
          type="button"
          className="mc-reseed-btn"
          onClick={reseed}
          aria-label="Re-randomize simulation seed"
        >
          re-randomize (seed {state.seed})
        </button>

        {/* Probability stats */}
        <div className="mc-prob-grid">
          <div className="mc-prob-card">
            <span className="mc-prob-label">chance of doubling</span>
            <span className="mc-prob-val sage-val">{result.probDouble.toFixed(1)}%</span>
          </div>
          <div className="mc-prob-card">
            <span className="mc-prob-label">chance of loss</span>
            <span className="mc-prob-val peach-val">{result.probLoss.toFixed(1)}%</span>
          </div>
          <div className="mc-prob-card mc-prob-gold">
            <span className="mc-prob-label">median final value</span>
            <span className="mc-prob-val gold-val">{fmtUSD(result.p50[result.p50.length - 1])}</span>
          </div>
          <div className="mc-prob-card">
            <span className="mc-prob-label">10th percentile</span>
            <span className="mc-prob-val peach-val">{fmtUSD(result.p10[result.p10.length - 1])}</span>
          </div>
          <div className="mc-prob-card">
            <span className="mc-prob-label">90th percentile</span>
            <span className="mc-prob-val sage-val">{fmtUSD(result.p90[result.p90.length - 1])}</span>
          </div>
        </div>
      </div>

      {/* ── Output ─── */}
      <div className="mc-output">
        <div className="zone-label">
          <span className="zone-dot gold" />
          output · 1000 simulation paths (20 shown)
        </div>

        <SpaghettiChart result={result} years={state.years} />

        <div className="zone-label mt-16">
          <span className="zone-dot gold" />
          output · final value distribution
        </div>

        <div className="mc-histogram-row">
          <FinalValueHistogram
            values={result.finalValues}
            initialValue={result.initialValue}
          />
          <div className="mc-histogram-legend">
            <div className="mc-hist-legend-item">
              <span className="mc-hist-swatch" style={{ background: 'var(--peach)' }} />
              loss
            </div>
            <div className="mc-hist-legend-item">
              <span className="mc-hist-swatch" style={{ background: 'var(--gold)' }} />
              gain (&lt;2x)
            </div>
            <div className="mc-hist-legend-item">
              <span className="mc-hist-swatch" style={{ background: 'var(--sage)' }} />
              doubled (&ge;2x)
            </div>
          </div>
        </div>
      </div>

      <p className="mc-disclaimer">
        For educational purposes only. Not financial advice.
      </p>
    </div>
  );
}
