import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import LogicGatesView from './logic-gates-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type GateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR';

type Wire = {
  id: string;
  fromGate: string;  // gate id or 'input-A'/'input-B'/'input-C'
  toGate: string;    // gate id or 'output'
  toPort: number;    // 0 or 1 (input port on target gate)
};

type Gate = {
  id: string;
  type: GateType;
  x: number;  // grid column (0-4)
  y: number;  // grid row (0-3)
};

type LogicState = {
  inputA: boolean;
  inputB: boolean;
  inputC: boolean;
  gates: Gate[];
  wires: Wire[];
  numInputs: 2 | 3 | 4;
  inputD: boolean;
};

type LogicResult = {
  output: boolean;
  gateOutputs: Record<string, boolean>;
  truthTable: { inputs: boolean[]; output: boolean }[];
};

// ─── Gate evaluation ─────────────────────────────────────────────────────────

function evalGate(type: GateType, inputs: boolean[]): boolean {
  const [a = false, b = false] = inputs;
  switch (type) {
    case 'AND':  return inputs.length >= 2 ? a && b : false;
    case 'OR':   return inputs.length >= 2 ? a || b : false;
    case 'NOT':  return !a;
    case 'NAND': return inputs.length >= 2 ? !(a && b) : true;
    case 'NOR':  return inputs.length >= 2 ? !(a || b) : true;
    case 'XOR':  return inputs.length >= 2 ? a !== b : false;
    default:     return false;
  }
}

function evaluateCircuit(
  gates: Gate[],
  wires: Wire[],
  inputValues: Record<string, boolean>,
): Record<string, boolean> {
  const gateOutputs: Record<string, boolean> = { ...inputValues };

  // Topological evaluation (up to 10 passes for cycles guard)
  for (let pass = 0; pass < 10; pass++) {
    for (const gate of gates) {
      // Gather inputs for this gate
      const incoming = wires.filter((w) => w.toGate === gate.id);
      const inputs: boolean[] = [false, false];
      for (const w of incoming) {
        const val = gateOutputs[w.fromGate] ?? false;
        inputs[w.toPort] = val;
      }
      gateOutputs[gate.id] = evalGate(gate.type, inputs);
    }
  }
  return gateOutputs;
}

// ─── Default circuit: Half Adder ──────────────────────────────────────────────

const DEFAULT_GATES: Gate[] = [
  { id: 'xor1', type: 'XOR', x: 2, y: 0 },
  { id: 'and1', type: 'AND', x: 2, y: 2 },
];

