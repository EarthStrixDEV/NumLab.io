import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import HeapifyView from './heapify-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type HeapType = 'min' | 'max';

export type HeapifyState = {
  heap: number[];
  heapType: HeapType;
};

export type HeapAction = {
  type: 'push' | 'pop' | 'sift-up' | 'sift-down' | 'swap';
  indices: [number, number?];
  value?: number;
};

export type HeapifyResult = {
  heap: number[];
  /** Indices currently highlighted (swapping) */
  swappingIndices: number[];
  /** Index of newly inserted node */
  newIndex: number;
  /** Last popped value */
  lastPopped: number | null;
  heapType: HeapType;
  /** Action log */
  log: string[];
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function parentIdx(i: number) { return Math.floor((i - 1) / 2); }
function leftIdx(i: number)   { return 2 * i + 1; }
function rightIdx(i: number)  { return 2 * i + 2; }

function compare(a: number, b: number, type: HeapType): boolean {
  return type === 'min' ? a < b : a > b;
}

function heapPush(heap: number[], val: number, type: HeapType): { heap: number[]; newIdx: number; log: string[] } {
  const arr = [...heap, val];
  let i = arr.length - 1;
  const log: string[] = [`push(${val}) at index ${i}`];

  // Sift up
  while (i > 0) {
    const parent = parentIdx(i);
    if (compare(arr[i], arr[parent], type)) {
      const tmp = arr[i]; arr[i] = arr[parent]; arr[parent] = tmp;
      log.push(`swap(${i}, ${parent}): ${arr[parent]} ↑ ${arr[i]}`);
      i = parent;
    } else break;
  }

  return { heap: arr, newIdx: i, log };
}

function heapPop(heap: number[], type: HeapType): { heap: number[]; popped: number | null; log: string[] } {
  if (heap.length === 0) return { heap: [], popped: null, log: ['heap is empty'] };
  const arr = [...heap];
  const popped = arr[0];
  const log: string[] = [`pop() → ${popped}`];

  arr[0] = arr[arr.length - 1];
  arr.pop();

  // Sift down
  let i = 0;
  while (true) {
    const l = leftIdx(i);
    const r = rightIdx(i);
    let target = i;
    if (l < arr.length && compare(arr[l], arr[target], type)) target = l;
    if (r < arr.length && compare(arr[r], arr[target], type)) target = r;
    if (target === i) break;
    const tmp = arr[i]; arr[i] = arr[target]; arr[target] = tmp;
    log.push(`swap(${i}, ${target}): ${arr[target]} ↓ ${arr[i]}`);
    i = target;
  }

  return { heap: arr, popped, log };
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<HeapifyState, HeapifyResult>({
  slug: 'tree/heapify',
  title: 'Heapify',
  tagline: 'Push and pop. Watch the heap re-balance after every move.',
  domain: 'algorithms',
  tags: ['tree', 'heap'],
  featured: false,

  initialState: {
    heap: [1, 3, 5, 8, 12, 7, 10],
    heapType: 'min',
  },

  stateSchema: z.object({
    heap: z.array(z.number().int().min(1).max(999)).max(15),
    heapType: z.enum(['min', 'max']),
  }),

  // Heapify uses compute pattern — state IS the result
  compute: (state): HeapifyResult => ({
    heap: state.heap,
    swappingIndices: [],
    newIndex: -1,
    lastPopped: null,
    heapType: state.heapType,
    log: [],
  }),

  render: (ctx) => <HeapifyView ctx={ctx} heapPush={heapPush} heapPop={heapPop} />,

  howToPlay: {
    intro: 'Heap maintains min or max at root. Push bubbles up; pop sifts down.',
    steps: [
      {
        action: 'Click Push and enter a value',
        effect: 'The new node appears at the bottom-left and sifts up until heap order is satisfied',
        icon: 'click',
      },
      {
        action: 'Click Pop',
        effect: 'The root is removed, the last node takes its place, and sifts down',
        icon: 'click',
      },
      {
        action: 'Toggle Min / Max heap',
        effect: 'The tree re-orders so the minimum or maximum sits at the root',
        icon: 'click',
      },
      {
        action: 'Observe the array row below the tree',
        effect: 'Index 2i+1 and 2i+2 are children; (i-1)/2 is the parent',
        icon: 'observe',
      },
    ],
    notice: [
      'Array index 2i+1 = left child, 2i+2 = right child, (i-1)/2 = parent.',
      'Both push and pop touch at most O(log n) nodes — the tree height.',
    ],
  },

  presets: [
    {
      label: 'Empty',
      description: 'Start from scratch — push values to build the heap',
      state: { heap: [], heapType: 'min' },
    },
    {
      label: 'Random 7',
      description: 'Seven pre-loaded values in a valid min-heap',
      state: { heap: [1, 3, 5, 8, 12, 7, 10], heapType: 'min' },
    },
    {
      label: 'Max heap',
      description: 'Same values rearranged for max-heap property',
      state: { heap: [12, 8, 10, 3, 7, 1, 5], heapType: 'max' },
    },
  ],

  explain: [
    'A heap is a complete binary tree satisfying the heap property: in a min-heap, every parent is ',
    'smaller than its children (the root holds the minimum). In a max-heap, every parent is larger.\n\n',
    'Push inserts the new element at the end and sifts it up: repeatedly swap with the parent while ',
    'the heap property is violated. Pop removes the root (min or max), places the last element there, ',
    'then sifts it down: repeatedly swap with the smaller (min-heap) or larger (max-heap) child.\n\n',
    'Both operations touch at most O(log n) nodes — the height of the tree — making heaps ideal ',
    'for priority queues and heap sort.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `import heapq

# Python's heapq is a min-heap
heap = []

# Push (sift-up internally)
heapq.heappush(heap, 5)   # [5]
heapq.heappush(heap, 1)   # [1, 5]
heapq.heappush(heap, 8)   # [1, 5, 8]

# Pop (sift-down internally)
print(heapq.heappop(heap))  # 1 — always the minimum

# Max-heap: negate values
max_heap = []
for val in [5, 1, 8, 3]:
    heapq.heappush(max_heap, -val)
print(-heapq.heappop(max_heap))  # 8`,
  },
});
