import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import RcChargeView from './rc-charge-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type RcMode = 'charge' | 'discharge';

type RcState = {
  R: number;        // ohms
  C: number;        // microfarads
  Vs: number;       // source voltage (V)
  mode: RcMode;
};

type RcResult = {
  tau: number;      // RC time constant (s)
  tau63: number;    // voltage at 1τ
  tau5: number;     // time to 99.3% (5τ)
};

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<RcState, RcResult>({
  slug: 'circuits/rc-charge',
  title: 'RC Circuit Charge',
  tagline: 'Release the switch. Watch the capacitor fill up exponentially.',
  domain: 'engineering',
  tags: ['circuits', 'calculus'],
  featured: true,

  initialState: {
    R: 1000,
    C: 100,
    Vs: 5,
    mode: 'charge',
  },

  stateSchema: z.object({
    R: z.number().min(100).max(100000),
    C: z.number().min(1).max(1000),
    Vs: z.number().min(1).max(24),
    mode: z.enum(['charge', 'discharge']),
  }),

  compute: ({ R, C, Vs }): RcResult => {
    const C_farads = C * 1e-6;
    const tau = R * C_farads;             // seconds
    const tau63 = Vs * (1 - Math.exp(-1)); // V at 1τ
    const tau5 = 5 * tau;                 // time to ~99.3%
    return { tau, tau63, tau5 };
  },

  render: (ctx) => <RcChargeView ctx={ctx} />,

  howToPlay: {
    intro: 'Close the switch. The capacitor charges exponentially toward the source voltage.',
    steps: [
      {
        action: 'Slide R to change resistance',
        effect: 'Time constant τ = RC shifts — larger R means a slower charge curve',
        icon: 'slide',
      },
      {
        action: 'Slide C to change capacitance',
        effect: 'Larger C also increases τ, stretching the exponential further in time',
        icon: 'slide',
      },
      {
        action: 'Toggle the mode between charge and discharge',
        effect: 'Curve flips — discharge falls from V_s toward zero following the same τ',
        icon: 'click',
      },
      {
        action: 'Observe the V_c(t) curve and τ readout',
        effect: 'Vertical marker shows exactly where 1τ, 2τ … 5τ fall on the timeline',
        icon: 'observe',
      },
    ],
    notice: [
      'After one τ, the capacitor reaches ~63.2% of its final voltage.',
      'After 5τ the capacitor is considered fully charged (99.3%).',
      'Discharge is the mirror image — same τ, voltage falling instead of rising.',
    ],
  },

  presets: [
    {
      label: 'Slow (big RC)',
      description: 'Large R and C produce a long time constant — watch the curve stretch',
      state: { R: 50000, C: 1000, mode: 'charge' },
    },
    {
      label: 'Fast (small RC)',
      description: 'Small R and C — capacitor charges almost instantly',
      state: { R: 100, C: 1, mode: 'charge' },
    },
    {
      label: 'Discharge mode',
      description: 'Start at V_s and decay exponentially toward zero',
      state: { R: 1000, C: 100, mode: 'discharge' },
    },
  ],

  explain: [
    'When a switch closes in an RC circuit, the capacitor charges toward the source voltage ',
    'following V_c(t) = V_s(1 − e^(−t/RC)). The time constant τ = RC sets the charging speed — ',
    'at t = τ the capacitor reaches 63.2% of its final voltage.',
    '\n\n',
    'After 5τ the capacitor is effectively fully charged (99.3%). Discharge follows V_c(t) = V_0 · e^(−t/RC). ',
    'The current I(t) = (V_s/R)·e^(−t/RC) decays exponentially from its peak at t=0. ',
    'Larger R or C increases τ and slows both charging and discharging.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'R = 1000    # ohms',
      'C = 100e-6  # farads',
      'Vs = 5      # volts',
      '',
      'tau = R * C',
      't = np.linspace(0, 5 * tau, 500)',
      '',
      '# Charging',
      'Vc = Vs * (1 - np.exp(-t / tau))',
      'I  = (Vs / R) * np.exp(-t / tau)',
      '',
      'print(f"tau = {tau*1000:.1f} ms")',
      'print(f"V at 1tau = {Vc[np.argmin(np.abs(t-tau))]:.3f} V")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'If R = 2 kΩ and C = 50 μF, what is the time constant τ?',
      options: ['0.1 s', '0.01 s', '1 s', '0.5 s'],
      correct: 0,
    },
    {
      prompt: 'At t = τ, what percentage of the source voltage has the capacitor reached?',
      options: ['63.2%', '50%', '86.5%', '99.3%'],
      correct: 0,
    },
    {
      prompt: 'After how many time constants is the capacitor considered fully charged?',
      options: ['5τ', '1τ', '2τ', '10τ'],
      correct: 0,
    },
  ],
});
