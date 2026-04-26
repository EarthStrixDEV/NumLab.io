import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import GradientDescentView from './gradient-descent-view.client';

// ─── Loss function presets ────────────────────────────────────────────────────

type PresetKey = 'bowl' | 'saddle' | 'rosenbrock' | 'beale';

const PRESETS: Record<PresetKey, {
  fn: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  domain: { xMin: number; xMax: number; yMin: number; yMax: number };
  minimum: { x: number; y: number };
}> = {
  bowl: {
    fn: (x, y) => x * x + 2 * y * y,
    grad: (x, y) => [2 * x, 4 * y],
    domain: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    minimum: { x: 0, y: 0 },
  },
  saddle: {
    fn: (x, y) => x * x - y * y,
    grad: (x, y) => [2 * x, -2 * y],
    domain: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    minimum: { x: 0, y: 0 },
  },
  rosenbrock: {
    fn: (x, y) => Math.pow(1 - x, 2) + 100 * Math.pow(y - x * x, 2),
    grad: (x, y) => [
      -2 * (1 - x) - 400 * x * (y - x * x),
      200 * (y - x * x),
    ],
    domain: { xMin: -2, xMax: 2, yMin: -1, yMax: 3 },
    minimum: { x: 1, y: 1 },
  },
  beale: {
    fn: (x, y) =>
      Math.pow(1.5 - x + x * y, 2) +
      Math.pow(2.25 - x + x * y * y, 2) +
      Math.pow(2.625 - x + x * y * y * y, 2),
    grad: (x, y) => {
      const a = 1.5 - x + x * y;
      const b = 2.25 - x + x * y * y;
      const c = 2.625 - x + x * y * y * y;
      return [
        2 * a * (-1 + y) + 2 * b * (-1 + y * y) + 2 * c * (-1 + y * y * y),
        2 * a * x + 2 * b * 2 * x * y + 2 * c * 3 * x * y * y,
      ];
    },
    domain: { xMin: -2, xMax: 4, yMin: -2, yMax: 2 },
    minimum: { x: 3, y: 0.5 },
  },
};

// ─── Types ────────────────────────────────────────────────────────────────────

type GDState = {
  startX: number;
  startY: number;
  learningRate: number;
  momentum: boolean;
  preset: PresetKey;
};

type GDResult = {
  x: number;
  y: number;
  loss: number;
  step: number;
  trail: { x: number; y: number }[];
  vx: number;  // momentum velocity x
  vy: number;  // momentum velocity y
  done: boolean;
};

// ─── Pure step helpers ────────────────────────────────────────────────────────

