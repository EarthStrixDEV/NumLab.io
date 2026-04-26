import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { LossLandscapeView } from './loss-landscape-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type LossPreset = 'bowl' | 'saddle' | 'ravine' | 'multimodal';

export type LossLandscapeState = {
  preset: LossPreset;
  /** Current exploration point */
  wx: number;
  wy: number;
  learningRate: number;
  steps: number;
};

export type GradientStep = { x: number; y: number; loss: number };

export type LossLandscapeResult = {
  /** Loss function value at current point */
  currentLoss: number;
  /** Gradient at current point */
  gradX: number;
  gradY: number;
  /** Simulated gradient descent trail */
  trail: GradientStep[];
  /** Minimum found (for display) */
  minimum: { x: number; y: number; loss: number };
};

// ─── Loss functions ───────────────────────────────────────────────────────────

export function getLossFn(preset: LossPreset): (x: number, y: number) => number {
  switch (preset) {
    case 'bowl':
      return (x, y) => x * x + y * y;
    case 'saddle':
      return (x, y) => x * x - y * y;
    case 'ravine':
      // Elongated valley — slow convergence without momentum
      return (x, y) => 0.1 * x * x + 5 * y * y;
    case 'multimodal':
      // Multiple local minima
      return (x, y) =>
        Math.sin(x * 1.5) * Math.cos(y * 1.5) + 0.5 * (x * x + y * y) * 0.05;
  }
}

function numericalGrad(
  fn: (x: number, y: number) => number,
  x: number,
  y: number,
  h = 0.001
): { gx: number; gy: number } {
  const gx = (fn(x + h, y) - fn(x - h, y)) / (2 * h);
  const gy = (fn(x, y + h) - fn(x, y - h)) / (2 * h);
  return { gx, gy };
}

function computeLossLandscape(state: LossLandscapeState): LossLandscapeResult {
  const fn = getLossFn(state.preset);
  const { wx, wy, learningRate, steps } = state;

  const currentLoss = fn(wx, wy);
  const { gx: gradX, gy: gradY } = numericalGrad(fn, wx, wy);

  // Simulate gradient descent trail from current point
  const trail: GradientStep[] = [];
  let cx = wx, cy = wy;
  for (let i = 0; i < Math.min(steps, 50); i++) {
    const loss = fn(cx, cy);
    trail.push({ x: cx, y: cy, loss });
    const { gx, gy } = numericalGrad(fn, cx, cy);
    cx -= learningRate * gx;
    cy -= learningRate * gy;
    // Clamp to domain
    cx = Math.max(-3, Math.min(3, cx));
    cy = Math.max(-3, Math.min(3, cy));
    if (Math.abs(gx) < 1e-5 && Math.abs(gy) < 1e-5) break;
  }
  trail.push({ x: cx, y: cy, loss: fn(cx, cy) });

  return {
    currentLoss,
    gradX,
    gradY,
    trail,
    minimum: { x: cx, y: cy, loss: fn(cx, cy) },
  };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<LossLandscapeState, LossLandscapeResult>({
  slug: 'dl/loss-landscape',
  title: 'Loss Landscape',
  tagline: 'Wander through a neural network\'s loss surface in 2D.',
  domain: 'dl',
  tags: ['optimization', 'loss', 'gradient'],
  featured: false,

  initialState: {
    preset: 'bowl',
    wx: 2.5,
    wy: 2.0,
    learningRate: 0.1,
    steps: 30,
  },

  stateSchema: z.object({
    preset: z.enum(['bowl', 'saddle', 'ravine', 'multimodal']),
    wx: z.number().min(-3).max(3),
    wy: z.number().min(-3).max(3),
    learningRate: z.number().min(0.001).max(1.0),
    steps: z.number().int().min(1).max(50),
  }),

  compute: computeLossLandscape,

  render: (ctx) => React.createElement(LossLandscapeView, ctx as Parameters<typeof LossLandscapeView>[0]),

  howToPlay: {
    intro: 'Wander a 2D loss surface. Click to set starting point, step to descend.',
    steps: [
      {
        action: 'Click anywhere on the contour map to place the start point',
        effect: 'Gradient descent trail recomputes from that position',
        icon: 'click',
      },
      {
        action: 'Slide the learning rate',
        effect: 'Larger steps may overshoot; smaller steps converge slower',
        icon: 'slide',
      },
      {
        action: 'Adjust the number of steps',
        effect: 'Trail extends or shortens to show more or less of the descent path',
        icon: 'slide',
      },
      {
        action: 'Switch between surface presets',
        effect: 'Observe how landscape shape affects convergence behavior',
        icon: 'click',
      },
    ],
    notice: [
      'Ravine surfaces cause zigzag descent — momentum or Adam would help here.',
      'Saddle points look like minima in one direction but are maxima in another.',
      'Multimodal surfaces have local minima that trap naive gradient descent.',
    ],
  },

  presets: [
    {
      label: 'Bowl',
      description: 'Simple quadratic — one global minimum at origin',
      state: { preset: 'bowl', wx: 2.5, wy: 2.0, learningRate: 0.1, steps: 30 },
    },
    {
      label: 'Saddle',
      description: 'Descends in one axis but ascends in the other',
      state: { preset: 'saddle', wx: 1.5, wy: 0.5, learningRate: 0.1, steps: 30 },
    },
    {
      label: 'Ravine',
      description: 'Elongated valley — gradient descent zigzags across steep walls',
      state: { preset: 'ravine', wx: 2.0, wy: 1.5, learningRate: 0.1, steps: 40 },
    },
    {
      label: 'Multimodal',
      description: 'Multiple local minima — start position determines the outcome',
      state: { preset: 'multimodal', wx: 2.0, wy: 1.5, learningRate: 0.05, steps: 50 },
    },
  ],

  explain: [
    'The loss landscape is a surface where every point represents a possible set of network weights, ',
    'and the height represents how wrong the network is at those weights. ',
    'Training a neural network means rolling downhill to find a low point.',
    '\n\n',
    'Simple loss surfaces (like a bowl) have one clear minimum. ',
    'Real networks have high-dimensional, rugged landscapes with many local minima, ',
    'saddle points, and plateaus. Saddle points are common in deep networks — ',
    'they look like a minimum in some directions but a maximum in others.',
    '\n\n',
    'The learning rate controls step size. Too large: the ball bounces over minima. ',
    'Too small: training takes forever. The ravine preset shows why momentum helps — ',
    'without it, gradient descent zigzags across the steep walls instead of moving along the valley.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      '',
      '# Simple gradient descent on a loss surface',
      'def loss_fn(w):   # bowl: L = w[0]^2 + w[1]^2',
      '    return w[0]**2 + w[1]**2',
      '',
      'w = torch.tensor([2.5, 2.0], requires_grad=True)',
      'lr = 0.1',
      '',
      'for step in range(30):',
      '    loss = loss_fn(w)',
      '    loss.backward()',
      '    with torch.no_grad():',
      '        w -= lr * w.grad',
      '        w.grad.zero_()',
      '    print(f"step {step:2d}  loss={loss.item():.4f}  w={w.tolist()}")',
    ].join('\n'),
  },
});
