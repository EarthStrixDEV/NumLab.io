import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import OhmsLawView from './ohms-law-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type SolveFor = 'V' | 'I' | 'R';

type OhmsState = {
  solveFor: SolveFor;
  V: number;
  I: number;
  R: number;
};

type OhmsResult = {
  V: number;
  I: number;
  R: number;
  P: number;
};

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<OhmsState, OhmsResult>({
  slug: 'circuits/ohms-law',
  title: "Ohm's Law Explorer",
  tagline: 'Adjust V, I, or R. See the triangle close itself.',
  domain: 'engineering',
  tags: ['circuits', 'electricity'],

  initialState: {
    solveFor: 'V',
    V: 5,
    I: 0.1,
    R: 50,
  },

  stateSchema: z.object({
    solveFor: z.enum(['V', 'I', 'R']),
    V: z.number(),
    I: z.number(),
    R: z.number(),
  }),

  compute: ({ solveFor, V, I, R }): OhmsResult => {
    let vFinal = V, iFinal = I, rFinal = R;
    if (solveFor === 'V') {
      vFinal = iFinal * rFinal;
    } else if (solveFor === 'I') {
      iFinal = rFinal > 0 ? vFinal / rFinal : 0;
    } else {
      rFinal = iFinal > 0 ? vFinal / iFinal : Infinity;
    }
    const P = vFinal * iFinal;
    return { V: vFinal, I: iFinal, R: rFinal, P };
  },

  render: (ctx) => <OhmsLawView ctx={ctx} />,

  howToPlay: {
    intro: 'Voltage equals current times resistance. Lock any two; the third is determined.',
    steps: [
      {
        action: 'Pick a solve-for chip (V, I, or R)',
        effect: 'That quantity becomes the computed output — the other two are your inputs',
        icon: 'click',
      },
      {
        action: 'Adjust the two input sliders',
        effect: 'The locked quantity updates instantly with the Ohm\'s Law result',
        icon: 'slide',
      },
      {
        action: 'Watch the power readout',
        effect: 'Power dissipated updates as P = V × I = I²R = V²/R',
        icon: 'observe',
      },
    ],
    notice: [
      'Power = VI = I²R = V²/R. Same law, three forms.',
      'Resistance cannot be negative — the slider is clamped at 0.',
    ],
  },

  presets: [
    {
      label: 'LED circuit',
      description: 'Typical 3.3 V supply with a 330 Ω current-limiting resistor',
      state: { solveFor: 'I', V: 3.3, R: 330 },
    },
    {
      label: 'Phone charger',
      description: '5 V USB output into a 10 Ω load',
      state: { solveFor: 'I', V: 5, R: 10 },
    },
    {
      label: 'House appliance',
      description: '120 V mains with a 1200 Ω resistive load (120 W)',
      state: { solveFor: 'I', V: 120, R: 1200 },
    },
  ],

  explain: [
    "Ohm's Law states that the voltage across a conductor is directly proportional to the current ",
    'through it, with resistance as the proportionality constant: V = I × R. ',
    'This relationship holds for ideal resistors at constant temperature.',
    '\n\n',
    'Given any two quantities, the third is fully determined. Voltage (V) drives current through ',
    'resistance. Resistance opposes current flow — higher R means less current for the same voltage. ',
    'Power dissipated as heat is P = V × I = I²R = V²/R.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      '# Ohm\'s Law: V = I * R',
      '',
      'def solve_ohms(V=None, I=None, R=None):',
      '    if V is None: return I * R, I, R',
      '    if I is None: return V, V / R, R',
      '    if R is None: return V, I, V / I',
      '',
      'V, I, R = solve_ohms(I=0.1, R=50)',
      'print(f"V = {V} V")   # 5.0 V',
      'print(f"P = {V * I} W")  # 0.5 W',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'A resistor has 12 V across it and 3 A flowing through it. What is its resistance?',
      options: ['4 Ω', '36 Ω', '0.25 Ω', '15 Ω'],
      correct: 0,
    },
    {
      prompt: 'If resistance doubles while voltage stays constant, what happens to current?',
      options: ['It halves', 'It doubles', 'It stays the same', 'It quadruples'],
      correct: 0,
    },
  ],
});
