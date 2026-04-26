import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import DotProductView from './dot-product-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec2 = [number, number];

type DotState = {
  a: Vec2;
  b: Vec2;
};

type DotResult = {
  dot: number;
  magA: number;
  magB: number;
  cosTheta: number;
  thetaDeg: number;
  thetaRad: number;
  sign: 'positive' | 'negative' | 'zero';
  projScalar: number;
};

const vec2Schema = z.tuple([z.number(), z.number()]);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function mag(v: Vec2): number {
  return Math.sqrt(v[0] * v[0] + v[1] * v[1]);
}

function dot(a: Vec2, b: Vec2): number {
  return a[0] * b[0] + a[1] * b[1];
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<DotState, DotResult>({
  slug: 'vector/dot-product',
  title: 'Dot Product',
  tagline: 'Two vectors, one number. See what projection really means.',
  domain: 'math',
  tags: ['vector', 'projection'],

  initialState: {
    a: [3, 1],
    b: [2, 2],
  },

  stateSchema: z.object({
    a: vec2Schema,
    b: vec2Schema,
  }),

  compute: ({ a, b }): DotResult => {
    const d = dot(a, b);
    const magA = mag(a);
    const magB = mag(b);
    const cosTheta = magA > 0 && magB > 0 ? d / (magA * magB) : 1;
    const clampedCos = Math.max(-1, Math.min(1, cosTheta));
    const thetaRad = Math.acos(clampedCos);
    const thetaDeg = (thetaRad * 180) / Math.PI;
    const sign: DotResult['sign'] =
      Math.abs(d) < 0.001 ? 'zero' : d > 0 ? 'positive' : 'negative';
    const projScalar = magB > 0 ? d / magB : 0;

    return { dot: d, magA, magB, cosTheta: clampedCos, thetaDeg, thetaRad, sign, projScalar };
  },

  render: (ctx) => <DotProductView ctx={ctx} />,

  howToPlay: {
    intro: 'Two vectors, one number. The dot product measures how much two directions align.',
    steps: [
      {
        action: 'Drag vector A to a new direction',
        effect: 'The angle between A and B updates and the dot product recalculates',
        icon: 'drag',
      },
      {
        action: 'Drag vector B to a new direction',
        effect: 'The projection shadow of A onto B moves along with the sign indicator',
        icon: 'drag',
      },
      {
        action: 'Point A and B in opposite directions',
        effect: 'The dot product becomes negative — the angle exceeds 90°',
        icon: 'observe',
      },
    ],
    notice: [
      'When perpendicular, the dot product is exactly zero regardless of magnitudes',
      'The dot product equals |A||B|cos(θ) — only the angle and lengths matter, not position',
    ],
  },

  presets: [
    {
      label: 'Parallel',
      description: 'Dot product = |A||B|, maximum alignment',
      state: { a: [3, 0], b: [2, 0] },
    },
    {
      label: 'Perpendicular',
      description: 'Dot product = 0',
      state: { a: [3, 0], b: [0, 2] },
    },
    {
      label: 'Opposite',
      description: 'Dot product negative, angle = 180°',
      state: { a: [3, 0], b: [-2, 0] },
    },
    {
      label: '45° angle',
      description: 'Partial alignment',
      state: { a: [3, 0], b: [2, 2] },
    },
  ],

  explain: [
    'The dot product of two vectors A and B is a single number defined as A·B = a₁b₁ + a₂b₂. ',
    'It equals |A||B|cos(θ), where θ is the angle between them. ',
    'When the vectors point in the same general direction (θ < 90°), the dot product is positive. ',
    'When perpendicular, it is zero. When they point away from each other (θ > 90°), it is negative.\n\n',
    'The dashed line shows the projection of A onto B — the "shadow" A casts on B. ',
    'The scalar projection comp_B(A) = A·B/|B| measures how much of A lies in the direction of B. ',
    'This is the geometric intuition behind dot product: it measures alignment between two directions.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'A = np.array([3, 1])',
      'B = np.array([2, 2])',
      '',
      '# Dot product',
      'dot = np.dot(A, B)  # or A @ B',
      'print(f"A · B = {dot}")  # 8',
      '',
      '# Angle between vectors',
      'cos_theta = dot / (np.linalg.norm(A) * np.linalg.norm(B))',
      'theta_deg = np.degrees(np.arccos(np.clip(cos_theta, -1, 1)))',
      'print(f"Angle = {theta_deg:.1f}°")',
      '',
      '# Scalar projection of A onto B',
      'proj_scalar = dot / np.linalg.norm(B)',
      'print(f"proj_B(A) = {proj_scalar:.3f}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'If A · B = 0, what can you conclude about vectors A and B?',
      options: [
        'They are perpendicular (orthogonal) to each other',
        'They are parallel and point in the same direction',
        'One of the vectors is the zero vector',
        'They have equal magnitudes',
      ],
      correct: 0,
    },
    {
      prompt: 'Is the dot product commutative? That is, does A · B always equal B · A?',
      options: [
        'Yes — the dot product is always commutative',
        'No — the order of vectors changes the result',
        'Only when both vectors have the same magnitude',
        'Only when the vectors are orthogonal',
      ],
      correct: 0,
    },
  ],
});
