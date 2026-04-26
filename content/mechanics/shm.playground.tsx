import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import ShmView from './shm-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type DampingMode = 'underdamped' | 'critical' | 'overdamped';

type ShmState = {
  amplitude: number;     // m — initial displacement
  mass: number;          // kg
  k: number;             // N/m — spring constant
  b: number;             // kg/s — damping coefficient
  dampingMode: DampingMode;
};

type ShmResult = {
  omega0: number;    // natural angular freq rad/s
  omegaD: number;    // damped angular freq
  period: number;    // seconds
  critB: number;     // critical damping b_crit = 2√(mk)
  zetaRatio: number; // b / b_crit  (>1 over, =1 critical, <1 under)
};

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<ShmState, ShmResult>({
  slug: 'mechanics/shm',
  title: 'Simple Harmonic Motion',
  tagline: 'Pull a spring. Release. See position, velocity, and energy oscillate.',
  domain: 'engineering',
  tags: ['oscillation', 'energy'],
  featured: true,

  initialState: {
    amplitude: 1.0,
    mass: 1.0,
    k: 10,
    b: 0.5,
    dampingMode: 'underdamped',
  },

  stateSchema: z.object({
    amplitude: z.number().min(0.1).max(2),
    mass: z.number().min(0.1).max(10),
    k: z.number().min(1).max(100),
    b: z.number().min(0).max(20),
    dampingMode: z.enum(['underdamped', 'critical', 'overdamped']),
  }),

  compute: ({ mass, k, b }): ShmResult => {
    const omega0 = Math.sqrt(k / mass);
    const critB = 2 * Math.sqrt(mass * k);
    const zetaRatio = b / critB;
    const omegaD = omega0 * Math.sqrt(Math.max(0, 1 - zetaRatio * zetaRatio));
    const period = omegaD > 0 ? (2 * Math.PI) / omegaD : Infinity;
    return { omega0, omegaD, period, critB, zetaRatio };
  },

  render: (ctx) => <ShmView ctx={ctx} />,

  howToPlay: {
    intro: 'Pull the spring. Release. Position, velocity, and energy oscillate.',
    steps: [
      {
        action: 'Slide the amplitude to set the initial displacement',
        effect: 'Larger pull means more stored potential energy at the start',
        icon: 'slide',
      },
      {
        action: 'Adjust spring constant k and mass',
        effect: 'Natural frequency ω₀ = √(k/m) changes — watch the period shift',
        icon: 'slide',
      },
      {
        action: 'Increase the damping coefficient b',
        effect: 'Oscillations decay faster — cross critical damping to see overdamped behavior',
        icon: 'slide',
      },
      {
        action: 'Watch the energy bars (KE and PE)',
        effect: 'Kinetic and potential energy exchange continuously — total falls only when damped',
        icon: 'observe',
      },
    ],
    notice: [
      'Total energy is constant in the undamped case. KE and PE exchange sinusoidally.',
      'Critical damping (b = 2√(mk)) gives the fastest return to rest without oscillation.',
      'Overdamped systems return to rest slower than critically damped ones.',
    ],
  },

  presets: [
    {
      label: 'Undamped',
      description: 'Zero damping — oscillation continues indefinitely',
      state: { amplitude: 1.0, mass: 1.0, k: 10, b: 0, dampingMode: 'underdamped' },
    },
    {
      label: 'Underdamped',
      description: 'Light damping — oscillations decay slowly over time',
      state: { amplitude: 1.0, mass: 1.0, k: 10, b: 0.5, dampingMode: 'underdamped' },
    },
    {
      label: 'Critical',
      description: 'b = 2√(mk) — fastest return to rest without overshoot',
      state: { amplitude: 1.0, mass: 1.0, k: 10, b: 6.32, dampingMode: 'critical' },
    },
    {
      label: 'Overdamped',
      description: 'Heavy damping — slow exponential return with no oscillation',
      state: { amplitude: 1.0, mass: 1.0, k: 10, b: 15, dampingMode: 'overdamped' },
    },
  ],

  explain: [
    'Simple Harmonic Motion describes any system where a restoring force is proportional to displacement: F = -kx. ',
    'For a spring-mass system, the natural frequency is ω₀ = √(k/m), giving period T = 2π/ω₀.',
    '\n\n',
    'Damping adds a velocity-proportional resistive force F_d = -bv. Three regimes exist: ',
    'underdamped (b < 2√(mk)) — oscillations that decay; critically damped (b = 2√(mk)) — ',
    'fastest return to rest without oscillation; overdamped (b > 2√(mk)) — slow exponential return.',
    '\n\n',
    'Energy alternates between kinetic (KE = ½mv²) and potential (PE = ½kx²). Without damping, total energy is constant.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'mass, k, b, A = 1.0, 10, 0.5, 1.0',
      'omega0 = np.sqrt(k / mass)',
      'b_crit = 2 * np.sqrt(mass * k)',
      'zeta = b / b_crit',
      'omegaD = omega0 * np.sqrt(1 - zeta**2)',
      '',
      't = np.linspace(0, 10, 1000)',
      '# Underdamped solution',
      'x = A * np.exp(-b/(2*mass)*t) * np.cos(omegaD*t)',
      'v = np.gradient(x, t)',
      '',
      'KE = 0.5 * mass * v**2',
      'PE = 0.5 * k * x**2',
      'E_total = KE + PE',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'If spring constant k quadruples and mass stays the same, what happens to natural frequency ω₀?',
      options: ['It doubles', 'It halves', 'It quadruples', 'It stays the same'],
      correct: 0,
    },
    {
      prompt: 'In an undamped system, when is kinetic energy at its maximum?',
      options: [
        'When displacement x = 0',
        'When displacement x = A (amplitude)',
        'At t = T/4',
        'When velocity = 0',
      ],
      correct: 0,
    },
  ],
});