function computeStep(state: GDState, result: GDResult): GDResult {
  if (result.done) return result;

  const preset = PRESETS[state.preset];
  const [gx, gy] = preset.grad(result.x, result.y);

  const BETA = 0.9;
  const lr = state.learningRate;

  let vx: number;
  let vy: number;
  let nx: number;
  let ny: number;

  if (state.momentum) {
    vx = BETA * result.vx + gx;
    vy = BETA * result.vy + gy;
    nx = result.x - lr * vx;
    ny = result.y - lr * vy;
  } else {
    vx = 0;
    vy = 0;
    nx = result.x - lr * gx;
    ny = result.y - lr * gy;
  }

  // Clamp to domain
  const { xMin, xMax, yMin, yMax } = preset.domain;
  nx = Math.max(xMin, Math.min(xMax, nx));
  ny = Math.max(yMin, Math.min(yMax, ny));

  const newLoss = preset.fn(nx, ny);
  const newStep = result.step + 1;

  // Keep trail at most 80 points
  const newTrail = [...result.trail, { x: result.x, y: result.y }];
  if (newTrail.length > 80) newTrail.shift();

  // Convergence check: gradient magnitude < threshold or step limit
  const gradMag = Math.sqrt(gx * gx + gy * gy);
  const done = gradMag < 1e-5 || newStep >= 2000;

  return {
    x: nx,
    y: ny,
    loss: newLoss,
    step: newStep,
    trail: newTrail,
    vx,
    vy,
    done,
  };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<GDState, GDResult>({
  slug: 'ml/gradient-descent',
  title: 'Gradient Descent',
  tagline: 'Click on the loss surface. Adjust learning rate. Watch it roll downhill.',
  domain: 'ml',
  tags: ['optimization', 'loss'],
  featured: true,

  initialState: {
    startX: 2,
    startY: 2,
    learningRate: 0.1,
    momentum: false,
    preset: 'bowl',
  },

  stateSchema: z.object({
    startX: z.number(),
    startY: z.number(),
    learningRate: z.number().min(0.0001).max(1),
    momentum: z.boolean(),
    preset: z.enum(['bowl', 'saddle', 'rosenbrock', 'beale']),
  }),

  step: {
    init: (state): GDResult => ({
      x: state.startX,
      y: state.startY,
      loss: PRESETS[state.preset].fn(state.startX, state.startY),
      step: 0,
      trail: [],
      vx: 0,
      vy: 0,
      done: false,
    }),

    next: (state, result): GDResult => computeStep(state, result),

    isDone: (result): boolean => result.done,
  },

  render: (ctx) => <GradientDescentView ctx={ctx} />,

  howToPlay: {
    intro: 'Click a starting point on the loss surface. Watch the ball roll downhill following the gradient.',
    steps: [
      {
        action: 'Click anywhere on the contour plot',
        effect: 'Places the starting position; the ball begins from that point',
        icon: 'click',
      },
      {
        action: 'Drag the learning rate slider',
        effect: 'Controls step size — small values converge slowly, large values may diverge',
        icon: 'slide',
      },
      {
        action: 'Toggle momentum on',
        effect: 'Adds velocity that accumulates across steps, helping escape flat regions',
        icon: 'click',
      },
      {
        action: 'Switch the loss surface preset',
        effect: 'Changes the landscape — try Rosenbrock for a challenging narrow valley',
        icon: 'click',
      },
      {
        action: 'Press Step or Play',
        effect: 'Advances one iteration or runs the full descent until convergence',
        icon: 'click',
      },
    ],
    notice: [
      'Too-high learning rate overshoots and diverges — watch the ball bounce out of the valley.',
      'Momentum helps escape flat regions and saddle points where gradients are tiny.',
      'Rosenbrock has a narrow curved valley; standard descent converges very slowly there.',
    ],
  },

  presets: [
    {
      label: 'Bowl (convex)',
      description: 'Simple convex surface — gradient descent always finds the minimum.',
      state: { preset: 'bowl', startX: 2, startY: 2, learningRate: 0.1, momentum: false },
    },
    {
      label: 'Saddle',
      description: 'Saddle point at origin — gradient magnitude near zero makes convergence stall.',
      state: { preset: 'saddle', startX: 1.5, startY: 0.5, learningRate: 0.1, momentum: false },
    },
    {
      label: 'Rosenbrock',
      description: 'Narrow curved valley leading to (1,1) — a classic hard optimization case.',
      state: { preset: 'rosenbrock', startX: -1, startY: 1, learningRate: 0.001, momentum: true },
    },
    {
      label: 'Beale (flat region)',
      description: 'Flat region near the minimum — tiny gradients slow convergence drastically.',
      state: { preset: 'beale', startX: 1, startY: 0, learningRate: 0.005, momentum: true },
    },
  ],

  explain: [
    'Gradient descent is an iterative optimization algorithm that finds a minimum of a function ',
    'by repeatedly stepping in the direction opposite to the gradient. ',
    'At each step: x ← x − α · ∇f(x), where α is the learning rate.',
    '\n\n',
    'The learning rate controls step size. Too small: slow convergence. ',
    'Too large: the ball overshoots the minimum and may diverge. ',
    'Momentum (v = βv + ∇f; x ← x − αv) accumulates velocity, ',
    'helping escape flat regions and dampen oscillations in narrow valleys.',
    '\n\n',
    'The Rosenbrock function is a classic hard case: a narrow curved valley ',
    'leads to the minimum at (1, 1). Standard gradient descent converges slowly; ',
    'momentum helps significantly. The Beale function has a flat region near the minimum, ',
    'where gradients are tiny and convergence is slow regardless of learning rate.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      '',
      '# Define loss surface (bowl: f = x^2 + 2y^2)',
      'params = torch.tensor([2.0, 2.0], requires_grad=True)',
      '',
      'optimizer = torch.optim.SGD([params], lr=0.1, momentum=0.0)',
      '',
      'for step in range(100):',
      '    optimizer.zero_grad()',
      '    x, y = params[0], params[1]',
      '    loss = x**2 + 2*y**2',
      '    loss.backward()',
      '    optimizer.step()',
      '    if step % 10 == 0:',
      '        print(f"step {step:3d}  loss={loss.item():.6f}  pos=({x.item():.4f}, {y.item():.4f})")',
      '',
      '# Try momentum=0.9 to see faster convergence on Rosenbrock:',
      '# optimizer = torch.optim.SGD([params], lr=0.001, momentum=0.9)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What happens when the learning rate is set too high on a convex loss surface?',
      options: [
        'The algorithm converges faster to the minimum',
        'The ball overshoots and oscillates, potentially diverging',
        'Momentum is automatically reduced to compensate',
        'The gradient becomes zero at the minimum',
      ],
      correct: 1,
    },
    {
      prompt: 'Why does the gradient descent ball slow down near a saddle point?',
      options: [
        'The learning rate decreases automatically near saddle points',
        'The gradient magnitude is close to zero at a saddle point',
        'Momentum always pushes the ball away from saddle points',
        'The loss surface is undefined at saddle points',
      ],
      correct: 1,
    },
  ],
});
