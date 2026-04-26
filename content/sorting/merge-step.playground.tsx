import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import MergeStepView from './merge-step-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type MergeState = {
  array: number[];
};

export type MergeSegment = {
  values: number[];
  lo: number;
  hi: number;
  level: number; // depth from root (0 = original)
  side: 'left' | 'right' | 'root' | 'merged';
};

export type MergeResult = {
  array: number[];
  /** Current merge width (bottom-up merge sort) */
  width: number;
  segments: MergeSegment[];
  compares: number;
  swaps: number;
  done: boolean;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function initResult(state: MergeState): MergeResult {
  const n = state.array.length;
  // Show initial segments as size-1 leaves
  const segments: MergeSegment[] = state.array.map((v, i) => ({
    values: [v],
    lo: i,
    hi: i,
    level: Math.ceil(Math.log2(n)),
    side: i % 2 === 0 ? 'left' : 'right',
  }));
  return {
    array: [...state.array],
    width: 1,
    segments,
    compares: 0,
    swaps: 0,
    done: n <= 1,
  };
}

function stepMerge(state: MergeState, result: MergeResult): MergeResult {
  if (result.done) return result;
  const arr = [...result.array];
  const n = arr.length;
  const width = result.width;
  if (width >= n) return { ...result, done: true };

  let compares = result.compares;
  let swaps = result.swaps;
  const newSegments: MergeSegment[] = [];

  for (let lo = 0; lo < n; lo += 2 * width) {
    const mid = Math.min(lo + width, n);
    const hi = Math.min(lo + 2 * width, n);

    let l = lo, r = mid;
    const merged: number[] = [];

    while (l < mid && r < hi) {
      compares += 1;
      if (arr[l] <= arr[r]) {
        merged.push(arr[l++]);
      } else {
        merged.push(arr[r++]);
        swaps += merged.length - (l - lo);
      }
    }
    while (l < mid) merged.push(arr[l++]);
    while (r < hi) merged.push(arr[r++]);
    for (let k = 0; k < merged.length; k++) arr[lo + k] = merged[k];

    const level = Math.max(0, Math.ceil(Math.log2(n / width)) - 1);
    newSegments.push({
      values: [...merged],
      lo,
      hi: hi - 1,
      level,
      side: lo === 0 ? 'left' : 'merged',
    });
  }

  const newWidth = width * 2;
  return {
    array: arr,
    width: newWidth,
    segments: newSegments,
    compares,
    swaps,
    done: newWidth >= n,
  };
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<MergeState, MergeResult>({
  slug: 'sorting/merge-step',
  title: 'Merge Sort Step',
  tagline: 'Split. Sort halves. Merge back. See recursion unwind.',
  domain: 'algorithms',
  tags: ['sorting', 'recursion'],
  featured: false,

  initialState: {
    array: [5, 2, 8, 1, 9, 3, 7, 4],
  },

  stateSchema: z.object({
    array: z.array(z.number().int().min(1).max(99)).min(2).max(16),
  }),

  step: {
    init: (state): MergeResult => initResult(state),
    next: (state, result): MergeResult => stepMerge(state, result),
    isDone: (result): boolean => result.done,
  },

  render: (ctx) => <MergeStepView ctx={ctx} />,

  howToPlay: {
    intro: 'Split until single elements, then merge back in sorted order. O(n log n) guaranteed.',
    steps: [
      {
        action: 'Edit values in the array input',
        effect: 'The merge tree resets — leaf segments show each single element',
        icon: 'type',
      },
      {
        action: 'Click step forward',
        effect: 'One merge pass completes — adjacent segments combine into larger sorted blocks',
        icon: 'click',
      },
      {
        action: 'Click play for continuous mode',
        effect: 'Watch the sorted window double in size each pass until complete',
        icon: 'click',
      },
      {
        action: 'Observe the compares and swaps counters',
        effect: 'Compare count stays O(n log n) regardless of input order',
        icon: 'observe',
      },
    ],
    notice: [
      'Unlike Quicksort, Merge Sort has no worst case — O(n log n) always.',
      'Each pass merges pairs of sorted blocks, doubling the sorted window size.',
    ],
  },

  presets: [
    {
      label: '8 random',
      description: 'Average-case behavior',
      state: { array: [5, 2, 8, 1, 9, 3, 7, 4] },
    },
    {
      label: 'Powers of 2',
      description: 'Clean merge passes — each level combines evenly',
      state: { array: [8, 4, 16, 2, 32, 1, 64, 128] },
    },
    {
      label: 'Descending',
      description: 'Every merge step requires active comparisons',
      state: { array: [8, 7, 6, 5, 4, 3, 2, 1] },
    },
  ],

  explain: [
    'Merge sort uses divide and conquer: recursively split the array in half until each piece has one element ',
    '(which is trivially sorted), then merge adjacent sorted pieces back together.\n\n',
    'The visualization shows bottom-up merge sort — instead of recursing top-down, it starts merging ',
    'pairs of size 1 into size 2, then size 2 into size 4, and so on. Each merge pass doubles the ',
    'sorted window size.\n\n',
    'Merge sort always runs in O(n log n) — there is no worst case. This predictability and its ',
    'stability (equal elements keep their original relative order) make it the algorithm of choice ',
    'for external sorting and linked-list sorting where random access is expensive.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    return result + left[i:] + right[j:]

arr = [5, 2, 8, 1, 9, 3, 7, 4]
print(merge_sort(arr))  # [1, 2, 3, 4, 5, 7, 8, 9]`,
  },
});
