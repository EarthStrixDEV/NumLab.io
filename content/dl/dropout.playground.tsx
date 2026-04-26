import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { DropoutView } from './dropout-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type DropoutState = {
  dropRate: number;   // 0..0.9
  layers: number[];   // neurons per layer e.g. [4, 6, 4, 1]
  seed: number;       // regenerate mask
  showMode: 'training' | 'inference';
};

export type DropoutResult = {
  /** mask[layer][neuron] — true = kept, false = dropped */
  mask: boolean[][];
  /** activations (simulated uniform 0.5 for visibility) */
  activations: number[][];
  droppedCount: number;
  totalCount: number;
  effectiveDropRate: number;
};

// ─── Simple seeded PRNG ───────────────────────────────────────────────────────

function seededRand(seed: number): () => number {
  let s = (seed ^ 0xdeadbeef) >>> 0;
  return () => {
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s ^= s >>> 16;
    return (s >>> 0) / 0x100000000;
  };
}

function computeDropout(state: DropoutState): DropoutResult {
  const { dropRate, layers, seed, showMode } = state;
  const rng = seededRand(seed);

  const mask: boolean[][] = [];
  const activations: number[][] = [];
  let droppedCount = 0;
  let totalCount = 0;

  for (let li = 0; li < layers.length; li++) {
    const layerMask: boolean[] = [];
    const layerAct: number[] = [];
    const isOutput = li === layers.length - 1;
    const isInput = li === 0;

    for (let ni = 0; ni < layers[li]; ni++) {
      // Don't drop output or input neurons
      const keepIt = isOutput || isInput || showMode === 'inference' || rng() >= dropRate;
      layerMask.push(keepIt);
      if (!isOutput && !isInput) {
        totalCount++;
        if (!keepIt) droppedCount++;
      }

      // Activation value: if kept, use inverted dropout scaling
      let act = 0.5 + (rng() - 0.5) * 0.4; // random base activation
      if (showMode === 'training') {
        act = keepIt ? act / (1 - dropRate || 1) : 0;
      }
      layerAct.push(act);
    }
    mask.push(layerMask);
    activations.push(layerAct);
  }

  const effectiveDropRate = totalCount > 0 ? droppedCount / totalCount : 0;

  return { mask, activations, droppedCount, totalCount, effectiveDropRate };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<DropoutState, DropoutResult>({
  slug: 'dl/dropout',
  title: 'Dropout Visualizer',
  tagline: 'Randomly kill neurons. See how the network learns to be robust.',
  domain: 'dl',
  tags: ['regularization', 'dropout', 'training'],
  featured: false,

  initialState: {
    dropRate: 0.5,
    layers: [3, 5, 4, 1],
    seed: 42,
    showMode: 'training',
  },

  stateSchema: z.object({
    dropRate: z.number().min(0).max(0.9),
    layers: z.array(z.number().int().min(1).max(8)).min(2).max(5),
    seed: z.number().int().min(0),
    showMode: z.enum(['training', 'inference']),
  }),

  compute: computeDropout,

  render: (ctx) => React.createElement(DropoutView, ctx as Parameters<typeof DropoutView>[0]),

  howToPlay: {
    intro: 'Randomly silence neurons during training. Forces the network to be robust.',
    steps: [
      {
        action: 'Slide the dropout rate',
        effect: 'More neurons dim and the effective drop rate updates in the readout',
        icon: 'slide',
      },
      {
        action: 'Click to regenerate the mask',
        effect: 'A new random set of neurons is silenced each time',
        icon: 'click',
      },
      {
        action: 'Toggle training vs inference mode',
        effect: 'All neurons reactivate at inference — dropout is training-only',
        icon: 'click',
      },
      {
        action: 'Observe which neurons are dropped vs kept',
        effect: 'Dimmed nodes show the active sub-network for this step',
        icon: 'observe',
      },
    ],
    notice: [
      'Dropout prevents the network from relying on any single neuron.',
      'Input and output neurons are never dropped.',
      'At inference, all neurons are active — no scaling adjustment needed with inverted dropout.',
    ],
  },

  presets: [
    {
      label: 'No dropout',
      description: 'All neurons active — no regularization',
      state: { dropRate: 0.0, layers: [3, 5, 4, 1], seed: 42, showMode: 'training' },
    },
    {
      label: 'Moderate 0.2',
      description: 'Light regularization — common for smaller networks',
      state: { dropRate: 0.2, layers: [3, 5, 4, 1], seed: 42, showMode: 'training' },
    },
    {
      label: 'Heavy 0.5',
      description: 'Standard dropout rate from the original paper',
      state: { dropRate: 0.5, layers: [3, 5, 4, 1], seed: 42, showMode: 'training' },
    },
    {
      label: 'Inference mode',
      description: 'All neurons active — shows deployed network behavior',
      state: { dropRate: 0.5, layers: [3, 5, 4, 1], seed: 42, showMode: 'inference' },
    },
  ],

  explain: [
    'Dropout is a regularization technique invented by Hinton et al. (2014). ',
    'During training, each neuron is randomly set to zero with probability p (the drop rate). ',
    'This forces the network to learn redundant representations — no single neuron can be relied on.',
    '\n\n',
    'At inference time, dropout is disabled and all neurons contribute. ',
    'To keep the expected output magnitude the same, activations are scaled by (1−p) at training time ',
    '(inverted dropout) — PyTorch and most frameworks use this approach automatically.',
    '\n\n',
    'Dropout works like training an ensemble of 2^N different thinned networks simultaneously. ',
    'At inference, the full network approximates the geometric mean of all these sub-networks, ',
    'giving regularization benefit without the computational cost of a true ensemble.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      'import torch.nn as nn',
      '',
      '# Dropout in PyTorch',
      'model = nn.Sequential(',
      '    nn.Linear(4, 8),',
      '    nn.ReLU(),',
      '    nn.Dropout(p=0.5),        # ← randomly zeros 50% of activations',
      '    nn.Linear(8, 4),',
      '    nn.ReLU(),',
      '    nn.Dropout(p=0.5),',
      '    nn.Linear(4, 1),',
      '    nn.Sigmoid(),',
      ')',
      '',
      '# Training mode: dropout is active',
      'model.train()',
      'out_train = model(torch.randn(1, 4))',
      '',
      '# Inference mode: dropout is disabled',
      'model.eval()',
      'with torch.no_grad():',
      '    out_eval = model(torch.randn(1, 4))',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What is the purpose of scaling activations by 1/(1-p) during training with inverted dropout?',
      options: [
        'To make training faster by amplifying signals',
        'To ensure the expected value of the output matches what would happen at inference',
        'To prevent neurons from ever having zero output',
        'To normalize the gradients before backpropagation',
      ],
      correct: 1,
    },
    {
      prompt: 'During model evaluation/inference, what happens to the dropout mask?',
      options: [
        'Neurons are dropped at the same rate as training',
        'The network uses a fixed mask that was saved during training',
        'Dropout is disabled — all neurons are active',
        'The drop rate is halved to reduce variance',
      ],
      correct: 2,
    },
  ],
});
