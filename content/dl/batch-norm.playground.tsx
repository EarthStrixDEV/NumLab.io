import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { BatchNormView } from './batch-norm-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type BatchNormState = {
  /** Raw input values (up to 8 elements) */
  inputs: number[];
  gamma: number;
  beta: number;
  epsilon: number;
  /** Whether batch norm is enabled */
  enabled: boolean;
};

export type BatchNormResult = {
  /** Normalized values: (x - mu) / sqrt(sigma^2 + eps) */
  xHat: number[];
  /** After scale/shift: gamma * xHat + beta */
  yOut: number[];
  mu: number;
  variance: number;
  stdDev: number;
  /** Original inputs (passthrough for comparison) */
  raw: number[];
};

// ─── Compute ──────────────────────────────────────────────────────────────────

function computeBatchNorm(state: BatchNormState): BatchNormResult {
  const { inputs, gamma, beta, epsilon } = state;
  const n = inputs.length;

  const mu = inputs.reduce((a, b) => a + b, 0) / n;
  const variance = inputs.reduce((s, x) => s + (x - mu) ** 2, 0) / n;
  const stdDev = Math.sqrt(variance + epsilon);

  if (!state.enabled) {
    return {
      xHat: [...inputs],
      yOut: [...inputs],
      mu,
      variance,
      stdDev,
      raw: [...inputs],
    };
  }

  const xHat = inputs.map((x) => (x - mu) / stdDev);
  const yOut = xHat.map((xh) => gamma * xh + beta);

  return { xHat, yOut, mu, variance, stdDev, raw: [...inputs] };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<BatchNormState, BatchNormResult>({
  slug: 'dl/batch-norm',
  title: 'Batch Normalization',
  tagline: 'Toggle batch norm on/off. See how layer distributions stabilize.',
  domain: 'dl',
  tags: ['normalization', 'training', 'batch'],
  featured: false,

  initialState: {
    inputs: [2.1, -0.4, 3.8, 1.0, -1.5, 0.6, 4.2, -2.0],
    gamma: 1.0,
    beta: 0.0,
    epsilon: 0.001,
    enabled: true,
  },

  stateSchema: z.object({
    inputs: z.array(z.number().min(-10).max(10)).min(2).max(8),
    gamma: z.number().min(0.1).max(5),
    beta: z.number().min(-5).max(5),
    epsilon: z.number().min(0.00001).max(0.1),
    enabled: z.boolean(),
  }),

  compute: computeBatchNorm,

  render: (ctx) => React.createElement(BatchNormView, ctx as Parameters<typeof BatchNormView>[0]),

  howToPlay: {
    intro: 'Normalize layer outputs to stabilize training. See the distribution shift.',
    steps: [
      {
        action: 'Toggle batch norm on or off',
        effect: 'Output histogram shifts between raw and normalized distribution',
        icon: 'click',
      },
      {
        action: 'Observe the before and after histograms',
        effect: 'Normalization centers the distribution around mean 0, std 1',
        icon: 'observe',
      },
      {
        action: 'Adjust gamma and beta sliders',
        effect: 'Learned scale and shift transform the normalized output',
        icon: 'slide',
      },
      {
        action: 'Edit individual input values',
        effect: 'Mean and variance recalculate and the histograms update',
        icon: 'type',
      },
    ],
    notice: [
      'Batch norm reduces internal covariate shift — each layer sees a stable input distribution.',
      'Gamma and beta let the network re-introduce any needed scale and offset.',
      'Epsilon prevents division by zero when the batch variance is very small.',
    ],
  },

  presets: [
    {
      label: 'BN off',
      description: 'Raw outputs — wide distribution, no normalization',
      state: {
        inputs: [2.1, -0.4, 3.8, 1.0, -1.5, 0.6, 4.2, -2.0],
        gamma: 1.0, beta: 0.0, epsilon: 0.001, enabled: false,
      },
    },
    {
      label: 'BN on',
      description: 'Normalized to mean 0, std 1 then rescaled by gamma/beta',
      state: {
        inputs: [2.1, -0.4, 3.8, 1.0, -1.5, 0.6, 4.2, -2.0],
        gamma: 1.0, beta: 0.0, epsilon: 0.001, enabled: true,
      },
    },
    {
      label: 'Shifted output',
      description: 'Non-zero beta shifts the normalized distribution',
      state: {
        inputs: [2.1, -0.4, 3.8, 1.0, -1.5, 0.6, 4.2, -2.0],
        gamma: 2.0, beta: 1.0, epsilon: 0.001, enabled: true,
      },
    },
    {
      label: 'Near-constant input',
      description: 'Low variance input — epsilon stabilizes division',
      state: {
        inputs: [1.0, 1.01, 0.99, 1.02, 0.98, 1.0, 1.01, 0.99],
        gamma: 1.0, beta: 0.0, epsilon: 0.001, enabled: true,
      },
    },
  ],

  explain: [
    'Batch Normalization normalizes each layer\'s inputs across the mini-batch: ',
    'x̂ = (x − μ) / √(σ² + ε). ',
    'Then it applies a learned scale γ and shift β: y = γx̂ + β. ',
    '\n\n',
    'Without batch norm, internal covariate shift makes each layer adapt to a changing distribution ',
    'from the previous layer — slowing training. Batch norm re-centers and re-scales the distribution, ',
    'allowing much higher learning rates and reducing sensitivity to initialization.',
    '\n\n',
    'The learnable γ and β let the network recover any distribution it needs. ',
    'If γ = σ and β = μ of the original distribution, batch norm becomes an identity — the network can ',
    'learn to "undo" normalization if it helps.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      'import torch.nn as nn',
      '',
      '# Batch Normalization in PyTorch',
      'bn = nn.BatchNorm1d(num_features=8)   # 8 features',
      '',
      '# Input: (batch_size=4, features=8)',
      'x = torch.tensor([',
      '    [2.1, -0.4, 3.8, 1.0, -1.5, 0.6, 4.2, -2.0],',
      '    [1.0,  0.5, 2.1, 0.3, -0.8, 1.2, 3.1, -1.0],',
      '    [3.0, -1.0, 4.5, 2.0, -2.0, 0.0, 5.0, -3.0],',
      '    [0.5,  0.2, 1.5, 0.8, -1.0, 0.9, 2.5, -0.5],',
      '])',
      '',
      'bn.eval()   # Use running stats in eval mode',
      'with torch.no_grad():',
      '    y = bn(x)',
      'print("Normalized mean:", y.mean(dim=0))',
      'print("Normalized std: ", y.std(dim=0))',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What does the epsilon (ε) term in batch norm do?',
      options: [
        'It controls the learning rate',
        'It prevents division by zero when variance is very small',
        'It shifts the output distribution',
        'It scales the gradients during backprop',
      ],
      correct: 1,
    },
    {
      prompt: 'After batch normalization (without γ and β), what is the approximate mean and variance of the output?',
      options: [
        'Mean = 1, Variance = 0',
        'Mean = 0, Variance = 1',
        'Mean = μ of input, Variance = σ² of input',
        'Mean = 0.5, Variance = 0.25',
      ],
      correct: 1,
    },
    {
      prompt: 'During inference (test time), what does batch norm use instead of batch statistics?',
      options: [
        'It recomputes batch statistics from the test data',
        'It uses γ = 1 and β = 0',
        'It uses running mean and variance accumulated during training',
        'It disables normalization entirely',
      ],
      correct: 2,
    },
  ],
});
