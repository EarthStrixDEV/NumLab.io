import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import BeamBendingView from './beam-bending-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type SupportType = 'simply-supported' | 'cantilever' | 'fixed-fixed';

type BeamState = {
  load: number;          // N — point load
  loadPos: number;       // 0–1 normalized position along beam
  length: number;        // m
  EI: number;            // N·m² — flexural rigidity (E × I)
  supportType: SupportType;
};

type BeamResult = {
  maxDeflection: number;   // m
  maxMoment: number;       // N·m
  reactionA: number;       // N (left support)
  reactionB: number;       // N (right support / wall)
  deflectionPoints: { x: number; delta: number }[];
  momentPoints: { x: number; M: number }[];
  shearPoints: { x: number; V: number }[];
};

// ─── Math ─────────────────────────────────────────────────────────────────────

function computeSimplySupported(P: number, a: number, L: number, EI: number, N = 60) {
  // a = load position from left
  const b = L - a;
  const RA = P * b / L;
  const RB = P * a / L;
  const Mmax = RA * a;

  const deflectionPoints: { x: number; delta: number }[] = [];
  const momentPoints: { x: number; M: number }[] = [];
  const shearPoints: { x: number; V: number }[] = [];

  for (let i = 0; i <= N; i++) {
    const x = (i / N) * L;
    // Moment
    const M = x <= a ? RA * x : RA * x - P * (x - a);
    momentPoints.push({ x, M });
    // Shear
    const V = x < a ? RA : RA - P;
    shearPoints.push({ x, V });
    // Deflection (analytic for simply supported with point load)
    let delta = 0;
    if (x <= a) {
      delta = (P * b * x) / (6 * EI * L) * (L * L - b * b - x * x);
    } else {
      delta = (P * a * (L - x)) / (6 * EI * L) * (2 * L * x - a * a - x * x);
    }
    deflectionPoints.push({ x, delta });
  }

  const maxDeflection = Math.max(...deflectionPoints.map((p) => Math.abs(p.delta)));
  return { reactionA: RA, reactionB: RB, maxDeflection, maxMoment: Mmax, deflectionPoints, momentPoints, shearPoints };
}

function computeCantilever(P: number, a: number, L: number, EI: number, N = 60) {
  // Fixed at left (x=0), load at x=a
  const deflectionPoints: { x: number; delta: number }[] = [];
  const momentPoints: { x: number; M: number }[] = [];
  const shearPoints: { x: number; V: number }[] = [];

  for (let i = 0; i <= N; i++) {
    const x = (i / N) * L;
    const M = x <= a ? P * (a - x) : 0;
    const V = x <= a ? P : 0;
    // Deflection for cantilever, load at x=a
    let delta = 0;
    if (x <= a) {
      delta = (P * x * x) / (6 * EI) * (3 * a - x);
    } else {
      delta = (P * a * a) / (6 * EI) * (3 * x - a);
    }
    deflectionPoints.push({ x, delta });
    momentPoints.push({ x, M });
    shearPoints.push({ x, V });
  }

  const maxDeflection = Math.max(...deflectionPoints.map((p) => Math.abs(p.delta)));
  return {
    reactionA: P,
    reactionB: P * a,
    maxDeflection,
    maxMoment: P * a,
    deflectionPoints,
    momentPoints,
    shearPoints,
  };
}

