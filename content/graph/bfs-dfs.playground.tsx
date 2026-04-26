import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import BfsDfsView from './bfs-dfs-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type NodeId = string;

export type BfsDfsState = {
  /** Preset graph name */
  preset: 'tree' | 'grid' | 'random';
  startNode: string;
};

export type TraversalNodeState = 'unvisited' | 'frontier' | 'visited';

export type TraversalStep = {
  nodeId: NodeId;
  state: TraversalNodeState;
  discoveredFrom?: NodeId;
};

export type BfsDfsResult = {
  /** Node states for BFS side */
  bfsStates: Record<NodeId, TraversalNodeState>;
  /** Node states for DFS side */
  dfsStates: Record<NodeId, TraversalNodeState>;
  /** BFS queue contents */
  bfsQueue: NodeId[];
  /** DFS stack contents */
  dfsStack: NodeId[];
  bfsVisitOrder: NodeId[];
  dfsVisitOrder: NodeId[];
  bfsDone: boolean;
  dfsDone: boolean;
  step: number;
};

// ─── Graph presets ─────────────────────────────────────────────────────────────

export type PresetGraph = {
  nodes: Array<{ id: NodeId; x: number; y: number }>;
  edges: Array<[NodeId, NodeId]>;
};

export const PRESETS: Record<BfsDfsState['preset'], PresetGraph> = {
  tree: {
    nodes: [
      { id: 'A', x: 200, y: 30 },
      { id: 'B', x: 100, y: 100 },
      { id: 'C', x: 300, y: 100 },
      { id: 'D', x: 50,  y: 170 },
      { id: 'E', x: 150, y: 170 },
      { id: 'F', x: 250, y: 170 },
      { id: 'G', x: 350, y: 170 },
    ],
    edges: [
      ['A','B'], ['A','C'], ['B','D'], ['B','E'], ['C','F'], ['C','G'],
    ],
  },
  grid: {
    nodes: [
      { id: '0', x: 80,  y: 60  }, { id: '1', x: 200, y: 60  }, { id: '2', x: 320, y: 60  },
      { id: '3', x: 80,  y: 150 }, { id: '4', x: 200, y: 150 }, { id: '5', x: 320, y: 150 },
      { id: '6', x: 80,  y: 240 }, { id: '7', x: 200, y: 240 }, { id: '8', x: 320, y: 240 },
    ],
    edges: [
      ['0','1'],['1','2'],['3','4'],['4','5'],['6','7'],['7','8'],
      ['0','3'],['3','6'],['1','4'],['4','7'],['2','5'],['5','8'],
    ],
  },
  random: {
    nodes: [
      { id: 'A', x: 180, y: 40 },
      { id: 'B', x: 80,  y: 120 },
      { id: 'C', x: 280, y: 120 },
      { id: 'D', x: 50,  y: 220 },
      { id: 'E', x: 180, y: 220 },
      { id: 'F', x: 310, y: 220 },
    ],
    edges: [
      ['A','B'], ['A','C'], ['B','D'], ['B','E'], ['C','E'], ['C','F'], ['E','F'],
    ],
  },
};

// ─── Pure BFS / DFS helpers ───────────────────────────────────────────────────

