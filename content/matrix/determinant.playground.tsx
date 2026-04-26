import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import DeterminantView from './determinant-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type Mat2 = [[number, number], [number, number]];

type DetState = {
  matrix: Mat2;
};

type DetResult = {
  det: number;
  isZero: boolean;
  isNegative: boolean;
  areaSign: 'positive' | 'negative' | 'zero';
};

const mat2Schema = z.tuple([
  z.tuple([z.number(), z.number()]),
  z.tuple([z.number(), z.number()]),
]);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function det2x2([[a, b], [c, d]]: Mat2): number {
  return a * d - b * c;
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<DetState, DetResult>({
  slug: 'matrix/determinant',
  title: 'Determinant Explorer',
  tagline: 'Squeeze, flip, and scale a 2x2 grid. Watch det track the area.',
  domain: 'math',
  tags: ['linear-algebra', 'geometry'],

  initialState: {
    matrix: [[2, 1], [0, 2]],
  },

  stateSchema: z.object({
    matrix: mat2Schema,
  }),

  compute: ({ matrix }): DetResult => {
    const d = det2x2(matrix);
    const isZero = Math.abs(d) < 0.0001;
    const isNegative = d < -0.0001;
    const areaSign: DetResult['areaSign'] = isZero
      ? 'zero'
      : isNegative
      ? 'negative'
      : 'positive';
    return { det: d, isZero, isNegative, areaSign };
  },

  render: (ctx) => <DeterminantView ctx={ctx} />,

  howToPlay: {
    intro: 'The determinant measures how a matrix scales area. Positive preserves orientation; negative flips it.',
    steps: [
      {
        action: 'Type new values into the 2×2 matrix cells',
        effect: 'The parallelogram on the plane resizes and the determinant value updates',
        icon: 'type',
      },
      {
        action: 'Watch the parallelogram fill color',
        effect: 'Blue means positive det, red means orientation flipped, gray means collapsed to zero',
        icon: 'observe',
      },
      {
        action: 'Click a preset chip to load a named configuration',
        effect: 'The matrix and visualization jump to that example immediately',
        icon: 'click',
      },
    ],
    notice: [
      'Notice that when det = 0, both column vectors point in the same direction — the parallelogram flattens to a line',
      'The area of the parallelogram equals |det|, regardless of sign',
    ],
  },

  presets: [
    {
      label: 'Identity',
      description: 'det = 1, unit square preserved',
      state: { matrix: [[1, 0], [0, 1]] },
    },
    {
      label: 'Shear',
      description: 'det = 1, area unchanged but shape distorted',
      state: { matrix: [[1, 2], [0, 1]] },
    },
    {
      label: 'Singular',
      description: 'det = 0, collapses to a line',
      state: { matrix: [[2, 4], [1, 2]] },
    },
    {
      label: 'Reflection',
      description: 'det = -1, orientation flipped',
      state: { matrix: [[-1, 0], [0, 1]] },
    },
  ],

  explain: [
    'The determinant of a 2×2 matrix [[a, b], [c, d]] is the number ad − bc. ',
    'Geometrically, it measures how much the matrix scales area. ',
    'If you start with the unit square (the parallelogram spanned by (1,0) and (0,1)), ',
    'the transformed shape has area equal to |det|.\n\n',
    'The sign carries extra information: a positive determinant means orientation is preserved ',
    '(counter-clockwise before, counter-clockwise after). A negative determinant means the transformation ',
    'includes a reflection — the orientation flips. A determinant of exactly zero means the matrix is ',
    'singular: it collapses 2D space onto a 1D line or a single point, destroying information in one direction.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'M = np.array([[2, 1],',
      '              [0, 2]])',
      '',
      'det = np.linalg.det(M)',
      'print(f"det(M) = {det}")  # 4.0',
      '',
      '# Manually: ad - bc',
      'a, b, c, d = M[0,0], M[0,1], M[1,0], M[1,1]',
      'print(f"ad - bc = {a*d - b*c}")  # 4.0',
      '',
      '# Singular matrix (det = 0)',
      'S = np.array([[2, 4], [1, 2]])',
      'print(f"det(S) = {np.linalg.det(S):.6f}")  # 0.0',
      'print(f"rank(S) = {np.linalg.matrix_rank(S)}")  # 1 (collapsed)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What does a determinant of 0 indicate about a 2×2 matrix?',
      options: [
        'The matrix is singular and cannot be inverted',
        'The matrix is the identity matrix',
        'The transformation doubles all areas',
        'The matrix rotates vectors by 90 degrees',
      ],
      correct: 0,
    },
    {
      prompt: 'If det(A) = −3, what happens to orientation under the transformation?',
      options: [
        'Orientation is flipped (reflected) and area scales by 3',
        'Orientation is preserved and area scales by 3',
        'Orientation is flipped and area is reduced to 1/3',
        'The transformation has no effect on area',
      ],
      correct: 0,
    },
  ],
});