const DEFAULT_WIRES: Wire[] = [
  { id: 'w1', fromGate: 'input-A', toGate: 'xor1', toPort: 0 },
  { id: 'w2', fromGate: 'input-B', toGate: 'xor1', toPort: 1 },
  { id: 'w3', fromGate: 'input-A', toGate: 'and1', toPort: 0 },
  { id: 'w4', fromGate: 'input-B', toGate: 'and1', toPort: 1 },
];

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<LogicState, LogicResult>({
  slug: 'digital/logic-gates',
  title: 'Logic Gate Builder',
  tagline: 'Wire AND, OR, NOT, XOR. Build any boolean expression.',
  domain: 'engineering',
  tags: ['digital', 'boolean'],

  initialState: {
    inputA: false,
    inputB: false,
    inputC: false,
    inputD: false,
    numInputs: 2,
    gates: DEFAULT_GATES,
    wires: DEFAULT_WIRES,
  },

  stateSchema: z.object({
    inputA: z.boolean(),
    inputB: z.boolean(),
    inputC: z.boolean(),
    inputD: z.boolean(),
    numInputs: z.union([z.literal(2), z.literal(3), z.literal(4)]),
    gates: z.array(z.object({
      id: z.string(),
      type: z.enum(['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR']),
      x: z.number(),
      y: z.number(),
    })),
    wires: z.array(z.object({
      id: z.string(),
      fromGate: z.string(),
      toGate: z.string(),
      toPort: z.number(),
    })),
  }),

  compute: ({ inputA, inputB, inputC, inputD, numInputs, gates, wires }): LogicResult => {
    const inputValues: Record<string, boolean> = {
      'input-A': inputA,
      'input-B': inputB,
      'input-C': numInputs >= 3 ? inputC : false,
      'input-D': numInputs >= 4 ? inputD : false,
    };

    const gateOutputs = evaluateCircuit(gates, wires, inputValues);

    // Output: the last gate's output (or gate connected to 'output' wire)
    const outputWire = wires.find((w) => w.toGate === 'output');
    const output = outputWire ? (gateOutputs[outputWire.fromGate] ?? false) : false;

    // Truth table: enumerate all input combinations
    const N = numInputs;
    const rows = 1 << N; // 2^N
    const truthTable: { inputs: boolean[]; output: boolean }[] = [];

    for (let mask = 0; mask < rows; mask++) {
      const a = !!(mask & (1 << (N - 1)));
      const b = N >= 2 ? !!(mask & (1 << (N - 2))) : false;
      const c = N >= 3 ? !!(mask & (1 << (N - 3))) : false;
      const d = N >= 4 ? !!(mask & (1 << (N - 4))) : false;

      const rowInputs: Record<string, boolean> = {
        'input-A': a,
        'input-B': b,
        'input-C': c,
        'input-D': d,
      };
      const rowGateOutputs = evaluateCircuit(gates, wires, rowInputs);
      const rowOutputWire = wires.find((w) => w.toGate === 'output');
      const rowOutput = rowOutputWire
        ? (rowGateOutputs[rowOutputWire.fromGate] ?? false)
        : false;
      truthTable.push({
        inputs: [a, ...(N >= 2 ? [b] : []), ...(N >= 3 ? [c] : []), ...(N >= 4 ? [d] : [])],
        output: rowOutput,
      });
    }

    return { output, gateOutputs, truthTable };
  },

  render: (ctx) => <LogicGatesView ctx={ctx} />,

  howToPlay: {
    intro: 'Wire gates together. Toggle inputs. Truth table auto-updates.',
    steps: [
      {
        action: 'Click a gate type from the palette to place it on the canvas',
        effect: 'Gate appears in the grid, ready to receive connections',
        icon: 'click',
      },
      {
        action: 'Click an output node, then an input node to wire gates together',
        effect: 'Wire draws between them — signal propagates through the circuit',
        icon: 'click',
      },
      {
        action: 'Toggle the input switches (A, B, C)',
        effect: 'Gate outputs update immediately — active wires highlight',
        icon: 'click',
      },
      {
        action: 'Observe the truth table panel',
        effect: 'All input combinations are evaluated — current row highlights as you toggle',
        icon: 'observe',
      },
    ],
    notice: [
      'NAND and NOR are universal gates — either one alone can build any boolean circuit.',
      'XOR is useful for detecting difference: output is 1 only when inputs differ.',
      'The truth table has 2^N rows for N inputs.',
    ],
  },

  presets: [
    {
      label: 'Half Adder',
      description: 'XOR for sum bit, AND for carry bit — the basis of binary addition',
      state: {
        inputA: false,
        inputB: false,
        numInputs: 2,
        gates: DEFAULT_GATES,
        wires: DEFAULT_WIRES,
      },
    },
    {
      label: 'AND-NOT',
      description: 'AND gate followed by NOT — equivalent to NAND',
      state: {
        inputA: false,
        inputB: false,
        numInputs: 2,
        gates: [
          { id: 'and1', type: 'AND' as GateType, x: 1, y: 1 },
          { id: 'not1', type: 'NOT' as GateType, x: 3, y: 1 },
        ],
        wires: [
          { id: 'w1', fromGate: 'input-A', toGate: 'and1', toPort: 0 },
          { id: 'w2', fromGate: 'input-B', toGate: 'and1', toPort: 1 },
          { id: 'w3', fromGate: 'and1', toGate: 'not1', toPort: 0 },
          { id: 'w4', fromGate: 'not1', toGate: 'output', toPort: 0 },
        ],
      },
    },
    {
      label: 'XOR from NAND',
      description: 'XOR built entirely from four NAND gates — demonstrating universality',
      state: {
        inputA: false,
        inputB: false,
        numInputs: 2,
        gates: [
          { id: 'n1', type: 'NAND' as GateType, x: 1, y: 1 },
          { id: 'n2', type: 'NAND' as GateType, x: 2, y: 0 },
          { id: 'n3', type: 'NAND' as GateType, x: 2, y: 2 },
          { id: 'n4', type: 'NAND' as GateType, x: 3, y: 1 },
        ],
        wires: [
          { id: 'w1', fromGate: 'input-A', toGate: 'n1', toPort: 0 },
          { id: 'w2', fromGate: 'input-B', toGate: 'n1', toPort: 1 },
          { id: 'w3', fromGate: 'input-A', toGate: 'n2', toPort: 0 },
          { id: 'w4', fromGate: 'n1', toGate: 'n2', toPort: 1 },
          { id: 'w5', fromGate: 'n1', toGate: 'n3', toPort: 0 },
          { id: 'w6', fromGate: 'input-B', toGate: 'n3', toPort: 1 },
          { id: 'w7', fromGate: 'n2', toGate: 'n4', toPort: 0 },
          { id: 'w8', fromGate: 'n3', toGate: 'n4', toPort: 1 },
          { id: 'w9', fromGate: 'n4', toGate: 'output', toPort: 0 },
        ],
      },
    },
  ],

  explain: [
    'Boolean logic forms the foundation of all digital circuits. Each gate computes a simple boolean operation:',
    '\n',
    'AND: output is 1 only when all inputs are 1. OR: output is 1 when any input is 1. ',
    'NOT: inverts the input. XOR: output is 1 when inputs differ. NAND = NOT(AND), NOR = NOT(OR).',
    '\n\n',
    'Any boolean function can be built from NAND gates alone — NAND is a universal gate. ',
    'Complex circuits like adders, multiplexers, and memory (flip-flops) are built from these primitives. ',
    'The truth table shows output for every possible combination of inputs.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      '# Boolean gates in Python',
      '',
      'def AND(a, b):  return a and b',
      'def OR(a, b):   return a or b',
      'def NOT(a):     return not a',
      'def XOR(a, b):  return a != b',
      'def NAND(a, b): return not (a and b)',
      'def NOR(a, b):  return not (a or b)',
      '',
      '# Half Adder: sum = XOR(A,B), carry = AND(A,B)',
      'for A in [0, 1]:',
      '    for B in [0, 1]:',
      '        S = XOR(A, B)',
      '        C = AND(A, B)',
      '        print(f"A={A} B={B} → Sum={int(S)} Carry={int(C)}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'Which gate produces output 1 ONLY when both inputs are 0?',
      options: ['NOR', 'AND', 'OR', 'XOR'],
      correct: 0,
    },
    {
      prompt: 'How many rows are in a truth table for a circuit with 3 inputs?',
      options: ['8', '3', '6', '16'],
      correct: 0,
    },
    {
      prompt: 'Which single gate type is sufficient to build any boolean circuit?',
      options: ['NAND', 'AND', 'OR', 'XOR'],
      correct: 0,
    },
  ],
});
