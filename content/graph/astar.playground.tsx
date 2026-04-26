import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import AstarView from './astar-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type HeuristicType = 'manhattan' | 'euclidean' | 'zero';

export type AstarState = {
  walls: number[];      // flat indices of wall cells (rows * cols + col)
  startIdx: number;
  endIdx: number;
  heuristic: HeuristicType;
  rows: number;
  cols: number;
};

export type CellCost = {
  g: number;
  h: number;
  f: number;
  parent: number | null;
};

export type AstarResult = {
  /** open set indices */
  open: number[];
  /** closed set indices */
  closed: number[];
  /** final path indices (filled when done) */
  path: number[];
  costs: Record<number, CellCost>;
  done: boolean;
  found: boolean;
  step: number;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function idxToRC(idx: number, cols: number): [number, number] {
  return [Math.floor(idx / cols), idx % cols];
}

function rcToIdx(r: number, c: number, cols: number): number {
  return r * cols + c;
}

function heuristic(fromIdx: number, toIdx: number, cols: number, type: HeuristicType): number {
  const [r1, c1] = idxToRC(fromIdx, cols);
  const [r2, c2] = idxToRC(toIdx, cols);
  if (type === 'zero') return 0;
  if (type === 'euclidean') return Math.sqrt((r1 - r2) ** 2 + (c1 - c2) ** 2);
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}

function getNeighbors(idx: number, rows: number, cols: number, walls: Set<number>): number[] {
  const [r, c] = idxToRC(idx, cols);
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  return dirs
    .map(([dr, dc]) => [r + dr, c + dc] as [number, number])
    .filter(([nr, nc]) => nr >= 0 && nr < rows && nc >= 0 && nc < cols)
    .map(([nr, nc]) => rcToIdx(nr, nc, cols))
    .filter((nIdx) => !walls.has(nIdx));
}

function reconstructPath(endIdx: number, costs: Record<number, CellCost>): number[] {
  const path: number[] = [];
  let cur: number | null = endIdx;
  while (cur !== null) {
    path.unshift(cur);
    cur = costs[cur]?.parent ?? null;
  }
  return path;
}

export function initAstarResult(state: AstarState): AstarResult {
  const { startIdx, endIdx, cols, heuristic: hType } = state;
  const h = heuristic(startIdx, endIdx, cols, hType);
  return {
    open: [startIdx],
    closed: [],
    path: [],
    costs: { [startIdx]: { g: 0, h, f: h, parent: null } },
    done: false,
    found: false,
    step: 0,
  };
}

export function stepAstar(state: AstarState, result: AstarResult): AstarResult {
  if (result.done) return result;
  const wallSet = new Set(state.walls);

  const open = [...result.open];
  if (open.length === 0) return { ...result, done: true, found: false };

  // Pick node with lowest f
  let bestIdx = 0;
  for (let i = 1; i < open.length; i++) {
    const fa = result.costs[open[i]]?.f ?? Infinity;
    const fb = result.costs[open[bestIdx]]?.f ?? Infinity;
    if (fa < fb) bestIdx = i;
  }
  const current = open[bestIdx];
  const newOpen = open.filter((_, i) => i !== bestIdx);
  const newClosed = [...result.closed, current];
  const newCosts = { ...result.costs };

  if (current === state.endIdx) {
    const path = reconstructPath(current, newCosts);
    return { ...result, open: newOpen, closed: newClosed, costs: newCosts, path, done: true, found: true, step: result.step + 1 };
  }

  const neighbors = getNeighbors(current, state.rows, state.cols, wallSet);
  for (const nb of neighbors) {
    if (newClosed.includes(nb)) continue;
    const gNew = (newCosts[current]?.g ?? 0) + 1;
    if (newCosts[nb] !== undefined && gNew >= newCosts[nb].g) continue;
    const h = heuristic(nb, state.endIdx, state.cols, state.heuristic);
    newCosts[nb] = { g: gNew, h, f: gNew + h, parent: current };
    if (!newOpen.includes(nb)) newOpen.push(nb);
  }

  return { ...result, open: newOpen, closed: newClosed, costs: newCosts, step: result.step + 1 };
}

// ─── Default 20x20 state ──────────────────────────────────────────────────────

const ROWS = 15;
const COLS = 20;

const DEFAULT_WALLS: number[] = [
  // Simple L-shaped wall
  ...Array.from({ length: 8 }, (_, i) => rcToIdx(3, i + 4, COLS)),
  ...Array.from({ length: 6 }, (_, i) => rcToIdx(3 + i, 12, COLS)),
];

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<AstarState, AstarResult>({
  slug: 'graph/astar',
  title: 'A* Pathfinder',
  tagline: 'Drop start and end. Watch the heuristic find the shortest path.',
  domain: 'algorithms',
  tags: ['graph', 'pathfinding'],
  featured: true,

  initialState: {
    walls: DEFAULT_WALLS,
    startIdx: rcToIdx(7, 1, COLS),
    endIdx: rcToIdx(7, 18, COLS),
    heuristic: 'manhattan',
    rows: ROWS,
    cols: COLS,
  },

  stateSchema: z.object({
    walls: z.array(z.number().int().min(0)),
    startIdx: z.number().int().min(0),
    endIdx: z.number().int().min(0),
    heuristic: z.enum(['manhattan', 'euclidean', 'zero']),
    rows: z.number().int().min(5).max(20),
    cols: z.number().int().min(5).max(20),
  }),

  step: {
    init: (state): AstarResult => initAstarResult(state),
    next: (state, result): AstarResult => stepAstar(state, result),
    isDone: (result): boolean => result.done,
  },

  render: (ctx) => <AstarView ctx={ctx} />,

  howToPlay: {
    intro: 'Drop start and end. A* uses a heuristic to find the shortest path fast.',
    steps: [
      {
        action: 'Click any empty cell to toggle a wall on or off',
        effect: 'The grid updates — walls block pathfinding',
        icon: 'click',
      },
      {
        action: 'Drag the start or end marker to a new cell',
        effect: 'The algorithm resets and re-runs from the new positions',
        icon: 'drag',
      },
      {
        action: 'Click play',
        effect: 'A* expands cells in f = g + h order — watch the open set narrow toward the goal',
        icon: 'click',
      },
      {
        action: 'Switch heuristic to Zero',
        effect: 'Zero heuristic = Dijkstra — it explores many more cells before finding the path',
        icon: 'click',
      },
      {
        action: 'Hover over explored cells',
        effect: 'See the g, h, and f cost values for each cell',
        icon: 'hover',
      },
    ],
    notice: [
      'Manhattan heuristic works best on grids with 4-directional movement.',
      'Zero heuristic turns A* into Dijkstra — optimal but explores far more cells.',
    ],
  },

  presets: [
    {
      label: 'Empty',
      description: 'Open grid — heuristic focuses the search directly at the goal',
      state: {
        walls: [],
        startIdx: rcToIdx(7, 1, COLS),
        endIdx: rcToIdx(7, 18, COLS),
        heuristic: 'manhattan',
        rows: ROWS,
        cols: COLS,
      },
    },
    {
      label: 'With obstacle',
      description: 'L-shaped wall — A* routes around efficiently',
      state: {
        walls: DEFAULT_WALLS,
        startIdx: rcToIdx(7, 1, COLS),
        endIdx: rcToIdx(7, 18, COLS),
        heuristic: 'manhattan',
        rows: ROWS,
        cols: COLS,
      },
    },
    {
      label: 'Dijkstra mode',
      description: 'Zero heuristic on open grid — compare cell count with Manhattan',
      state: {
        walls: [],
        startIdx: rcToIdx(7, 1, COLS),
        endIdx: rcToIdx(7, 18, COLS),
        heuristic: 'zero',
        rows: ROWS,
        cols: COLS,
      },
    },
  ],

  explain: [
    'A* (A-star) is an informed search algorithm that finds the shortest path in a weighted graph. ',
    'It maintains a priority queue (open set) ordered by f = g + h, where g is the actual cost from ',
    'the start and h is a heuristic estimate to the goal.\n\n',
    'The heuristic is the key: with h = 0 (no information), A* degrades to Dijkstra\'s algorithm and ',
    'explores all equally-cost cells. With Manhattan distance as h, A* focuses its search toward the ',
    'goal and typically explores far fewer cells — especially in open space.\n\n',
    'A* is optimal when the heuristic is admissible — it never overestimates the true cost. ',
    'Manhattan distance is admissible on grids with 4-directional movement.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `import heapq

def astar(grid, start, end):
    rows, cols = len(grid), len(grid[0])
    def h(a, b): return abs(a[0]-b[0]) + abs(a[1]-b[1])  # Manhattan
    open_set = [(h(start, end), 0, start, None)]
    came_from = {}
    g_score = {start: 0}
    while open_set:
        f, g, current, parent = heapq.heappop(open_set)
        if current in came_from: continue
        came_from[current] = parent
        if current == end:
            path = []
            while current: path.append(current); current = came_from[current]
            return path[::-1]
        r, c = current
        for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr, nc = r+dr, c+dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:
                ng = g + 1
                if ng < g_score.get((nr,nc), float('inf')):
                    g_score[(nr,nc)] = ng
                    heapq.heappush(open_set, (ng+h((nr,nc),end), ng, (nr,nc), current))
    return []`,
  },

  checkYourself: [
    {
      prompt: 'Setting the heuristic h to 0 makes A* equivalent to which algorithm?',
      options: ['Greedy Best-First', 'Dijkstra\'s algorithm', 'Bellman-Ford', 'BFS'],
      correct: 1,
    },
    {
      prompt: 'What does "admissible heuristic" mean?',
      options: [
        'It always gives the exact cost',
        'It never overestimates the true remaining cost',
        'It never underestimates the true remaining cost',
        'It runs in constant time',
      ],
      correct: 1,
    },
  ],
});