function computeFixedFixed(P: number, a: number, L: number, EI: number, N = 60) {
  // Both ends fixed, point load at x=a
  const b = L - a;
  const RA = P * b * b * (3 * a + b) / (L * L * L);
  const RB = P * a * a * (a + 3 * b) / (L * L * L);
  const MA = P * a * b * b / (L * L);  // Fixed-end moments
  const MB = P * a * a * b / (L * L);

  const deflectionPoints: { x: number; delta: number }[] = [];
  const momentPoints: { x: number; M: number }[] = [];
  const shearPoints: { x: number; V: number }[] = [];

  for (let i = 0; i <= N; i++) {
    const x = (i / N) * L;
    const M = x <= a
      ? RA * x - MA
      : RA * x - MA - P * (x - a);
    const V = x <= a ? RA : RA - P;
    // Approximated deflection using superposition
    let delta = 0;
    if (x <= a) {
      delta = (P * b * b * x * x) / (6 * EI * L * L * L) * (3 * a * L - x * (3 * a + b));
    } else {
      delta = (P * a * a * (L - x) * (L - x)) / (6 * EI * L * L * L) * (3 * b * L - (L - x) * (a + 3 * b));
    }
    deflectionPoints.push({ x, delta });
    momentPoints.push({ x, M });
    shearPoints.push({ x, V });
  }

  const maxDeflection = Math.max(...deflectionPoints.map((p) => Math.abs(p.delta)));
  return {
    reactionA: RA,
    reactionB: RB,
    maxDeflection,
    maxMoment: Math.max(Math.abs(MA), Math.abs(MB), P * a * b / L),
    deflectionPoints,
    momentPoints,
    shearPoints,
  };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<BeamState, BeamResult>({
  slug: 'structures/beam-bending',
  title: 'Beam Bending',
  tagline: 'Apply a load. See where the beam deflects most.',
  domain: 'engineering',
  tags: ['structures', 'stress'],

  initialState: {
    load: 1000,
    loadPos: 0.5,
    length: 4,
    EI: 2000,
    supportType: 'simply-supported',
  },

  stateSchema: z.object({
    load: z.number().min(0).max(100000),
    loadPos: z.number().min(0.01).max(0.99),
    length: z.number().min(0.5).max(20),
    EI: z.number().min(100).max(1000000),
    supportType: z.enum(['simply-supported', 'cantilever', 'fixed-fixed']),
  }),

  compute: ({ load, loadPos, length, EI, supportType }): BeamResult => {
    const a = loadPos * length;
    const P = load;
    const L = length;

    if (supportType === 'simply-supported') {
      return computeSimplySupported(P, a, L, EI);
    } else if (supportType === 'cantilever') {
      return computeCantilever(P, a, L, EI);
    } else {
      return computeFixedFixed(P, a, L, EI);
    }
  },

  render: (ctx) => <BeamBendingView ctx={ctx} />,

  howToPlay: {
    intro: 'Apply a load. Beam deflects. Moment and shear diagrams update.',
    steps: [
      {
        action: 'Drag the load position slider along the beam',
        effect: 'Load arrow moves — reaction forces and diagrams recalculate',
        icon: 'drag',
      },
      {
        action: 'Change the support type (simply supported / cantilever / fixed-fixed)',
        effect: 'Boundary conditions change — deflected shape and diagrams transform completely',
        icon: 'click',
      },
      {
        action: 'Adjust load magnitude and beam length',
        effect: 'Deflection grows cubically with length — doubling length increases deflection 8×',
        icon: 'slide',
      },
      {
        action: 'Observe the moment and shear diagrams below the beam',
        effect: 'Max moment appears where shear crosses zero',
        icon: 'observe',
      },
    ],
    notice: [
      'Max moment occurs where shear crosses zero.',
      'Max deflection for a simply supported beam with central load is PL³ / (48EI).',
      'Fixed-fixed beams deflect much less than simply supported beams under the same load.',
    ],
  },

  presets: [
    {
      label: 'Simply supported',
      description: 'Pinned at both ends — classic textbook beam',
      state: { supportType: 'simply-supported', load: 1000, loadPos: 0.5, length: 4, EI: 2000 },
    },
    {
      label: 'Cantilever',
      description: 'Fixed at the wall, free at the tip — max deflection at the free end',
      state: { supportType: 'cantilever', load: 1000, loadPos: 0.9, length: 4, EI: 2000 },
    },
    {
      label: 'Fixed-fixed',
      description: 'Both ends clamped — stiffest configuration, smallest deflection',
      state: { supportType: 'fixed-fixed', load: 1000, loadPos: 0.5, length: 4, EI: 2000 },
    },
    {
      label: 'Point load at tip',
      description: 'Cantilever with load at the free end — worst case deflection',
      state: { supportType: 'cantilever', load: 2000, loadPos: 0.99, length: 6, EI: 2000 },
    },
  ],

  explain: [
    "Beam bending is governed by the Euler-Bernoulli beam theory: M = EI·d²y/dx² where M is bending moment, ",
    "E is Young's modulus, I is the second moment of area, and y is deflection.",
    '\n\n',
    'The bending moment diagram shows internal moments that resist external loads. ',
    'The shear force diagram shows vertical internal forces. Deflection is largest where curvature accumulates. ',
    'EI (flexural rigidity) combines material stiffness (E) and cross-section geometry (I) — higher EI resists deflection more.',
  ].join(''),

  checkYourself: [
    {
      prompt: 'For a simply supported beam with a central point load P and length L, where is the maximum bending moment?',
      options: ['At the midspan', 'At the supports', 'At the quarter points', 'Uniformly distributed'],
      correct: 0,
    },
    {
      prompt: 'If beam length doubles (all else constant), how does maximum deflection for a central load change?',
      options: [
        'It increases 8× (cubic relationship)',
        'It doubles',
        'It quadruples',
        'It stays the same',
      ],
      correct: 0,
    },
  ],
});
