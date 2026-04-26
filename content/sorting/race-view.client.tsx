'use client';

import React, { useEffect, useRef, useState } from 'react';
import SortBars from '@numlab/viz/SortBars';
import type { RenderContext } from '@numlab/playground';

// ─── Types ────────────────────────────────────────────────────────────────────

type RaceState = {
  array: number[];
};

type AlgoState = {
  array: number[];
  compares: number;
  swaps: number;
  done: boolean;
  elapsedMs: number;
  _i?: number;
  _j?: number;
  _stack?: number[];
  _width?: number;
};

type RaceResult = {
  bubble: AlgoState;
  insertion: AlgoState;
  quicksort: AlgoState;
  merge: AlgoState;
  winner: 'bubble' | 'insertion' | 'quicksort' | 'merge' | null;
  startTime: number;
};

// ─── Pure sort step functions ─────────────────────────────────────────────────

function bubbleStep(s: AlgoState): AlgoState {
  if (s.done) return s;
  const arr = [...s.array];
  const n = arr.length;
  const i = s._i ?? 0;
  const j = s._j ?? 0;
  let compares = s.compares;
  let swaps = s.swaps;

  compares += 1;
  if (arr[j] > arr[j + 1]) {
    const tmp = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = tmp;
    swaps += 1;
  }

  let ni = i;
  let nj = j + 1;
  if (nj >= n - 1 - i) {
    nj = 0;
    ni = i + 1;
  }
  const done = ni >= n - 1;

  return { ...s, array: arr, compares, swaps, done, _i: ni, _j: nj };
}

function insertionStep(s: AlgoState): AlgoState {
  if (s.done) return s;
  const arr = [...s.array];
  const n = arr.length;
  const i = s._i ?? 1;
  let j = s._j ?? i;
  let compares = s.compares;
  let swaps = s.swaps;

  if (j > 0) {
    compares += 1;
    if (arr[j - 1] > arr[j]) {
      const tmp = arr[j - 1]; arr[j - 1] = arr[j]; arr[j] = tmp;
      swaps += 1;
      j -= 1;
      return { ...s, array: arr, compares, swaps, _i: i, _j: j };
    }
  }

  const ni = i + 1;
  const done = ni >= n;
  return { ...s, array: arr, compares, swaps, done, _i: ni, _j: ni };
}

function quicksortStep(s: AlgoState): AlgoState {
  if (s.done) return s;
  const arr = [...s.array];
  const stack: number[] = s._stack ? [...s._stack] : [0, arr.length - 1];
  let compares = s.compares;
  let swaps = s.swaps;

  if (stack.length < 2) {
    return { ...s, array: arr, compares, swaps, done: true, _stack: [] };
  }

  const high = stack.pop()!;
  const low = stack.pop()!;

  if (low >= high) {
    return { ...s, array: arr, compares, swaps, _stack: stack };
  }

  const pivot = arr[high];
  let pi = low - 1;
  for (let k = low; k < high; k++) {
    compares += 1;
    if (arr[k] <= pivot) {
      pi++;
      const tmp = arr[pi]; arr[pi] = arr[k]; arr[k] = tmp;
      swaps += 1;
    }
  }
  pi++;
  const tmp = arr[pi]; arr[pi] = arr[high]; arr[high] = tmp;
  swaps += 1;

  stack.push(low, pi - 1, pi + 1, high);
  const done = stack.length === 0;

  return { ...s, array: arr, compares, swaps, done, _stack: stack };
}

