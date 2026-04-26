import type React from 'react';
export { z } from 'zod';
import type { z } from 'zod';

export type Domain = 'math' | 'algorithms' | 'ml' | 'dl' | 'engineering' | 'financial';

export type ComputePattern = 'compute' | 'step';

export type CheckYourselfQuestion = {
  prompt: string;
  options: string[];
  correct: number;
};

export type CodeCompanion = {
  language: 'python' | 'javascript' | 'typescript';
  source: string;
};

export type Drawer = {
  explain?: string | React.ReactNode;
  codeCompanion?: CodeCompanion;
  checkYourself?: CheckYourselfQuestion[];
};

// ─── How-to-play guide ───────────────────────────────────────────────────────

export type HowToPlayIcon =
  | 'drag'
  | 'click'
  | 'hover'
  | 'type'
  | 'slide'
  | 'observe';

export type HowToPlayStep = {
  /** Short imperative phrase: what the learner does. e.g. "Drag the i-hat vector" */
  action: string;
  /** What changes as a result. e.g. "Watch the grid transform and determinant update" */
  effect: string;
  /** Lucide icon hint for the interaction type */
  icon?: HowToPlayIcon;
};

export type HowToPlay = {
  /** 1-2 sentences framing what this playground teaches */
  intro?: string;
  /** Ordered guide steps — typically 3-5 */
  steps: HowToPlayStep[];
  /** Optional "what to look for" callouts rendered as a bulleted list */
  notice?: string[];
};

// ─── Presets ─────────────────────────────────────────────────────────────────

export type Preset<TState> = {
  /** Short display label shown on the chip */
  label: string;
  /** Optional hint shown in tooltip */
  description?: string;
  /** Partial state — only fields that differ from initialState need specifying */
  state: Partial<TState>;
};

export type RenderContext<TState, TResult> = {
  state: TState;
  result: TResult;
  setState: (updater: TState | ((prev: TState) => TState)) => void;
  hovered?: unknown;
  setHovered: (value: unknown) => void;
  // Step-pattern controls (only meaningful when playground has step config)
  isPlaying?: boolean;
  play?: () => void;
  pause?: () => void;
  stepForward?: () => void;
  stepBack?: () => void;
  reset?: () => void;
};

export type StepConfig<TState, TResult> = {
  init: (state: TState) => TResult;
  next: (state: TState, result: TResult) => TResult;
  isDone?: (result: TResult) => boolean;
};

export type PlaygroundConfig<TState, TResult> = {
  slug: string;
  title: string;
  tagline: string;
  domain: Domain;
  tags: string[];
  featured?: boolean;
  initialState: TState;
  stateSchema: z.ZodType<TState>;
  compute?: (state: TState) => TResult;
  step?: StepConfig<TState, TResult>;
  render: (ctx: RenderContext<TState, TResult>) => React.ReactNode;
  explain?: string | React.ReactNode;
  codeCompanion?: CodeCompanion;
  checkYourself?: CheckYourselfQuestion[];
  /** Interactive guide shown on first visit, collapsed after seen */
  howToPlay?: HowToPlay;
  /** Quick-load preset states for experimentation */
  presets?: Preset<TState>[];
};

export type PlaygroundResult<T> = T;

export type PlaygroundModule = PlaygroundConfig<unknown, unknown>;

export function definePlayground<TState, TResult>(
  config: PlaygroundConfig<TState, TResult>
): PlaygroundConfig<TState, TResult> {
  if (config.compute !== undefined && config.step !== undefined) {
    throw new Error(
      `Playground "${config.slug}": compute and step are mutually exclusive. ` +
        'Use compute for synchronous pure functions (<8ms), ' +
        'or step for animation-loop-based incremental computation.'
    );
  }

  return config;
}
