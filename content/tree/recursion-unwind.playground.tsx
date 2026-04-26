import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import RecursionUnwindView from './recursion-unwind-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type FunctionName = 'factorial' | 'fibonacci' | 'binary-search';

export type RecursionState = {
  fnName: FunctionName;
  n: number;
};

export type FrameStatus = 'active' | 'pending' | 'returned';

export type RecursionFrame = {
  id: string;
  label: string;
  args: string;
  returnVal?: string;
  status: FrameStatus;
  depth: number;
};

export type RecursionResult = {
  frames: RecursionFrame[];
  /** All frames seen at this step (for the call tree) */
  allFrames: RecursionFrame[];
  step: number;
  totalSteps: number;
  done: boolean;
  finalResult: string | null;
};

// ─── Frame trace builders ─────────────────────────────────────────────────────

type TraceStep = {
  frames: RecursionFrame[];
  finalResult?: string;
};

function buildFactorialTrace(n: number): TraceStep[] {
  const steps: TraceStep[] = [];

  function trace(n: number, frameStack: RecursionFrame[], idCounter: { val: number }): number {
    const id = `f${idCounter.val++}`;
    const frame: RecursionFrame = {
      id,
      label: `factorial(${n})`,
      args: `n = ${n}`,
      status: 'active',
      depth: frameStack.length,
    };
    const newStack = [...frameStack.map((f) => ({ ...f, status: 'pending' as FrameStatus })), frame];
    steps.push({ frames: newStack });

    if (n <= 1) {
      const returned = [...newStack.slice(0, -1).map((f) => ({ ...f })), { ...frame, returnVal: '1', status: 'returned' as FrameStatus }];
      steps.push({ frames: returned });
      return 1;
    }
    const sub = trace(n - 1, newStack, idCounter);
    const result = n * sub;
    const returned = [...newStack.slice(0, -1).map((f) => ({ ...f })), { ...frame, returnVal: String(result), status: 'returned' as FrameStatus }];
    steps.push({ frames: returned });
    return result;
  }

  const counter = { val: 0 };
  trace(n, [], counter);
  const last = steps[steps.length - 1];
  if (last) {
    steps.push({ frames: last.frames, finalResult: last.frames[0]?.returnVal });
  }
  return steps;
}

function buildFibTrace(n: number): TraceStep[] {
  const steps: TraceStep[] = [];
  const idCounter = { val: 0 };

  function trace(k: number, frameStack: RecursionFrame[]): number {
    const id = `f${idCounter.val++}`;
    const frame: RecursionFrame = {
      id,
      label: `fib(${k})`,
      args: `n = ${k}`,
      status: 'active',
      depth: frameStack.length,
    };
    const newStack = [...frameStack.map((f) => ({ ...f, status: 'pending' as FrameStatus })), frame];
    steps.push({ frames: newStack });

    if (k <= 1) {
      const returned = [...newStack.slice(0, -1), { ...frame, returnVal: String(k), status: 'returned' as FrameStatus }];
      steps.push({ frames: returned });
      return k;
    }
    const a = trace(k - 1, newStack);
    const b = trace(k - 2, newStack);
    const result = a + b;
    const returned = [...newStack.slice(0, -1), { ...frame, returnVal: String(result), status: 'returned' as FrameStatus }];
    steps.push({ frames: returned });
    return result;
  }

  trace(n, []);
  const last = steps[steps.length - 1];
  if (last) steps.push({ frames: last.frames, finalResult: last.frames[0]?.returnVal });
  return steps;
}

function buildBinarySearchTrace(n: number): TraceStep[] {
  const steps: TraceStep[] = [];
  const idCounter = { val: 0 };
  const arr = Array.from({ length: n }, (_, i) => i * 2 + 1); // [1,3,5,7,...]
  const target = arr[Math.floor(n * 0.7)];

  function trace(lo: number, hi: number, frameStack: RecursionFrame[]): number {
    const id = `f${idCounter.val++}`;
    const mid = Math.floor((lo + hi) / 2);
    const frame: RecursionFrame = {
      id,
      label: `search(${lo}, ${hi})`,
      args: `lo=${lo} hi=${hi} mid=${mid} arr[mid]=${arr[mid]}`,
      status: 'active',
      depth: frameStack.length,
    };
    const newStack = [...frameStack.map((f) => ({ ...f, status: 'pending' as FrameStatus })), frame];
    steps.push({ frames: newStack });

    if (lo > hi) {
      const returned = [...newStack.slice(0, -1), { ...frame, returnVal: '-1', status: 'returned' as FrameStatus }];
      steps.push({ frames: returned });
      return -1;
    }
    if (arr[mid] === target) {
      const returned = [...newStack.slice(0, -1), { ...frame, returnVal: String(mid), status: 'returned' as FrameStatus }];
      steps.push({ frames: returned });
      return mid;
    }

    let result: number;
    if (arr[mid] < target) {
      result = trace(mid + 1, hi, newStack);
    } else {
      result = trace(lo, mid - 1, newStack);
    }
    const returned = [...newStack.slice(0, -1), { ...frame, returnVal: String(result), status: 'returned' as FrameStatus }];
    steps.push({ frames: returned });
    return result;
  }

  trace(0, n - 1, []);
  const last = steps[steps.length - 1];
  if (last) steps.push({ frames: last.frames, finalResult: last.frames[0]?.returnVal });
  return steps;
}