function buildAdjList(edges: Array<[NodeId, NodeId]>): Record<NodeId, NodeId[]> {
  const adj: Record<NodeId, NodeId[]> = {};
  for (const [a, b] of edges) {
    if (!adj[a]) adj[a] = [];
    if (!adj[b]) adj[b] = [];
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj;
}

function initResult(state: BfsDfsState): BfsDfsResult {
  const preset = PRESETS[state.preset];
  const nodeIds = preset.nodes.map((n) => n.id);
  const start = state.startNode && nodeIds.includes(state.startNode)
    ? state.startNode
    : nodeIds[0];

  const initStates: Record<NodeId, TraversalNodeState> = {};
  for (const id of nodeIds) initStates[id] = 'unvisited';

  return {
    bfsStates: { ...initStates, [start]: 'frontier' },
    dfsStates: { ...initStates, [start]: 'frontier' },
    bfsQueue: [start],
    dfsStack: [start],
    bfsVisitOrder: [],
    dfsVisitOrder: [],
    bfsDone: false,
    dfsDone: false,
    step: 0,
  };
}

function stepBfs(
  result: BfsDfsResult,
  adj: Record<NodeId, NodeId[]>
): Partial<BfsDfsResult> {
  if (result.bfsDone || result.bfsQueue.length === 0) return { bfsDone: true };

  const queue = [...result.bfsQueue];
  const states = { ...result.bfsStates };
  const visitOrder = [...result.bfsVisitOrder];

  const current = queue.shift()!;
  states[current] = 'visited';
  visitOrder.push(current);

  for (const neighbor of adj[current] ?? []) {
    if (states[neighbor] === 'unvisited') {
      states[neighbor] = 'frontier';
      queue.push(neighbor);
    }
  }

  return {
    bfsStates: states,
    bfsQueue: queue,
    bfsVisitOrder: visitOrder,
    bfsDone: queue.length === 0,
  };
}

function stepDfs(
  result: BfsDfsResult,
  adj: Record<NodeId, NodeId[]>
): Partial<BfsDfsResult> {
  if (result.dfsDone || result.dfsStack.length === 0) return { dfsDone: true };

  const stack = [...result.dfsStack];
  const states = { ...result.dfsStates };
  const visitOrder = [...result.dfsVisitOrder];

  const current = stack.pop()!;
  if (states[current] === 'visited') {
    return { dfsStack: stack };
  }
  states[current] = 'visited';
  visitOrder.push(current);

  for (const neighbor of (adj[current] ?? []).slice().reverse()) {
    if (states[neighbor] !== 'visited') {
      states[neighbor] = 'frontier';
      stack.push(neighbor);
    }
  }

  return {
    dfsStates: states,
    dfsStack: stack,
    dfsVisitOrder: visitOrder,
    dfsDone: stack.length === 0,
  };
}

function stepBoth(state: BfsDfsState, result: BfsDfsResult): BfsDfsResult {
  if (result.bfsDone && result.dfsDone) return result;
  const preset = PRESETS[state.preset];
  const adj = buildAdjList(preset.edges);
  const bfsPart = result.bfsDone ? {} : stepBfs(result, adj);
  const dfsPart = result.dfsDone ? {} : stepDfs(result, adj);

  return {
    ...result,
    ...bfsPart,
    ...dfsPart,
    step: result.step + 1,
  };
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<BfsDfsState, BfsDfsResult>({
  slug: 'graph/bfs-dfs',
  title: 'BFS vs DFS',
  tagline: 'Same graph. Two strategies. Watch frontiers expand differently.',
  domain: 'algorithms',
  tags: ['graph', 'traversal'],
  featured: true,

  initialState: {
    preset: 'tree',
    startNode: 'A',
  },

  stateSchema: z.object({
    preset: z.enum(['tree', 'grid', 'random']),
    startNode: z.string(),
  }),

  step: {
    init: (state): BfsDfsResult => initResult(state),
    next: (state, result): BfsDfsResult => stepBoth(state, result),
    isDone: (result): boolean => result.bfsDone && result.dfsDone,
  },

  render: (ctx) => <BfsDfsView ctx={ctx} />,

  howToPlay: {
    intro: 'Same graph, two strategies. BFS explores layer by layer; DFS dives deep first.',
    steps: [
      {
        action: 'Click a node to set it as the start',
        effect: 'Both BFS and DFS reset with that node as the frontier',
        icon: 'click',
      },
      {
        action: 'Click step forward',
        effect: 'Both algorithms advance one move — watch queue and stack update separately',
        icon: 'click',
      },
      {
        action: 'Hover over visited nodes',
        effect: 'Tooltip shows discovery order — compare BFS vs DFS numbering',
        icon: 'hover',
      },
      {
        action: 'Switch to the Grid preset',
        effect: 'BFS expands outward like a ripple; DFS probes a single corridor first',
        icon: 'click',
      },
    ],
    notice: [
      'BFS finds shortest paths in unweighted graphs; DFS does not guarantee this.',
      'The only algorithmic difference is queue (BFS) vs stack (DFS).',
    ],
  },

  presets: [
    {
      label: 'Tree',
      description: 'Classic 7-node binary tree — clear layer-by-layer contrast',
      state: { preset: 'tree', startNode: 'A' },
    },
    {
      label: 'Grid',
      description: '3x3 grid — BFS ripple pattern is most visible here',
      state: { preset: 'grid', startNode: '0' },
    },
    {
      label: 'Cycle',
      description: 'Random graph with back-edges — watch how each handles cycles',
      state: { preset: 'random', startNode: 'A' },
    },
  ],

  explain: [
    'BFS (Breadth-First Search) uses a queue — it explores all neighbors at the current depth before ',
    'going deeper. On an unweighted graph, BFS always finds the shortest path. The frontier expands ',
    'outward like a ripple.\n\n',
    'DFS (Depth-First Search) uses a stack — it goes as deep as possible down one path before backtracking. ',
    'DFS uses less memory than BFS on wide graphs and is the foundation of topological sort, ',
    'cycle detection, and connected components. The frontier follows a single probe until it hits a dead end.\n\n',
    'The key insight: the only difference between the two algorithms is the data structure — swap the ',
    'queue for a stack and BFS becomes DFS.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `from collections import deque

def bfs(graph, start):
    visited = set()
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()  # FIFO
        if node in visited: continue
        visited.add(node)
        order.append(node)
        for neighbor in graph[node]:
            if neighbor not in visited:
                queue.append(neighbor)
    return order

def dfs(graph, start):
    visited = set()
    stack = [start]
    order = []
    while stack:
        node = stack.pop()  # LIFO
        if node in visited: continue
        visited.add(node)
        order.append(node)
        for neighbor in graph[node]:
            if neighbor not in visited:
                stack.append(neighbor)
    return order`,
  },

  checkYourself: [
    {
      prompt: 'Which algorithm guarantees the shortest path in an unweighted graph?',
      options: ['DFS', 'BFS', 'Both equally', 'Neither'],
      correct: 1,
    },
    {
      prompt: 'The only difference between BFS and DFS implementations is:',
      options: [
        'The graph representation',
        'The data structure (queue vs stack)',
        'The starting node',
        'The visited set',
      ],
      correct: 1,
    },
  ],
});
