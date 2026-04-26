import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { BackpropView } from './backprop-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type BackpropPhase = 'idle' | 'forward' | 'backward' | 'update';
export type LossFn = 'mse' | 'cross_entropy';

export type BackpropState = {
  // Network: 2 inputs → 2 hidden → 1 output
  // Weights as flat array [w00,w01,w10,w11, w20,w21] (input→h0, input→h1, h→out)
  weights: number[];
  // Input values
  x1: number;
  x2: number;
  // Target output
  target: number;
  learningRate: number;
  lossFn: LossFn;
  phase: BackpropPhase;
};

export type NodeActivations = {
  x1: number; x2: number;
  h1: number; h2: number;
  out: number;
};

export type NodeGradients = {
  dOut: number;
  dH1: number; dH2: number;
  dW: number[];  // gradient for each weight
};

export type BackpropResult = {
  activations: NodeActivations;
  loss: number;
  gradients: NodeGradients | null;  // null before backward pass
  updatedWeights: number[] | null;  // null before update phase
  phase: BackpropPhase;
};

// ─── Network helpers ──────────────────────────────────────────────────────────

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

function sigmoidPrime(x: number): number {
  const s = sigmoid(x);
  return s * (1 - s);
}

function forwardPass(
  x1: number, x2: number, weights: number[]
): { activations: NodeActivations; zH1: number; zH2: number; zOut: number } {
  // Input → hidden
  const [w00, w01, w10, w11, w20, w21] = weights;
  const zH1 = w00 * x1 + w01 * x2;
  const zH2 = w10 * x1 + w11 * x2;
  const h1 = sigmoid(zH1);
  const h2 = sigmoid(zH2);
  // Hidden → output
  const zOut = w20 * h1 + w21 * h2;
  const out = sigmoid(zOut);

  return { activations: { x1, x2, h1, h2, out }, zH1, zH2, zOut };
}

