import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import NewtonSecondView from './newton-second-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type NewtonState = {
  mass: number;          // kg
  forceApplied: number;  // N (horizontal)
  mu: number;            // friction coefficient (0 = frictionless)
  showFriction: boolean;
};

type NewtonResult = {
  normalForce: number;  // N
  frictionForce: number;// N
  netForce: number;     // N
  acceleration: number; // m/s²
  weight: number;       // N
};

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<NewtonState, NewtonResult>({
  slug: 'mechanics/newton-second',
  title: 'Force & Acceleration',
  tagline: 'Push a block. See F = ma play out in real numbers.',
  domain: 'engineering',
  tags: ['mechanics', 'newton'],

  initialState: {
    mass: 5,
    forceApplied: 20,
    mu: 0,
    showFriction: false,
  },

  stateSchema: z.object({
    mass: z.number().min(0.5).max(50),
    forceApplied: z.number().min(0).max(200),
    mu: z.number().min(0).max(1),
    showFriction: z.boolean(),
  }),

  compute: ({ mass, forceApplied, mu, showFriction }): NewtonResult => {
    const g = 9.81;
    const weight = mass * g;
    const normalForce = weight;
    const frictionForce = showFriction ? mu * normalForce : 0;
    const netForce = forceApplied - frictionForce;
    const acceleration = mass > 0 ? netForce / mass : 0;
    return { normalForce, frictionForce, netForce, acceleration, weight };
  },

  render: (ctx) => <NewtonSecondView ctx={ctx} />,

  howToPlay: {
    intro: 'Push a block. F = ma plays out in real numbers.',
    steps: [
      {
        action: 'Slide the applied force',
        effect: 'Force arrow grows — net force and acceleration update instantly',
        icon: 'slide',
      },
      {
        action: 'Slide the mass',
        effect: 'Same force, more mass → less acceleration. a = F_net / m',
        icon: 'slide',
      },
      {
        action: 'Toggle friction and adjust the friction coefficient μ',
        effect: 'Friction arrow appears — net force shrinks, acceleration drops',
        icon: 'click',
      },
      {
        action: 'Observe the force diagram and readouts',
        effect: 'Weight, normal force, friction, and net force are labeled separately',
        icon: 'observe',
      },
    ],
    notice: [
      'Double the force → double the acceleration (mass constant).',
      'Double the mass → half the acceleration (force constant).',
      'Friction force = μ × N. Enough friction can reduce net force to zero.',
    ],
  },

  presets: [
    {
      label: 'No friction',
      description: 'Frictionless surface — full applied force becomes net force',
      state: { mass: 5, forceApplied: 20, mu: 0, showFriction: false },
    },
    {
      label: 'With friction',
      description: 'Typical rubber-on-concrete μ ≈ 0.6',
      state: { mass: 5, forceApplied: 20, mu: 0.6, showFriction: true },
    },
    {
      label: 'Heavy box',
      description: 'Large mass — same push barely moves it',
      state: { mass: 40, forceApplied: 20, mu: 0, showFriction: false },
    },
    {
      label: 'Light puck',
      description: 'Low mass on ice — tiny force, large acceleration',
      state: { mass: 0.5, forceApplied: 5, mu: 0.02, showFriction: true },
    },
  ],

  explain: [
    "Newton's Second Law states F_net = ma: the net force on an object equals its mass times acceleration. ",
    'When multiple forces act, they add as vectors. Here, the applied force and friction act horizontally in opposite directions.',
    '\n\n',
    'Friction force = μN where N is the normal force (equal to weight on a flat surface). ',
    'As you increase mass, the same applied force produces less acceleration. ',
    'Increasing friction reduces the net force — enough friction can stop acceleration entirely.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      '# Newton\'s Second Law: F_net = m * a',
      '',
      'mass = 5       # kg',
      'F_applied = 20 # N',
      'mu = 0.2       # friction coefficient',
      'g = 9.81       # m/s²',
      '',
      'N = mass * g              # normal force',
      'F_friction = mu * N       # friction force',
      'F_net = F_applied - F_friction',
      'a = F_net / mass          # m/s²',
      '',
      'print(f"F_net = {F_net:.2f} N")',
      'print(f"a = {a:.2f} m/s²")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'A 10 kg block experiences a net force of 50 N. What is its acceleration?',
      options: ['5 m/s²', '0.2 m/s²', '500 m/s²', '50 m/s²'],
      correct: 0,
    },
    {
      prompt: 'If mass doubles while net force stays constant, what happens to acceleration?',
      options: ['It halves', 'It doubles', 'It stays the same', 'It quadruples'],
      correct: 0,
    },
    {
      prompt: 'On a frictionless surface, a 2 kg block is pushed with 8 N. What is acceleration?',
      options: ['4 m/s²', '16 m/s²', '0.25 m/s²', '6 m/s²'],
      correct: 0,
    },
  ],
});
