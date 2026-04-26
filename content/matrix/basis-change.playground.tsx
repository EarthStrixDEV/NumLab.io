import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import BasisChangeView from './basis-change-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec2 = [number, number];

type BasisState = {
  e1: Vec2;       // new basis vector 1 (in standard coords)
  e2: Vec2;       // new basis vector 2 (in standard coords)
  v: Vec2;        // vector to re-express (in standard coords)
  showBothGrids: boolean;
};

type BasisResult = {
  P: [[number, number], [number, number]]; // change-of-basis matrix [e1 | e2]
  Pinv: [[number, number], [number, number]] | null; // inverse
  vNew: Vec2 | null;  // v in new basis
  det: number;
  singular: boolean;
};

const vec2Schema = z.tuple([z.number(), z.number()]);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function det2(a: number, b: number, c: number, d: number): number {
  return a * d - b * c;
}

function invert2x2(
  a: number, b: number, c: number, d: number
): [[number, number], [number, number]] | null {
  const D = det2(a, b, c, d);
  if (Math.abs(D) < 0.0001) return null;
  return [
    [d / D, -b / D],
    [-c / D, a / D],
  ];
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<BasisState, BasisResult>({
  slug: 'matrix/basis-change',
  title: 'Basis Change',
  tagline: 'Pick a new coordinate system. Watch every vector re-express itself.',
  domain: 'math',
  tags: ['linear-algebra', 'transformation'],

  initialState: {
    e1: [1, 1],
    e2: [-1, 1],
    v: [2, 1],
    showBothGrids: true,
  },

  stateSchema: z.object({
    e1: vec2Schema,
    e2: vec2Schema,
    v: vec2Schema,
    showBothGrids: z.boolean(),
  }),

  compute: ({ e1, e2, v }): BasisResult => {
    const [a, c] = e1; // column 1 of P
    const [b, d] = e2; // column 2 of P
    const P: BasisResult['P'] = [[a, b], [c, d]];
    const D = det2(a, b, c, d);
    const Pinv = invert2x2(a, b, c, d);
    const singular = Math.abs(D) < 0.0001;

    let vNew: Vec2 | null = null;
    if (Pinv) {
      vNew = [
        Pinv[0][0] * v[0] + Pinv[0][1] * v[1],
        Pinv[1][0] * v[0] + Pinv[1][1] * v[1],
      ];
    }

    return { P, Pinv, vNew, det: D, singular };
  },

  render: (ctx) => <BasisChangeView ctx={ctx} />,

  howToPlay: {
    intro: 'A vector exists independently of coordinates. Change the basis and watch the same vector get expressed differently.',
    steps: [
      {
        action: 'Drag the e1 or e2 basis vectors on the plane',
        effect: 'The new coordinate grid redraws and the coordinates of v in the new basis update',
        icon: 'drag',
      },
      {
        action: 'Type new values for vector v',
        effect: 'The vector moves in standard space; its new-basis coordinates recalculate',
        icon: 'type',
      },
      {
        action: 'Toggle "show both grids" to compare standard and new-basis views side by side',
        effect: 'Both grids appear simultaneously, showing the same v from two perspectives',
        icon: 'click',
      },
      {
        action: 'Try making e1 and e2 parallel',
        effect: 'The basis becomes singular — coordinates in the new basis are undefined',
        icon: 'observe',
      },
    ],
    notice: [
      'The vector arrow in standard space never moves — only its coordinate labels change',
      'When the new basis is orthogonal, the coordinate axes look like a simple rotation of the standard grid',
    ],
  },

  presets: [
    {
      label: 'Standard basis',
      description: 'New basis identical to standard — no change in coordinates',
      state: { e1: [1, 0], e2: [0, 1] },
    },
    {
      label: 'Rotated 45°',
      description: 'Diagonal basis at equal scale',
      state: { e1: [1, 1], e2: [-1, 1] },
    },
    {
      label: 'Stretched',
      description: 'Non-uniform scale on each axis',
      state: { e1: [2, 0], e2: [0, 0.5] },
    },
  ],

  explain: [
    'A basis is a set of independent vectors that span a space — any vector can be written as a unique combination of basis vectors. ',
    'The standard basis uses î = (1,0) and ĵ = (0,1), but any two independent vectors work.\n\n',
    'Changing basis means expressing the same vector using different "rulers". ',
    'If the new basis vectors are e₁ and e₂ (columns of matrix P), then P converts new-basis coordinates to standard coordinates: v_standard = P · v_new. ',
    'Going the other way: v_new = P⁻¹ · v_standard.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      '# New basis vectors (columns of P)',
      'e1 = np.array([1, 1])',
      'e2 = np.array([-1, 1])',
      '',
      '# Change-of-basis matrix',
      'P = np.column_stack([e1, e2])',
      'print("P =", P)',
      '',
      '# Vector in standard coordinates',
      'v = np.array([2, 1])',
      '',
      '# Express v in the new basis',
      'v_new = np.linalg.solve(P, v)',
      'print(f"v in new basis = {v_new}")',
      '',
      '# Verify: P @ v_new should equal v',
      'print(f"Check: P @ v_new = {P @ v_new}")',
    ].join('\n'),
  },
});
