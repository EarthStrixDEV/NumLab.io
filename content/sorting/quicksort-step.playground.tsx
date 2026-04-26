import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import QuicksortStepView from './quicksort-step-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PivotStrategy = 'last' | 'first' | 'median3' | 'random';

export type QuicksortState = {
  array: number[];
  pivotStrategy: PivotStrategy;
};

export type QuicksortResult = {
  array: number[];
  /** Stack of [lo, hi] pairs to process */
  stack: number[];
  /** Current partition state */
  pivotIndex: number;
  leftIndices: number[];
  rightIndices: number[];
  sortedIndices: number[];
  depth: number;
  compares: number;
  swaps: number;
  done: boolean;
  /** Mini recursion tree nodes: [lo, hi, depth] */
  treeNodes: Array<{ lo: number; hi: number; depth: number; active: boolean }>;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function choosePivot(arr: number[], lo: number, hi: number, strategy: PivotStrategy): number {
  if (strategy === 'first') return lo;
  if (strategy === 'random') return lo + Math.floor(((lo + hi) * 31337) % (hi - lo + 1));
  if (strategy === 'median3') {
    const mid = Math.floor((lo + hi) / 2);
    const a = arr[lo], b = arr[mid], c = arr[hi];
    if ((a <= b && b <= c) || (c <= b && b <= a)) return mid;
    if ((b <= a && a <= c) || (c <= a && a <= b)) return lo;
    return hi;
  }
  return hi; // last
}

function initResult(state: QuicksortState): QuicksortResult {
  const n = state.array.length;
  return {
    array: [...state.array],
    stack: n > 1 ? [0, n - 1] : [],
    pivotIndex: -1,
    leftIndices: [],
    rightIndices: [],
    sortedIndices: [],
    depth: 0,
    compares: 0,
    swaps: 0,
    done: n <= 1,
    treeNodes: n > 1 ? [{ lo: 0, hi: n - 1, depth: 0, active: true }] : [],
  };
}

function stepQuicksort(state: QuicksortState, result: QuicksortResult): QuicksortResult {
  if (result.done) return result;
  if (result.stack.length < 2) return { ...result, done: true };

  const arr = [...result.array];
  const stack = [...result.stack];
  let { compares, swaps, sortedIndices, treeNodes } = result;

  const hi = stack.pop()!;
  const lo = stack.pop()!;

  if (lo >= hi) {
    if (lo === hi) sortedIndices = [...sortedIndices, lo];
    // Recurse to next stack entry
    if (stack.length >= 2) {
      const nextHi = stack[stack.length - 1];
      const nextLo = stack[stack.length - 2];
      const pivotPos = choosePivot(arr, nextLo, nextHi, state.pivotStrategy);
      const treeDepth = Math.floor(Math.log2(treeNodes.length + 1));
      return {
        ...result,
        array: arr,
        stack,
        pivotIndex: arr[pivotPos],
        leftIndices: Array.from({ length: pivotPos - nextLo }, (_, k) => nextLo + k),
        rightIndices: Array.from({ length: nextHi - pivotPos }, (_, k) => pivotPos + 1 + k),
        sortedIndices,
        depth: treeDepth,
        compares,
        swaps,
        done: false,
      };
    }
    return { ...result, array: arr, stack, sortedIndices, done: stack.length < 2 };
  }

  // Partition using chosen pivot strategy: swap pivot to end first
  const pivotPos = choosePivot(arr, lo, hi, state.pivotStrategy);
  // Move pivot to end
  if (pivotPos !== hi) {
    const t = arr[pivotPos]; arr[pivotPos] = arr[hi]; arr[hi] = t;
    swaps += 1;
  }
  const pivot = arr[hi];

  let pi = lo - 1;
  for (let k = lo; k < hi; k++) {
    compares += 1;
    if (arr[k] <= pivot) {
      pi++;
      const t = arr[pi]; arr[pi] = arr[k]; arr[k] = t;
      swaps += 1;
    }
  }
  pi++;
  const t = arr[pi]; arr[pi] = arr[hi]; arr[hi] = t;
  swaps += 1;

  sortedIndices = [...sortedIndices, pi];

  const treeDepth = Math.max(...treeNodes.map((n) => n.depth)) + 1;
  const newTreeNodes = [
    ...treeNodes.map((n) => ({ ...n, active: false })),
    ...(lo <= pi - 1 ? [{ lo, hi: pi - 1, depth: treeDepth, active: false }] : []),
    ...(pi + 1 <= hi ? [{ lo: pi + 1, hi, depth: treeDepth, active: false }] : []),
  ];

  if (pi - 1 >= lo) stack.push(lo, pi - 1);
  if (pi + 1 <= hi) stack.push(pi + 1, hi);

  const nextHi = stack.length >= 2 ? stack[stack.length - 1] : -1;
  const nextLo = stack.length >= 2 ? stack[stack.length - 2] : -1;

  return {
    array: arr,
    stack,
    pivotIndex: pi,
    leftIndices: nextLo >= 0 ? Array.from({ length: nextHi - nextLo }, (_, k) => nextLo + k) : [],
    rightIndices: [],
    sortedIndices,
    depth: treeDepth,
    compares,
    swaps,
    done: stack.length < 2,
    treeNodes: newTreeNodes,
  };
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<QuicksortState, QuicksortResult>({
  slug: 'sorting/quicksort-step',
  title: 'Quicksort Step',
  tagline: 'Choose a pivot. Watch partition split the array.',
  domain: 'algorithms',
  tags: ['sorting', 'divide-conquer'],
  featured: false,

  initialState: {
    array: [7, 2, 9, 4, 1, 6, 3, 8, 5],
    pivotStrategy: 'last',
  },

  stateSchema: z.object({
    array: z.array(z.number().int().min(1).max(99)).min(2).max(16),
    pivotStrategy: z.enum(['last', 'first', 'median3', 'random']),
  }),

  step: {
    init: (state): QuicksortResult => initResult(state),
    next: (state, result): QuicksortResult => stepQuicksort(state, result),
    isDone: (result): boolean => result.done,
  },

  render: (ctx) => <QuicksortStepView ctx={ctx} />,

  howToPlay: {
    intro: 'Quicksort picks a pivot and partitions. Divide and conquer in action.',
    steps: [
      {
        action: 'Edit values in the array input',
        effect: 'The partition tree resets to the new unsorted array',
        icon: 'type',
      },
      {
        action: 'Click step forward',
        effect: 'One partition completes — pivot lands in its final position',
        icon: 'click',
      },
      {
        action: 'Switch pivot strategy to Last element',
        effect: 'Try an already-sorted array and watch the recursion tree go deep',
        icon: 'click',
      },
      {
        action: 'Observe the recursion depth counter',
        effect: 'Median-of-3 typically produces shallower, more balanced trees',
        icon: 'observe',
      },
    ],
    notice: [
      'Last-element pivot hits O(n²) on sorted or reverse-sorted input.',
      'Median-of-3 avoids the worst case without randomness.',
    ],
  },

  presets: [
    {
      label: 'Random 9',
      description: 'Average-case behavior for last-element pivot',
      state: { array: [7, 2, 9, 4, 1, 6, 3, 8, 5], pivotStrategy: 'last' },
    },
    {
      label: 'Already sorted',
      description: 'Worst case for last-element pivot — try switching strategies',
      state: { array: [1, 2, 3, 4, 5, 6, 7, 8, 9], pivotStrategy: 'last' },
    },
    {
      label: 'Reversed',
      description: 'Also worst case for last-element pivot',
      state: { array: [9, 8, 7, 6, 5, 4, 3, 2, 1], pivotStrategy: 'last' },
    },
    {
      label: 'Median-3',
      description: 'Same reversed input — watch balanced splits with median-of-3',
      state: { array: [9, 8, 7, 6, 5, 4, 3, 2, 1], pivotStrategy: 'median3' },
    },
  ],

  explain: [
    'Quicksort selects a pivot element, then partitions the array so every element smaller than the pivot ',
    'ends up to its left and every element larger ends up to its right. After one partition pass, the pivot ',
    'is in its final sorted position. Quicksort then recursively applies the same process to the left and ',
    'right sub-arrays.\n\n',
    'Pivot choice dramatically affects performance. The last-element pivot degrades to O(n²) on already-sorted ',
    'input — each partition produces one sub-array of size n-1. Median-of-3 pivot selection largely avoids ',
    'this worst case by picking the median of three elements, resulting in more balanced splits and ',
    'O(n log n) average behavior in practice.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `def quicksort(arr, lo=0, hi=None):
    if hi is None:
        hi = len(arr) - 1
    if lo >= hi:
        return
    pivot = arr[hi]          # last-element pivot
    pi = lo - 1
    for k in range(lo, hi):
        if arr[k] <= pivot:
            pi += 1
            arr[pi], arr[k] = arr[k], arr[pi]
    pi += 1
    arr[pi], arr[hi] = arr[hi], arr[pi]
    quicksort(arr, lo, pi - 1)
    quicksort(arr, pi + 1, hi)

arr = [7, 2, 9, 4, 1, 6, 3, 8, 5]
quicksort(arr)
print(arr)  # [1, 2, 3, 4, 5, 6, 7, 8, 9]`,
  },

  checkYourself: [
    {
      prompt: 'Which pivot strategy guarantees O(n²) worst-case on an already-sorted array?',
      options: ['Median-of-3', 'Random pivot', 'Last element pivot', 'First element pivot'],
      correct: 2,
    },
    {
      prompt: 'After one partition step, what is guaranteed about the pivot element?',
      options: [
        'It is the smallest element',
        'It is in its final sorted position',
        'The left partition is sorted',
        'The right partition is sorted',
      ],
      correct: 1,
    },
  ],
});