function mergeStep(s: AlgoState): AlgoState {
  if (s.done) return s;
  const arr = [...s.array];
  const n = arr.length;
  const width = s._width ?? 1;
  let compares = s.compares;
  let swaps = s.swaps;

  if (width >= n) {
    return { ...s, array: arr, compares, swaps, done: true };
  }

  for (let lo = 0; lo < n; lo += 2 * width) {
    const mid = Math.min(lo + width, n);
    const hi = Math.min(lo + 2 * width, n);
    let left = lo;
    let right = mid;
    const merged: number[] = [];
    while (left < mid && right < hi) {
      compares += 1;
      if (arr[left] <= arr[right]) {
        merged.push(arr[left++]);
      } else {
        merged.push(arr[right++]);
        swaps += merged.length - (left - lo);
      }
    }
    while (left < mid) merged.push(arr[left++]);
    while (right < hi) merged.push(arr[right++]);
    for (let k = 0; k < merged.length; k++) {
      arr[lo + k] = merged[k];
    }
  }

  return { ...s, array: arr, compares, swaps, _width: width * 2 };
}

// ─── Init helpers ─────────────────────────────────────────────────────────────

function initAlgoState(array: number[]): AlgoState {
  return {
    array: [...array],
    compares: 0,
    swaps: 0,
    done: false,
    elapsedMs: 0,
    _i: 0,
    _j: 0,
  };
}

function initRaceResult(array: number[]): RaceResult {
  return {
    bubble: { ...initAlgoState(array), _i: 0, _j: 0 },
    insertion: { ...initAlgoState(array), _i: 1, _j: 1 },
    quicksort: { ...initAlgoState(array), _stack: [0, array.length - 1] },
    merge: { ...initAlgoState(array), _width: 1 },
    winner: null,
    startTime: 0,
  };
}

// ─── Highlighted + sorted indices for each algo ───────────────────────────────

function getHighlightedBubble(s: AlgoState): number[] {
  if (s.done) return [];
  const j = s._j ?? 0;
  return [j, j + 1].filter((idx) => idx < s.array.length);
}

function getHighlightedInsertion(s: AlgoState): number[] {
  if (s.done) return [];
  const j = s._j ?? 0;
  return [j - 1, j].filter((idx) => idx >= 0 && idx < s.array.length);
}

function getSortedBubble(s: AlgoState, n: number): number[] {
  if (s.done) return s.array.map((_, idx) => idx);
  const i = s._i ?? 0;
  return Array.from({ length: i }, (_, k) => n - 1 - k);
}

function getSortedInsertion(s: AlgoState): number[] {
  if (s.done) return s.array.map((_, idx) => idx);
  const i = s._i ?? 1;
  return Array.from({ length: i }, (_, k) => k);
}

// ─── Panel sub-component ──────────────────────────────────────────────────────

type AlgoName = 'bubble' | 'insertion' | 'quicksort' | 'merge';

const ALGO_LABELS: Record<AlgoName, string> = {
  bubble: 'Bubble Sort',
  insertion: 'Insertion Sort',
  quicksort: 'Quicksort',
  merge: 'Merge Sort',
};

const BIG_O: Record<AlgoName, string> = {
  bubble: 'O(n²)',
  insertion: 'O(n²)',
  quicksort: 'O(n log n)',
  merge: 'O(n log n)',
};

