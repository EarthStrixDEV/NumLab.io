'use client';

import {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useSearchParams } from 'next/navigation';
import type { PlaygroundModule } from '@numlab/playground';
import { encodeState, decodeState } from '@/lib/state-url';
import { StateChip } from '@numlab/ui/StateChip';
import { PlaygroundHeader } from './PlaygroundHeader';
import { PlaygroundDrawerRow } from './PlaygroundDrawerRow';
import { usePlaygroundT } from '@/lib/i18n/usePlaygroundT';
import { useT } from '@/lib/i18n/useT';

type Props = {
  playground: PlaygroundModule;
};

// ─── Speed presets ────────────────────────────────────────────────────────────

export type SpeedPreset = 'slow' | 'normal' | 'fast';

const SPEED_INTERVALS: Record<SpeedPreset, number> = {
  slow:   400,
  normal: 150,
  fast:    40,
};

// ─── Step runner ─────────────────────────────────────────────────────────────

function useStepRunner(
  playground: PlaygroundModule,
  state: unknown,
  stepIntervalMs: number
): [unknown, boolean, () => void, () => void, () => void] {
  const step = playground.step as
    | {
        init: (s: unknown) => unknown;
        next: (s: unknown, r: unknown) => unknown;
        isDone?: (r: unknown) => boolean;
      }
    | undefined;

  const [result, setResult] = useState<unknown>(() =>
    step ? step.init(state) : null
  );
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  const intervalRef = useRef(stepIntervalMs);
  // Tracks running state synchronously inside the loop (avoids stale closure)
  const runningRef = useRef(false);

  // Keep intervalRef current without restarting the loop
  useEffect(() => {
    intervalRef.current = stepIntervalMs;
  }, [stepIntervalMs]);

  // Reset result when state changes (user edits input)
  useEffect(() => {
    if (!step) return;
    stateRef.current = state;
    setResult(step.init(state) as unknown);
    runningRef.current = false;
    setRunning(false);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  }, [state, step]);

  const tick = useCallback(() => {
    if (!step) return;
    setResult((prev: unknown) => {
      const next = step.next(stateRef.current, prev);
      const done = step.isDone?.(next) ?? false;
      if (done) {
        runningRef.current = false;
        setRunning(false);
      }
      return next;
    });
  }, [step]);

  useEffect(() => {
    if (!running || !step) return;
    runningRef.current = true;
    const scheduleNext = () => {
      timerRef.current = setTimeout(() => {
        if (!runningRef.current) return;
        tick();
        scheduleNext();
      }, intervalRef.current);
    };
    scheduleNext();
    return () => {
      runningRef.current = false;
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [running, step, tick]);

  const play = useCallback(() => setRunning(true), []);
  const pause = useCallback(() => {
    setRunning(false);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  }, []);
  const stepOnce = useCallback(() => {
    if (!step) return;
    setResult((prev: unknown) => step.next(stateRef.current, prev));
  }, [step]);

  return [result, running, play, pause, stepOnce];
}

// ─── Shell ───────────────────────────────────────────────────────────────────

export function PlaygroundShell({ playground }: Props) {
  const searchParams = useSearchParams();
  const pgMeta = usePlaygroundT(playground.slug);
  const { t } = useT();

  // ── State init from URL or initialState ───────────────────────────────────
  // Intentional empty deps: URL state is read once on mount; subsequent
  // changes to playground/searchParams are not meant to re-initialize state
  // (would clobber user edits). Re-initialization happens via reset button.
  const initialState = useMemo(() => {
    const encoded = searchParams.get('s');
    if (encoded) {
      const decoded = decodeState(encoded, playground.stateSchema);
      if (decoded !== null) return decoded;
    }
    return playground.initialState;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [state, setState] = useState<unknown>(initialState);
  const [hovered, setHovered] = useState<unknown>(null);

  // ── Speed control (step-pattern playgrounds) ──────────────────────────────
  const [speed, setSpeed] = useState<SpeedPreset>('slow');
  const stepIntervalMs = SPEED_INTERVALS[speed];

  // ── Compute (for compute-pattern playgrounds) ─────────────────────────────
  const computeResult = useMemo(() => {
    if (!playground.compute) return null;
    try {
      return (playground.compute as (s: unknown) => unknown)(state);
    } catch {
      return null;
    }
  }, [state, playground.compute]);

  // ── Step pattern ──────────────────────────────────────────────────────────
  const [stepResult, stepRunning, stepPlay, stepPause, stepOnce] =
    useStepRunner(playground, state, stepIntervalMs);

  const result = playground.step ? stepResult : computeResult;

  // ── Modified detection ────────────────────────────────────────────────────
  const isModified = useMemo(() => {
    try {
      return (
        JSON.stringify(state) !== JSON.stringify(playground.initialState)
      );
    } catch {
      return false;
    }
  }, [state, playground.initialState]);

  // ── URL sync (debounced 300ms) ────────────────────────────────────────────
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      try {
        const url = new URL(window.location.href);
        if (isModified) {
          url.searchParams.set('s', encodeState(state));
        } else {
          url.searchParams.delete('s');
        }
        window.history.replaceState(null, '', url.toString());
      } catch {
        // Silent — SSR guard
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [state, isModified]);

  // ── Copy link handler ─────────────────────────────────────────────────────
  const getCopyUrl = useCallback(() => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('s', encodeState(state));
      return url.toString();
    } catch {
      return window.location.href;
    }
  }, [state]);

  // ── Reset handler ─────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    setState(playground.initialState);
  }, [playground.initialState]);

  // ── Render context ────────────────────────────────────────────────────────
  const renderCtx = useMemo(
    () => ({
      state,
      result,
      setState: (updater: unknown | ((prev: unknown) => unknown)) => {
        setState((prev: unknown) =>
          typeof updater === 'function'
            ? (updater as (p: unknown) => unknown)(prev)
            : updater
        );
      },
      hovered,
      setHovered,
      // Step-pattern controls (no-op for compute-pattern)
      isPlaying: stepRunning,
      play: stepPlay,
      pause: stepPause,
      stepForward: stepOnce,
      stepBack: () => {}, // back-step not implemented; noop
      reset: handleReset,
    }),
    [state, result, hovered, stepRunning, stepPlay, stepPause, stepOnce, handleReset]
  );

  return (
    <div className="pg-shell">
      <PlaygroundHeader
        playground={playground}
        titleOverride={pgMeta.title}
        taglineOverride={pgMeta.tagline}
        stateChipSlot={
          <StateChip modified={isModified} onCopyLink={getCopyUrl} />
        }
      />

      {/* Main stage */}
      <div className="pg-stage">
        <div className="pg-stage-inner">
          {playground.render(renderCtx)}
        </div>

        {/* Step controls */}
        {playground.step && (
          <div className="pg-step-controls" aria-label={t('controls.step')}>
            <button
              type="button"
              className="step-btn"
              onClick={stepRunning ? stepPause : stepPlay}
              aria-label={stepRunning ? t('controls.pause') : t('controls.play')}
            >
              {stepRunning ? (
                <svg width={16} height={16} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x={6} y={4} width={4} height={16} rx={1} />
                  <rect x={14} y={4} width={4} height={16} rx={1} />
                </svg>
              ) : (
                <svg width={16} height={16} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
              {stepRunning ? t('controls.pause') : t('controls.play')}
            </button>
            <button
              type="button"
              className="step-btn"
              onClick={stepOnce}
              disabled={stepRunning}
              aria-label={t('controls.step')}
            >
              <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M15 7l5 5-5 5" />
              </svg>
              {t('controls.step')}
            </button>
            <button
              type="button"
              className="step-btn step-btn-reset"
              onClick={() => {
                setState(playground.initialState);
              }}
              aria-label={t('controls.reset')}
            >
              <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              {t('controls.reset')}
            </button>

            {/* Speed control */}
            <div className="step-speed-group" aria-label={t('controls.speed')}>
              {(['slow', 'normal', 'fast'] as SpeedPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`step-speed-btn${speed === preset ? ' active' : ''}`}
                  onClick={() => setSpeed(preset)}
                  aria-pressed={speed === preset}
                  aria-label={`${t('controls.speed')}: ${t(`controls.${preset}`)}`}
                >
                  {t(`controls.${preset}`)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Drawers */}
      <PlaygroundDrawerRow playground={playground} slug={playground.slug} />
    </div>
  );
}
