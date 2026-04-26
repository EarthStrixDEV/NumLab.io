import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import SortRaceView from './race-view.client';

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
  // Internal step state (not JSON-serialized, computed fresh each race)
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
  startTime: number; // DOMHighResTimeStamp snapshot at race start
};

// ─── Init helper (used by step.init) ─────────────────────────────────────────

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

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<RaceState, RaceResult>({
  slug: 'sorting/race',
  title: 'Sort Race',
  tagline: 'Bubble, Insertion, Quick, Merge. Same array, four bars live.',
  domain: 'algorithms',
  tags: ['sorting', 'comparison'],
  featured: true,

  initialState: {
    array: [12, 4, 16, 7, 2, 15, 9, 1, 11, 5, 14, 3, 8, 6, 13, 10],
  },

  stateSchema: z.object({
    array: z.array(z.number().int().min(1).max(99)).min(4).max(20),
  }),

  // Sort Race manages its own animation state inside the render component.
  // The step config here is a lightweight shim so PlaygroundShell knows this
  // is a step-pattern playground (enabling step controls UI).
  step: {
    init: (state): RaceResult => initRaceResult(state.array),
    next: (_state, result): RaceResult => result,
    isDone: (result): boolean =>
      result.bubble.done &&
      result.insertion.done &&
      result.quicksort.done &&
      result.merge.done,
  },

  render: (ctx) => <SortRaceView ctx={ctx} />,

  howToPlay: {
    intro: 'Four algorithms race the same array. Watch how different strategies finish at different times.',
    steps: [
      {
        action: 'Edit values in the array input',
        effect: 'All four panels reset and wait for a new race',
        icon: 'type',
      },
      {
        action: 'Click play',
        effect: 'All four algorithms step simultaneously — each at its own pace',
        icon: 'click',
      },
      {
        action: 'Watch the four panels',
        effect: 'Quicksort and Merge Sort finish visibly before Bubble and Insertion',
        icon: 'observe',
      },
      {
        action: 'Try the Long preset',
        effect: 'At n=20 the gap between O(n log n) and O(n²) becomes dramatic',
        icon: 'click',
      },
    ],
    notice: [
      'Merge and Quick finish far before the quadratic algorithms for n >= 16.',
      'Insertion Sort beats Bubble Sort — same complexity, lower constant factor.',
    ],
  },

  presets: [
    {
      label: 'Short (8)',
      description: 'Small array — all algorithms finish close together',
      state: { array: [4, 7, 2, 9, 1, 5, 8, 3] },
    },
    {
      label: 'Medium (16)',
      description: 'O(n log n) advantage starts to show',
      state: { array: [12, 4, 16, 7, 2, 15, 9, 1, 11, 5, 14, 3, 8, 6, 13, 10] },
    },
    {
      label: 'Long (20)',
      description: 'Quadratic algorithms fall far behind',
      state: { array: [18, 3, 14, 7, 20, 11, 5, 16, 2, 9, 17, 6, 13, 1, 10, 19, 4, 15, 8, 12] },
    },
  ],

  explain: [
    'Four classic sorting algorithms race on the same input array. Each panel steps independently, ',
    'revealing how different strategies compare and swap elements at their own pace.\n\n',
    'Big-O comparison:\n',
    '  Bubble Sort      — O(n²) average and worst case. Simple but slow: every pass bubbles one element.\n',
    '  Insertion Sort   — O(n²) average, O(n) best case (nearly sorted). Efficient for small or almost-sorted arrays.\n',
    '  Quicksort        — O(n log n) average, O(n²) worst case (bad pivot). In practice fastest due to low constant factor.\n',
    '  Merge Sort       — O(n log n) always. Stable, predictable, no worst case — but needs O(n) extra memory.\n\n',
    'Notice: Merge Sort and Quicksort finish far earlier than the quadratic algorithms for larger arrays. ',
    'For n = 16, the difference is already visible. At n = 1000, the gap would be orders of magnitude.',
  ].join(''),
});
