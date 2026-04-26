import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { NeuronView } from './neuron-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActivationFn = 'relu' | 'sigmoid' | 'tanh' | 'linear';

export type NeuronState = {
  w1: number;
  w2: number;
  bias: number;
  activation: ActivationFn;
};

export type NeuronResult = {
  /** Heatmap grid — rows × cols, each value is the neuron output */
  grid: number[][];
  /** Grid dimensions */
  gridRows: number;
  gridCols: number;
  /** Output at the "probe" point (0.5, 0.5) */
  probeOutput: number;
  /** Pre-activation value at probe */
  probeZ: number;
  formula: string;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const GRID_N = 40; // 40×40 heatmap

// ─── Compute ──────────────────────────────────────────────────────────────────

function applyActivation(z: number, fn: ActivationFn): number {
  switch (fn) {
    case 'relu':    return Math.max(0, z);
    case 'sigmoid': return 1 / (1 + Math.exp(-z));
    case 'tanh':    return Math.tanh(z);
    case 'linear':  return z;
  }
}

function computeNeuron(state: NeuronState): NeuronResult {
  const { w1, w2, bias, activation } = state;

  const grid: number[][] = [];
  for (let r = 0; r < GRID_N; r++) {
    const row: number[] = [];
    for (let c = 0; c < GRID_N; c++) {
      const x1 = c / (GRID_N - 1); // 0..1 mapped to x₁ axis
      const x2 = 1 - r / (GRID_N - 1); // 0..1 mapped to x₂ axis (flipped for SVG)
      const z = w1 * x1 + w2 * x2 + bias;
      row.push(applyActivation(z, activation));
    }
    grid.push(row);
  }

  const probeZ = w1 * 0.5 + w2 * 0.5 + bias;
  const probeOutput = applyActivation(probeZ, activation);

  const fnStr = activation === 'relu' ? 'max(0, z)' :
                activation === 'sigmoid' ? '1/(1+e^{-z})' :
                activation === 'tanh' ? 'tanh(z)' : 'z';
  const formula = `output = ${fnStr}  where  z = ${w1.toFixed(2)}·x₁ + ${w2.toFixed(2)}·x₂ + ${bias.toFixed(2)}`;

  return { grid, gridRows: GRID_N, gridCols: GRID_N, probeOutput, probeZ, formula };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<NeuronState, NeuronResult>({
  slug: 'dl/neuron',
  title: 'Neuron Activation',
  tagline: 'Twist weights and bias on a single neuron. See the decision boundary shift.',
  domain: 'dl',
  tags: ['perceptron', 'weights', 'activation'],
  featured: false,

  initialState: {
    w1: 2.0,
    w2: -1.5,
    bias: 0.0,
    activation: 'sigmoid',
  },

  stateSchema: z.object({
    w1: z.number().min(-5).max(5),
    w2: z.number().min(-5).max(5),
    bias: z.number().min(-5).max(5),
    activation: z.enum(['relu', 'sigmoid', 'tanh', 'linear']),
  }),

  compute: computeNeuron,

  render: (ctx) => React.createElement(NeuronView, ctx as Parameters<typeof NeuronView>[0]),

  howToPlay: {
    intro: 'A single neuron draws a line through input space. Adjust weights to shift it.',
    steps: [
      {
        action: 'Slide w1 left or right',
        effect: 'Decision boundary rotates around the x2 axis',
        icon: 'slide',
      },
      {
        action: 'Slide w2 up or down',
        effect: 'Decision boundary rotates around the x1 axis',
        icon: 'slide',
      },
      {
        action: 'Slide the bias',
        effect: 'Boundary shifts parallel to itself without rotating',
        icon: 'slide',
      },
      {
        action: 'Toggle the activation function',
        effect: 'Output range and sharpness of the boundary change',
        icon: 'click',
      },
    ],
    notice: [
      'Weights set the orientation of the boundary line; bias shifts its position.',
      'ReLU produces a hard threshold; Sigmoid smooths it to a gradient.',
      'Setting w1 = 0 makes the boundary horizontal — insensitive to x1.',
    ],
  },

  presets: [
    {
      label: 'Diagonal',
      description: 'Equal weights create a 45-degree boundary',
      state: { w1: 2.0, w2: -1.5, bias: 0.0, activation: 'sigmoid' },
    },
    {
      label: 'Horizontal',
      description: 'w1 = 0 — boundary depends only on x2',
      state: { w1: 0.0, w2: 3.0, bias: -1.5, activation: 'sigmoid' },
    },
    {
      label: 'ReLU threshold',
      description: 'Activation clips negatives to zero, not a smooth curve',
      state: { w1: 2.5, w2: 2.5, bias: -2.5, activation: 'relu' },
    },
    {
      label: 'Tanh centered',
      description: 'Zero-centered output shows positive and negative regions equally',
      state: { w1: 3.0, w2: -3.0, bias: 0.0, activation: 'tanh' },
    },
  ],

  explain: [
    'A single neuron computes a weighted sum of its inputs, adds a bias, then passes the result ',
    'through an activation function: output = σ(w₁x₁ + w₂x₂ + b).',
    '\n\n',
    'The weights w₁ and w₂ control which direction in input space the neuron is sensitive to. ',
    'The bias shifts the decision boundary without changing its orientation. ',
    'Together they define a hyperplane — in 2D, a line — that separates input space.',
    '\n\n',
    'The activation function determines the neuron\'s output range. ',
    'Sigmoid squashes output to (0,1), making it interpretable as a probability. ',
    'ReLU clips negative values to zero, which allows sparse activation and avoids vanishing gradients. ',
    'Tanh is zero-centered, which often helps gradient flow in deep networks.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      'import torch.nn as nn',
      '',
      '# Single neuron: Linear layer + activation',
      'class SingleNeuron(nn.Module):',
      '    def __init__(self):',
      '        super().__init__()',
      '        self.linear = nn.Linear(2, 1)   # 2 inputs, 1 output',
      '        self.activation = nn.Sigmoid()',
      '',
      '    def forward(self, x):',
      '        z = self.linear(x)              # w·x + b',
      '        return self.activation(z)',
      '',
      '# Manually set weights',
      'model = SingleNeuron()',
      'with torch.no_grad():',
      '    model.linear.weight[0] = torch.tensor([2.0, -1.5])',
      '    model.linear.bias[0] = 0.0',
      '',
      '# Forward pass',
      'x = torch.tensor([[0.5, 0.5]])          # x1=0.5, x2=0.5',
      'print(model(x))                         # sigmoid(2.0*0.5 + -1.5*0.5 + 0)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What does the bias term b do to the decision boundary?',
      options: [
        'It rotates the decision boundary',
        'It shifts the decision boundary without changing its orientation',
        'It scales the magnitude of all weights',
        'It changes which activation function is used',
      ],
      correct: 1,
    },
    {
      prompt: 'If w₁ = 0 and w₂ = 3, which axis does the decision boundary run parallel to?',
      options: [
        'The x₁ axis (horizontal)',
        'The x₂ axis (vertical)',
        'The diagonal',
        'It depends on the activation function',
      ],
      correct: 0,
    },
    {
      prompt: 'What is the output range of the sigmoid activation?',
      options: ['(-∞, +∞)', '(0, +∞)', '(0, 1)', '(-1, 1)'],
      correct: 2,
    },
  ],
});