function buildTrace(state: RecursionState): TraceStep[] {
  const safeN = Math.max(1, Math.min(state.n, state.fnName === 'fibonacci' ? 6 : state.fnName === 'factorial' ? 8 : 10));
  if (state.fnName === 'factorial') return buildFactorialTrace(safeN);
  if (state.fnName === 'fibonacci') return buildFibTrace(safeN);
  return buildBinarySearchTrace(safeN);
}

function initResult(state: RecursionState): RecursionResult {
  const trace = buildTrace(state);
  return {
    frames: trace[0]?.frames ?? [],
    allFrames: trace[0]?.frames ?? [],
    step: 0,
    totalSteps: trace.length,
    done: trace.length <= 1,
    finalResult: null,
  };
}

function stepRecursion(state: RecursionState, result: RecursionResult): RecursionResult {
  if (result.done) return result;
  const trace = buildTrace(state);
  const nextStep = result.step + 1;
  const entry = trace[nextStep];
  if (!entry) return { ...result, done: true };
  return {
    frames: entry.frames,
    allFrames: [...result.allFrames, ...entry.frames.filter((f) => !result.allFrames.find((af) => af.id === f.id))],
    step: nextStep,
    totalSteps: trace.length,
    done: nextStep >= trace.length - 1,
    finalResult: entry.finalResult ?? result.finalResult ?? null,
  };
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<RecursionState, RecursionResult>({
  slug: 'tree/recursion-unwind',
  title: 'Recursion Unwinder',
  tagline: 'Call a recursive function. Watch the call stack grow and shrink.',
  domain: 'algorithms',
  tags: ['recursion', 'stack'],
  featured: false,

  initialState: {
    fnName: 'factorial',
    n: 5,
  },

  stateSchema: z.object({
    fnName: z.enum(['factorial', 'fibonacci', 'binary-search']),
    n: z.number().int().min(1).max(10),
  }),

  step: {
    init: (state): RecursionResult => initResult(state),
    next: (state, result): RecursionResult => stepRecursion(state, result),
    isDone: (result): boolean => result.done,
  },

  render: (ctx) => <RecursionUnwindView ctx={ctx} />,

  howToPlay: {
    intro: 'Recursion pushes frames onto a stack. Returning unwinds them back up.',
    steps: [
      {
        action: 'Pick a function from the selector',
        effect: 'The call tree and frame stack reset for the chosen function',
        icon: 'click',
      },
      {
        action: 'Adjust n with the input',
        effect: 'More frames push onto the stack before unwinding begins',
        icon: 'type',
      },
      {
        action: 'Click step forward',
        effect: 'One frame pushes or pops — watch active, pending, and returned states',
        icon: 'click',
      },
      {
        action: 'Observe the call tree panel',
        effect: 'Each node represents one frame; depth shows how deep recursion goes',
        icon: 'observe',
      },
    ],
    notice: [
      'Base case stops recursion — without it, frames push until the stack overflows.',
      'Each frame remembers its pending work until the recursive call returns.',
    ],
  },

  presets: [
    {
      label: 'Factorial(5)',
      description: 'Linear recursion — one frame at a time, clean unwind',
      state: { fnName: 'factorial', n: 5 },
    },
    {
      label: 'Fibonacci(6)',
      description: 'Tree recursion — each call spawns two sub-calls',
      state: { fnName: 'fibonacci', n: 6 },
    },
    {
      label: 'Binary search(8)',
      description: 'Divide-and-conquer recursion — log-depth halving',
      state: { fnName: 'binary-search', n: 8 },
    },
  ],

  explain: [
    'Every function call creates a stack frame — a region of memory holding local variables and the ',
    'return address. Recursive functions keep pushing frames until they reach the base case, then ',
    'each frame resolves its return value and pops off the stack.\n\n',
    'The two key parts of any recursive function:\n',
    '  Base case — the condition where recursion stops (e.g. n ≤ 1 for factorial)\n',
    '  Recursive case — the function calling itself with a smaller input\n\n',
    'Without a base case, or if the base case is never reached, recursion produces a stack overflow. ',
    'Each language has a maximum call stack depth — Python\'s default is 1000 frames.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `import sys
sys.setrecursionlimit(1000)  # default

def factorial(n):
    # Base case
    if n <= 1:
        return 1
    # Recursive case — pushes a new frame
    return n * factorial(n - 1)

def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)  # two recursive calls!

print(factorial(5))   # 120
print(fibonacci(6))   # 8

# Iterative version avoids stack frames entirely:
def factorial_iter(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result`,
  },

  checkYourself: [
    {
      prompt: 'What happens if a recursive function has no base case?',
      options: [
        'It returns 0',
        'It runs until it produces a result',
        'It causes a stack overflow',
        'Python automatically stops it',
      ],
      correct: 2,
    },
    {
      prompt: 'How many stack frames does factorial(5) create?',
      options: ['1', '5', '10', '120'],
      correct: 1,
    },
  ],
});
