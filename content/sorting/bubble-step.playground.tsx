import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import SortBars from '@numlab/viz/SortBars';

type SortingState = {
  array: number[];
};

type SortingResult = {
  array: number[];
  i: number;
  j: number;
  swaps: number;
  compares: number;
  done: boolean;
};

function BubbleRender({
  state,
  result,
  setState,
}: {
  state: SortingState;
  result: SortingResult;
  setState: (s: SortingState | ((p: SortingState) => SortingState)) => void;
}) {
  // sorted region: last `i` elements are in final position
  const sortedIndices = result.done
    ? result.array.map((_, idx) => idx)
    : Array.from({ length: result.i }, (_, k) => result.array.length - 1 - k);

  // currently comparing pair (peach)
  const compareIndices = result.done ? [] : [result.j, result.j + 1].filter(
    (idx) => idx < result.array.length - result.i
  );

  return (
    <div className="bubble-layout">
      {/* ── Output zone (bars) ─────────────────────────── */}
      <div className="bubble-stage">
        <div className="bubble-stage-head">
          <div className="zone-label">
            <span className="zone-dot peach" />
            output · comparison state
          </div>
          {/* Stat pills — top-right of output zone */}
          <div className="bubble-stat-pills" aria-label="sort statistics">
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">compares</span>
              <span className="bubble-stat-pill-val">{result.compares}</span>
            </span>
            <span className="bubble-stat-pill">
              <span className="bubble-stat-pill-label">swaps</span>
              <span className="bubble-stat-pill-val">{result.swaps}</span>
            </span>
          </div>
        </div>

        <SortBars
          array={result.array}
          highlightIndices={compareIndices}
          sortedIndices={sortedIndices}
          width={520}
          height={220}
        />
      </div>

      {/* ── Input zone (sidebar) ────────────────────────── */}
      <div className="bubble-sidebar">
        <div className="zone-label">
          <span className="zone-dot peach" />
          input · array values
        </div>
        <div className="bubble-input-row">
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

        <div className="bubble-stats">
          <div className="stat-row">
            <span className="stat-label">pass</span>
            <span className="stat-val">{result.i + 1}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">position</span>
            <span className="stat-val">j = {result.j}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">status</span>
            <span className={`stat-val ${result.done ? 'done' : ''}`}>
              {result.done ? 'sorted' : 'sorting'}
            </span>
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
    </div>
  );
}

export default definePlayground<SortingState, SortingResult>({
  slug: 'sorting/bubble-step',
  title: 'Bubble Sort',
  tagline: 'Step through bubble sort one comparison at a time.',
  domain: 'algorithms',
  tags: ['sorting', 'comparison'],
  featured: true,

  initialState: {
    array: [5, 2, 8, 1, 9, 3, 7, 4, 6],
  },

  stateSchema: z.object({
    array: z.array(z.number()).min(2).max(20),
  }),

  step: {
    init: ({ array }): SortingResult => ({
      array: [...array],
      i: 0,
      j: 0,
      swaps: 0,
      compares: 0,
      done: false,
    }),

    next: (state, result): SortingResult => {
      if (result.done) {
        return result;
      }

      const arr = [...result.array];
      const n = arr.length;
      let { i, j, swaps, compares } = result;

      compares += 1;
      if (arr[j] > arr[j + 1]) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        swaps += 1;
      }

      j += 1;
      if (j >= n - 1 - i) {
        j = 0;
        i += 1;
      }

      const done = i >= n - 1;

      return { array: arr, i, j, swaps, compares, done };
    },

    isDone: (result): boolean => result.done,
  },

  render: (ctx) =>
    React.createElement(BubbleRender, ctx as Parameters<typeof BubbleRender>[0]),

  howToPlay: {
    intro: 'Bubble sort compares adjacent pairs and swaps when out of order. Simple but O(n²).',
    steps: [
      {
        action: 'Edit any number in the input row',
        effect: 'The array resets and sorting starts fresh from the new values',
        icon: 'type',
      },
      {
        action: 'Click play',
        effect: 'Each tick advances one comparison — watch the highlighted pair',
        icon: 'click',
      },
      {
        action: 'Drag the speed slider right',
        effect: 'Steps fire faster — useful for watching the sorted boundary grow',
        icon: 'slide',
      },
      {
        action: 'Observe the sage-colored region',
        effect: 'Each pass locks one more element into its final position at the right',
        icon: 'observe',
      },
    ],
    notice: [
      'Each full pass guarantees the largest unsorted element reaches its final slot.',
      'Compares always reach O(n²) regardless of input order.',
    ],
  },

  presets: [
    {
      label: 'Nearly sorted',
      description: 'One swap away — best-case neighbor',
      state: { array: [1, 2, 3, 5, 4, 6, 7, 8, 9] },
    },
    {
      label: 'Reversed',
      description: 'Worst case — maximum swaps needed',
      state: { array: [9, 8, 7, 6, 5, 4, 3, 2, 1] },
    },
    {
      label: 'Random',
      description: 'Average case with mixed values',
      state: { array: [5, 2, 8, 1, 9, 3, 7, 4, 6] },
    },
  ],

  explain: [
    'Bubble sort repeatedly steps through the array, comparing adjacent elements and swapping them ',
    'if they are in the wrong order. After each full pass, the largest unsorted element has ',
    '"bubbled" to its final position at the end of the unsorted region. ',
    'The algorithm terminates after n-1 passes where n is the array length.',
    '\n\n',
    'In the worst case (reverse-sorted input), bubble sort performs O(n²) comparisons and swaps. ',
    'In the best case (already sorted), an optimized variant can detect completion in a single pass. ',
    'The step-by-step view here shows each comparison and swap as a discrete event, ',
    'making the progression of the sorted boundary visible at each tick.',
  ].join(''),
});