function RacePanel({
  name,
  algo,
  isWinner,
  n,
}: {
  name: AlgoName;
  algo: AlgoState;
  isWinner: boolean;
  n: number;
}) {
  const highlightIndices =
    name === 'bubble'
      ? getHighlightedBubble(algo)
      : name === 'insertion'
      ? getHighlightedInsertion(algo)
      : [];

  const sortedIndices =
    name === 'bubble'
      ? getSortedBubble(algo, n)
      : name === 'insertion'
      ? getSortedInsertion(algo)
      : algo.done
      ? algo.array.map((_, idx) => idx)
      : [];

  return (
    <div className={`race-panel${isWinner ? ' race-winner' : ''}`}>
      <div className="race-panel-head">
        <span className="race-panel-title">{ALGO_LABELS[name]}</span>
        <span className="race-panel-bigo">{BIG_O[name]}</span>
        {isWinner && (
          <span className="race-winner-badge" aria-label="winner">
            winner
          </span>
        )}
      </div>
      <SortBars
        array={algo.array}
        highlightIndices={highlightIndices}
        sortedIndices={sortedIndices}
        width={220}
        height={140}
      />
      <div className="race-panel-stats">
        <span className="race-stat">
          <span className="race-stat-label">compares</span>
          <span className="race-stat-val">{algo.compares}</span>
        </span>
        <span className="race-stat">
          <span className="race-stat-label">swaps</span>
          <span className="race-stat-val">{algo.swaps}</span>
        </span>
        <span className="race-stat">
          <span className="race-stat-label">time</span>
          <span className="race-stat-val">{algo.elapsedMs.toFixed(0)}ms</span>
        </span>
        {algo.done && !isWinner && (
          <span className="race-stat">
            <span className="race-stat-val race-done-label">done</span>
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Speed presets (ms per tick) ─────────────────────────────────────────────

const SPEED_INTERVALS = { slow: 200, normal: 60, fast: 10 } as const;
type SpeedPreset = keyof typeof SPEED_INTERVALS;

// ─── View component ───────────────────────────────────────────────────────────

export default function SortRaceView({
  ctx,
}: {
  ctx: RenderContext<RaceState, RaceResult>;
}) {
  const { state, setState } = ctx;
  const [race, setRace] = useState<RaceResult>(() => initRaceResult(state.array));
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<SpeedPreset>('normal');
  const runningRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speedRef = useRef<SpeedPreset>('normal');

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    setRace(initRaceResult(state.array));
    setRunning(false);
    runningRef.current = false;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  }, [state.array]);

  const tick = () => {
    const now = performance.now();
    setRace((prev) => {
      const allDone =
        prev.bubble.done &&
        prev.insertion.done &&
        prev.quicksort.done &&
        prev.merge.done;
      if (allDone) {
        runningRef.current = false;
        return prev;
      }

      const nextBubble = prev.bubble.done ? prev.bubble : bubbleStep(prev.bubble);
      const nextInsertion = prev.insertion.done ? prev.insertion : insertionStep(prev.insertion);
      const nextQuicksort = prev.quicksort.done ? prev.quicksort : quicksortStep(prev.quicksort);
      const nextMerge = prev.merge.done ? prev.merge : mergeStep(prev.merge);

      const elapsed = now - prev.startTime;
      if (!prev.bubble.done && nextBubble.done) nextBubble.elapsedMs = elapsed;
      if (!prev.insertion.done && nextInsertion.done) nextInsertion.elapsedMs = elapsed;
      if (!prev.quicksort.done && nextQuicksort.done) nextQuicksort.elapsedMs = elapsed;
      if (!prev.merge.done && nextMerge.done) nextMerge.elapsedMs = elapsed;

      let winner = prev.winner;
      if (!winner) {
        if (nextBubble.done && !prev.bubble.done) winner = 'bubble';
        else if (nextInsertion.done && !prev.insertion.done) winner = 'insertion';
        else if (nextQuicksort.done && !prev.quicksort.done) winner = 'quicksort';
        else if (nextMerge.done && !prev.merge.done) winner = 'merge';
      }

      return {
        bubble: nextBubble,
        insertion: nextInsertion,
        quicksort: nextQuicksort,
        merge: nextMerge,
        winner,
        startTime: prev.startTime,
      };
    });
  };

  useEffect(() => {
    if (!running) return;
    runningRef.current = true;

    const schedule = () => {
      timerRef.current = setTimeout(() => {
        if (!runningRef.current) return;
        tick();
        schedule();
      }, SPEED_INTERVALS[speedRef.current]);
    };
    schedule();

    return () => {
      runningRef.current = false;
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const allDone =
    race.bubble.done &&
    race.insertion.done &&
    race.quicksort.done &&
    race.merge.done;

  const handlePlay = () => {
    if (allDone) {
      setRace({ ...initRaceResult(state.array), startTime: performance.now() });
    } else if (race.startTime === 0) {
      setRace((prev) => ({ ...prev, startTime: performance.now() }));
    }
    setRunning(true);
  };

  const handlePause = () => {
    setRunning(false);
    runningRef.current = false;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  };

  const handleReset = () => {
    handlePause();
    setRace(initRaceResult(state.array));
  };

  return (
    <div className="race-layout">
      {/* ── Input zone ─────────────────────────────── */}
      <div className="race-input-zone">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · shared array
        </div>
        <div className="race-input-row">
          {state.array.map((val, idx) => (
            <input
              key={idx}
              type="number"
              className="bubble-cell-input"
              value={val}
              min={1}
              max={99}
              aria-label={`element ${idx}`}
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                const next = [...state.array];
                const parsed = parseInt(e.target.value, 10);
                next[idx] = isNaN(parsed) ? val : Math.max(1, Math.min(99, parsed));
                setState({ array: next });
              }}
            />
          ))}
        </div>

        {/* Controls */}
        <div className="race-controls" aria-label="race controls">
          <button
            type="button"
            className="step-btn"
            onClick={running ? handlePause : handlePlay}
            aria-label={running ? 'pause' : allDone ? 'restart' : 'play'}
          >
            {running ? (
              <svg width={14} height={14} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <rect x={6} y={4} width={4} height={16} rx={1} />
                <rect x={14} y={4} width={4} height={16} rx={1} />
              </svg>
            ) : (
              <svg width={14} height={14} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
            {running ? 'pause' : allDone ? 'restart' : 'play'}
          </button>

          <button
            type="button"
            className="step-btn step-btn-reset"
            onClick={handleReset}
            aria-label="reset race"
          >
            <svg width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            reset
          </button>

          {/* Speed */}
          <div className="step-speed-group" aria-label="playback speed">
            {(['slow', 'normal', 'fast'] as SpeedPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                className={`step-speed-btn${speed === preset ? ' active' : ''}`}
                onClick={() => setSpeed(preset)}
                aria-pressed={speed === preset}
                aria-label={`speed ${preset}`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="bubble-legend" aria-label="color legend">
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--peach)' }} />
            comparing
          </span>
          <span className="bubble-legend-item">
            <span className="bubble-legend-swatch" style={{ background: 'var(--sage)' }} />
            sorted
          </span>
        </div>
      </div>

      {/* ── Race panels 2x2 grid ──────────────────── */}
      <div className="race-grid" role="region" aria-label="sort race visualization">
        {(['bubble', 'insertion', 'quicksort', 'merge'] as AlgoName[]).map((name) => (
          <RacePanel
            key={name}
            name={name}
            algo={race[name]}
            isWinner={race.winner === name}
            n={state.array.length}
          />
        ))}
      </div>

      <style>{`
        .race-layout {
          display: flex;
          gap: 32px;
          align-items: flex-start;
          flex-wrap: wrap;
        }
        .race-input-zone {
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: 0 0 220px;
          min-width: 200px;
        }
        .race-input-row {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }
        .race-controls {
          display: flex;
          gap: 8px;
          align-items: center;
          flex-wrap: wrap;
        }
        .race-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(260px, 1fr));
          gap: 16px;
          flex: 1 1 560px;
          min-width: 0;
        }
        .race-panel {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
          overflow: hidden;
          transition: border-color 200ms ease;
        }
        .race-panel.race-winner {
          border-color: var(--gold);
          box-shadow: 0 0 0 2px var(--gold-bg);
        }
        .race-panel-head {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .race-panel-title {
          font-size: 13px;
          font-weight: 600;
          color: var(--text);
        }
        .race-panel-bigo {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
          margin-left: auto;
        }
        .race-winner-badge {
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--gold);
          background: var(--gold-bg);
          border: 1px solid var(--gold);
          border-radius: 999px;
          padding: 2px 8px;
        }
        .race-panel-stats {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        .race-stat {
          display: flex;
          flex-direction: column;
          gap: 1px;
        }
        .race-stat-label {
          font-family: var(--font-mono);
          font-size: 9px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--text-tertiary);
        }
        .race-stat-val {
          font-family: var(--font-mono);
          font-size: 14px;
          font-variant-numeric: tabular-nums;
          color: var(--text);
        }
        .race-done-label {
          font-size: 11px;
          color: var(--sage);
        }
      `}</style>
    </div>
  );
}
