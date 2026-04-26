import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import CrossProductView from './cross-product-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec3 = [number, number, number];

type CrossState = {
  a: Vec3;
  b: Vec3;
};

type CrossResult = {
  c: Vec3;
  magA: number;
  magB: number;
  magC: number;
  unitC: Vec3 | null;
  areaParallelogram: number;
  sinTheta: number;
  swapped: boolean;
};

const vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function mag3(v: Vec3): number {
  return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<CrossState, CrossResult>({
  slug: 'vector/cross-product',
  title: 'Cross Product',
  tagline: 'Pull two 3D vectors apart. The perpendicular area appears.',
  domain: 'math',
  tags: ['vector', '3d'],

  initialState: {
    a: [1, 0, 0],
    b: [0, 1, 0],
  },

  stateSchema: z.object({
    a: vec3Schema,
    b: vec3Schema,
  }),

  compute: ({ a, b }): CrossResult => {
    const c = cross(a, b);
    const magA = mag3(a);
    const magB = mag3(b);
    const magC = mag3(c);
    const unitC: Vec3 | null =
      magC > 0.0001
        ? [c[0] / magC, c[1] / magC, c[2] / magC]
        : null;
    const areaParallelogram = magC;
    const sinTheta = magA > 0 && magB > 0 ? magC / (magA * magB) : 0;

    return { c, magA, magB, magC, unitC, areaParallelogram, sinTheta, swapped: false };
  },

  render: (ctx) => <CrossProductView ctx={ctx} />,

  howToPlay: {
    intro: 'Two 3D vectors produce a third one perpendicular to both. The right-hand rule determines its direction.',
    steps: [
      {
        action: 'Type new x, y, z values for vector A',
        effect: 'The cross product vector C recomputes and the parallelogram area updates',
        icon: 'type',
      },
      {
        action: 'Type new values for vector B',
        effect: 'C rotates to stay perpendicular to both A and B',
        icon: 'type',
      },
      {
        action: 'Swap A and B using the swap button',
        effect: 'The result vector C flips to the opposite direction — anticommutativity in action',
        icon: 'click',
      },
      {
        action: 'Make A and B parallel by setting matching directions',
        effect: 'The result drops to zero — parallel vectors span no area',
        icon: 'observe',
      },
    ],
    notice: [
      'A×B = −(B×A): swapping operands negates the result',
      'The magnitude |A×B| equals the area of the parallelogram spanned by A and B',
    ],
  },

  presets: [
    {
      label: 'i × j = k',
      description: 'Standard basis cross product',
      state: { a: [1, 0, 0], b: [0, 1, 0] },
    },
    {
      label: 'Parallel',
      description: 'Same direction — result is zero vector',
      state: { a: [1, 0, 0], b: [2, 0, 0] },
    },
    {
      label: 'Anti-parallel',
      description: 'Opposite direction — result is also zero',
      state: { a: [1, 0, 0], b: [-1, 0, 0] },
    },
  ],

  explain: [
    'The cross product of two 3D vectors A and B produces a third vector C = A×B that is perpendicular to both. ',
    'Its magnitude equals the area of the parallelogram spanned by A and B: |A×B| = |A||B|sin(θ). ',
    'The direction follows the right-hand rule: curl the fingers from A toward B, and the thumb points in the direction of C.\n\n',
    'Unlike the dot product, the cross product is anticommutative: A×B = −(B×A). ',
    'Swapping the vectors flips the result vector to the opposite direction. ',
    'When A and B are parallel (θ = 0° or 180°), the cross product is the zero vector — the parallelogram collapses to a line.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'A = np.array([1, 0, 0])',
      'B = np.array([0, 1, 0])',
      '',
      '# Cross product',
      'C = np.cross(A, B)',
      'print(C)  # [0, 0, 1]  — points along z-axis',
      '',
      '# Magnitude equals area of parallelogram',
      'area = np.linalg.norm(C)',
      'print(f"|A×B| = {area:.4f}")',
      '',
      '# Anticommutativity',
      'print(np.cross(B, A))  # [0, 0, -1]  — flipped',
      '',
      '# Unit vector',
      'unit_C = C / np.linalg.norm(C)',
      'print(f"ĉ = {unit_C}")',
    ].join('\n'),
  },
});