function computeBackprop(state: BackpropState): BackpropResult {
  const { weights, x1, x2, target, learningRate, lossFn, phase } = state;

  const { activations, zH1, zH2, zOut } = forwardPass(x1, x2, weights);
  const { h1, h2, out } = activations;

  // Loss
  let loss: number;
  let dLoss_dOut: number;
  if (lossFn === 'mse') {
    loss = 0.5 * (out - target) ** 2;
    dLoss_dOut = out - target;
  } else {
    // cross entropy for binary
    const eps = 1e-7;
    loss = -(target * Math.log(out + eps) + (1 - target) * Math.log(1 - out + eps));
    dLoss_dOut = (out - target) / ((out + eps) * (1 - out + eps));
  }

  if (phase === 'idle' || phase === 'forward') {
    return { activations, loss, gradients: null, updatedWeights: null, phase };
  }

  // Backward pass
  const [w00, w01, w10, w11, w20, w21] = weights;

  const dOut = dLoss_dOut * sigmoidPrime(zOut);
  const dH1 = dOut * w20 * sigmoidPrime(zH1);
  const dH2 = dOut * w21 * sigmoidPrime(zH2);

  const dW: number[] = [
    dH1 * x1,  // dw00
    dH1 * x2,  // dw01
    dH2 * x1,  // dw10
    dH2 * x2,  // dw11
    dOut * h1, // dw20
    dOut * h2, // dw21
  ];

  const gradients: NodeGradients = { dOut, dH1, dH2, dW };

  if (phase === 'backward') {
    return { activations, loss, gradients, updatedWeights: null, phase };
  }

  // Update
  const updatedWeights = weights.map((w, i) => w - learningRate * dW[i]);

  return { activations, loss, gradients, updatedWeights, phase };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<BackpropState, BackpropResult>({
  slug: 'dl/backprop',
  title: 'Backprop Step',
  tagline: 'Forward pass a tiny network. Reverse it. Watch gradients flow back.',
  domain: 'dl',
  tags: ['backpropagation', 'gradient', 'chain-rule'],
  featured: true,

  initialState: {
    weights: [0.5, -0.3, 0.8, 0.2, -0.6, 0.9],
    x1: 0.6,
    x2: 0.4,
    target: 1.0,
    learningRate: 0.5,
    lossFn: 'mse',
    phase: 'idle',
  },

  stateSchema: z.object({
    weights: z.array(z.number()).length(6),
    x1: z.number().min(0).max(1),
    x2: z.number().min(0).max(1),
    target: z.number().min(0).max(1),
    learningRate: z.number().min(0.01).max(2.0),
    lossFn: z.enum(['mse', 'cross_entropy']),
    phase: z.enum(['idle', 'forward', 'backward', 'update']),
  }),

  compute: computeBackprop,

  render: (ctx) => React.createElement(BackpropView, ctx as Parameters<typeof BackpropView>[0]),

  howToPlay: {
    intro: 'Forward pass computes output. Backward pass flows gradients back to update weights.',
    steps: [
      {
        action: 'Click Forward to run the forward pass',
        effect: 'Activations fill each node from input to output',
        icon: 'click',
      },
      {
        action: 'Click Backward to run backpropagation',
        effect: 'Gradient values appear on each edge flowing right to left',
        icon: 'click',
      },
      {
        action: 'Observe gradient labels on each weight edge',
        effect: 'See how chain rule multiplies local gradients layer by layer',
        icon: 'observe',
      },
      {
        action: 'Click Update to apply weight changes',
        effect: 'Weights shift by learning rate times gradient',
        icon: 'click',
      },
    ],
    notice: [
      'Chain rule multiplies local gradients — small values compound across deep layers.',
      'A gradient near zero means that weight barely affected the loss.',
      'Changing the learning rate rescales all weight updates proportionally.',
    ],
  },

  presets: [
    {
      label: 'Default init',
      description: 'Mixed positive and negative starting weights',
      state: {
        weights: [0.5, -0.3, 0.8, 0.2, -0.6, 0.9],
        x1: 0.6, x2: 0.4, target: 1.0,
        learningRate: 0.5, lossFn: 'mse', phase: 'idle',
      },
    },
    {
      label: 'Zero weights',
      description: 'All weights zero — symmetric gradient problem',
      state: {
        weights: [0, 0, 0, 0, 0, 0],
        x1: 0.6, x2: 0.4, target: 1.0,
        learningRate: 0.5, lossFn: 'mse', phase: 'idle',
      },
    },
    {
      label: 'Random init',
      description: 'Large spread of values — observe gradient magnitudes',
      state: {
        weights: [1.2, -0.8, 0.3, -1.5, 0.7, -0.4],
        x1: 0.5, x2: 0.5, target: 0.0,
        learningRate: 0.1, lossFn: 'cross_entropy', phase: 'idle',
      },
    },
  ],

  explain: [
    'Backpropagation computes how much each weight contributed to the network\'s error, ',
    'using the chain rule from calculus: ∂L/∂w = ∂L/∂out · ∂out/∂h · ∂h/∂w.',
    '\n\n',
    'Forward pass: inputs flow left to right through the network, each neuron computing ',
    'a weighted sum followed by an activation function. The final output is compared to ',
    'the target to compute the loss.',
    '\n\n',
    'Backward pass: gradients flow right to left. Starting from ∂L/∂out, each layer ',
    'multiplies the incoming gradient by its local derivative — how much its output ',
    'changed given its input. This is the chain rule applied recursively.',
    '\n\n',
    'Weight update: each weight is nudged in the direction that reduces loss: ',
    'w_new = w - lr × ∂L/∂w. The learning rate controls how large each step is.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      'import torch.nn as nn',
      '',
      '# Tiny 2→2→1 network',
      'model = nn.Sequential(',
      '    nn.Linear(2, 2),',
      '    nn.Sigmoid(),',
      '    nn.Linear(2, 1),',
      '    nn.Sigmoid(),',
      ')',
      '',
      'loss_fn = nn.MSELoss()',
      'optimizer = torch.optim.SGD(model.parameters(), lr=0.5)',
      '',
      '# One forward + backward step',
      'x = torch.tensor([[0.6, 0.4]])',
      'y = torch.tensor([[1.0]])',
      '',
      'pred = model(x)',
      'loss = loss_fn(pred, y)',
      '',
      'optimizer.zero_grad()',
      'loss.backward()          # ← backprop happens here',
      '',
      '# Print gradients',
      'for name, p in model.named_parameters():',
      '    print(f"{name}: grad={p.grad}")',
      '',
      'optimizer.step()         # ← weight update',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What does the chain rule tell us in the context of backpropagation?',
      options: [
        'Gradients multiply as they flow backward through each layer',
        'Weights should only be updated once per epoch',
        'The loss function must be differentiable at all points',
        'Deeper networks learn faster because gradients are larger',
      ],
      correct: 0,
    },
    {
      prompt: 'Why do gradients sometimes vanish in very deep networks using Sigmoid activation?',
      options: [
        'Sigmoid outputs are too large for gradient storage',
        "Sigmoid's derivative (≤ 0.25) multiplies at each layer, shrinking gradients exponentially",
        'Very deep networks have too many weights to update simultaneously',
        'The learning rate becomes too small in deep networks',
      ],
      correct: 1,
    },
  ],
});
