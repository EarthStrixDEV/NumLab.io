import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import BinarySearchView from './binary-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type BinaryState = {
  array: number[];
  target: number;
};

export type BinaryResult = {
  array: number[];
  lo: number;
  hi: number;
  mid: number;
  foundAt: number;  // -1 = not found, -2 = not done
  compares: number;
  maxSteps: number;
  done: boolean;
  log: Array<{ lo: number; hi: number; mid: number; midVal: number; action: 'found' | 'go-left' | 'go-right' }>;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function initResult(state: BinaryState): BinaryResult {
  const arr = [...state.array].sort((a, b) => a - b);
  const n = arr.length;
  const lo = 0;
  const hi = n - 1;
  const mid = Math.floor((lo + hi) / 2);
  return {
    array: arr,
    lo,
    hi,
    mid,
    foundAt: -2,
    compares: 0,
    maxSteps: Math.ceil(Math.log2(n)),
    done: false,
    log: [],
  };
}

function stepBinary(state: BinaryState, result: BinaryResult): BinaryResult {
  if (result.done) return result;
  const { array, lo, hi, mid, log } = result;

  if (lo > hi) {
    return { ...result, done: true, foundAt: -1 };
  }

  const midVal = array[mid];
  let action: 'found' | 'go-left' | 'go-right';
  let newLo = lo;
  let newHi = hi;

  if (midVal === state.target) {
    action = 'found';
    const newLog = [...log, { lo, hi, mid, midVal, action }];
    return {
      ...result,
      foundAt: mid,
      done: true,
      compares: result.compares + 1,
      log: newLog,
    };
  } else if (midVal < state.target) {
    action = 'go-right';
    newLo = mid + 1;
  } else {
    action = 'go-left';
    newHi = mid - 1;
  }

  const newMid = Math.floor((newLo + newHi) / 2);
  const newLog = [...log, { lo, hi, mid, midVal, action }];
  const done = newLo > newHi;

  return {
    ...result,
    lo: newLo,
    hi: newHi,
    mid: newMid,
    foundAt: done ? -1 : -2,
    compares: result.compares + 1,
    done,
    log: newLog,
  };
}

// ─── definePlayground ─────────────────────────────────────────────────────────

const DEFAULT_ARRAY = [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55, 59, 63];

export default definePlayground<BinaryState, BinaryResult>({
  slug: 'search/binary',
  title: 'Binary Search',
  tagline: 'Shrink the search window. Guess fewer times than you think.',
  domain: 'algorithms',
  tags: ['search', 'divide-conquer'],
  featured: false,

  initialState: {
    array: DEFAULT_ARRAY,
    target: 35,
  },

  stateSchema: z.object({
    array: z.array(z.number().int()).min(4).max(16),
    target: z.number().int(),
  }),

  step: {
    init: (state): BinaryResult => initResult(state),
    next: (state, result): BinaryResult => stepBinary(state, result),
    isDone: (result): boolean => result.done,
  },

  render: (ctx) => <BinarySearchView ctx={ctx} />,

  howToPlay: {
    intro: 'Sorted array, halve the search window each step. Log₂(n) guesses max.',
    steps: [
      {
        action: 'Edit the target value',
        effect: 'Search resets — the window starts at the full array again',
        icon: 'type',
      },
      {
        action: 'Click step forward',
        effect: 'One comparison runs — the window shrinks to the left or right half',
        icon: 'click',
      },
      {
        action: 'Watch the lo, mid, hi indicators',
        effect: 'Each step eliminates half the remaining candidates',
        icon: 'observe',
      },
      {
        action: 'Try finding an edge value',
        effect: 'Elements at index 0 or n-1 require the maximum number of steps',
        icon: 'type',
      },
    ],
    notice: [
      'Binary search requires sorted input — the array auto-sorts on reset.',
      'Each step halves the search space: 16 elements need at most 4 comparisons.',
    ],
  },

  presets: [
    {
      label: 'Small (8)',
      description: 'Short array — at most 3 comparisons to find any value',
      state: { array: [3, 11, 19, 27, 35, 43, 51, 59], target: 27 },
    },
    {
      label: 'Medium (16)',
      description: 'Default array size — at most 4 comparisons',
      state: { array: DEFAULT_ARRAY, target: 35 },
    },
    {
      label: 'Find middle',
      description: 'Target is the exact midpoint value — found in 1 comparison',
      state: { array: DEFAULT_ARRAY, target: 31 },
    },
    {
      label: 'Find edge',
      description: 'Target at index 0 — requires max comparisons to reach',
      state: { array: DEFAULT_ARRAY, target: 3 },
    },
  ],

  explain: [
    'Binary search works only on sorted arrays. At each step, it checks the middle element: ',
    'if it equals the target, we\'re done. If the target is smaller, discard the right half. ',
    'If larger, discard the left half. Each comparison eliminates half the remaining candidates.\n\n',
    'This halving behavior gives O(log₂ n) worst-case comparisons. With 16 elements, you need ',
    'at most 4 comparisons. With 1 billion elements, at most 30. Compare that to linear search: ',
    'on average 500 million comparisons for 1 billion elements.\n\n',
    'The precondition — sorted order — is the price you pay for this speed. If you need to search ',
    'an unsorted array even once, binary search only pays off when the sort cost is amortized over ',
    'many subsequent searches.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid      # found at index mid
        elif arr[mid] < target:
            lo = mid + 1    # go right
        else:
            hi = mid - 1    # go left
    return -1               # not found

arr = [3, 7, 11, 15, 19, 23, 27, 31, 35, 39]
print(binary_search(arr, 35))  # 8
print(binary_search(arr, 20))  # -1

# Python stdlib version:
import bisect
idx = bisect.bisect_left(arr, 35)
print(idx if idx < len(arr) and arr[idx] == 35 else -1)`,
  },

  checkYourself: [
    {
      prompt: 'Binary search requires the array to be:',
      options: ['Unique elements only', 'Sorted', 'Numeric values only', 'Shorter than 1000 elements'],
      correct: 1,
    },
    {
      prompt: 'How many comparisons does binary search need in the worst case for 1024 elements?',
      options: ['512', '100', '10', '1024'],
      correct: 2,
    },
  ],
});
