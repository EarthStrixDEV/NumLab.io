import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import VectorProjectionView from './projection-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec2 = [number, number];

type ProjectionState = {
  u: Vec2;   // vector to project (sky)
  v: Vec2;   // vector to project onto (peach)
  unitVectorMode: boolean;
};

type ProjectionResult = {
  scalarProj: number;        // comp_v(u) = u·v / |v|
  vectorProj: Vec2;          // proj_v(u) = (u·v/|v|²) * v
  perpComponent: Vec2;       // u - proj_v(u)
  magU: number;
  magV: number;
  dotProduct: number;
  sign: 'positive' | 'negative' | 'zero';
};

const vec2Schema = z.tuple([z.number(), z.number()]);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function dot(a: Vec2, b: Vec2): number {
  return a[0] * b[0] + a[1] * b[1];
}

function mag(v: Vec2): number {
  return Math.sqrt(v[0] * v[0] + v[1] * v[1]);
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<ProjectionState, ProjectionResult>({
  slug: 'vector/projection',
  title: 'Vector Projection',
  tagline: 'Shadow one vector onto another. See scalar vs vector projection live.',
  domain: 'math',
  tags: ['vector', 'geometry'],
  featured: true,

  initialState: {
    u: [3, 2],
    v: [3, 0],
    unitVectorMode: false,
  },

  stateSchema: z.object({
    u: vec2Schema,
    v: vec2Schema,
    unitVectorMode: z.boolean(),
  }),

  compute: ({ u, v }): ProjectionResult => {
    const d = dot(u, v);
    const magV = mag(v);
    const magU = mag(u);

    const scalarProj = magV > 0.0001 ? d / magV : 0;
    const scale = magV > 0.0001 ? d / (magV * magV) : 0;
    const vectorProj: Vec2 = [v[0] * scale, v[1] * scale];
    const perpComponent: Vec2 = [u[0] - vectorProj[0], u[1] - vectorProj[1]];

    const sign: ProjectionResult['sign'] =
      Math.abs(scalarProj) < 0.0001 ? 'zero' : scalarProj > 0 ? 'positive' : 'negative';

    return { scalarProj, vectorProj, perpComponent, magU, magV, dotProduct: d, sign };
  },

  render: (ctx) => <VectorProjectionView ctx={ctx} />,

  howToPlay: {
    intro: 'Project one vector onto another to find its shadow. Scalar and vector projection show two views of the same idea.',
    steps: [
      {
        action: 'Drag vector u (the one being projected)',
        effect: 'The shadow on v moves, and the scalar and vector projection values update',
        icon: 'drag',
      },
      {
        action: 'Drag vector v (the target direction)',
        effect: 'The projection axis rotates — watch how the shadow length changes',
        icon: 'drag',
      },
      {
        action: 'Toggle unit vector mode',
        effect: 'v is normalized to length 1, showing that projection direction is independent of v\'s magnitude',
        icon: 'click',
      },
      {
        action: 'Observe the perpendicular component arrow',
        effect: 'It always meets the projection at a right angle — u decomposes into two orthogonal parts',
        icon: 'observe',
      },
    ],
    notice: [
      'When u and v are perpendicular, the projection is zero — u casts no shadow in v\'s direction',
      'Doubling |v| does not change proj_v(u), but it does change the scalar projection formula denominator',
    ],
  },

  presets: [
    {
      label: 'Parallel',
      description: 'u along v — full projection, no perpendicular component',
      state: { u: [3, 0], v: [2, 0] },
    },
    {
      label: 'Perpendicular',
      description: 'Projection = zero',
      state: { u: [0, 3], v: [3, 0] },
    },
    {
      label: '45° angle',
      description: 'Equal split between projection and perpendicular',
      state: { u: [2, 2], v: [3, 0] },
    },
  ],

  explain: [
    'Vector projection answers: "how much of vector u points in the direction of v?" ',
    'The scalar projection comp_v(u) = u·v / |v| gives a signed length — positive if u and v point the same way, negative if they diverge.\n\n',
    'The vector projection proj_v(u) = (u·v / |v|²) · v is the actual vector along v with that length. ',
    'The perpendicular component is what remains: u − proj_v(u), always at 90° to v. ',
    'Together they decompose u into two orthogonal components: one along v, one perpendicular to it.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'u = np.array([3, 2])',
      'v = np.array([3, 0])',
      '',
      '# Scalar projection of u onto v',
      'scalar_proj = np.dot(u, v) / np.linalg.norm(v)',
      'print(f"comp_v(u) = {scalar_proj:.4f}")',
      '',
      '# Vector projection of u onto v',
      'vector_proj = (np.dot(u, v) / np.dot(v, v)) * v',
      'print(f"proj_v(u) = {vector_proj}")',
      '',
      '# Perpendicular component',
      'perp = u - vector_proj',
      'print(f"perp = {perp}")',
      '',
      '# Verify orthogonality',
      'print(f"perp · v = {np.dot(perp, v):.10f}")  # ~0',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What is the scalar projection comp_v(u) when u and v are perpendicular?',
      options: [
        'Zero — the dot product is zero when vectors are perpendicular',
        '1 — the vectors share one unit of common direction',
        'The magnitude of u',
        'The magnitude of v',
      ],
      correct: 0,
    },
    {
      prompt: 'If you double the length of v (keeping its direction), how does proj_v(u) change?',
      options: [
        'It stays the same — vector projection depends only on the direction of v, not its length',
        'It doubles — the projection scales with |v|',
        'It halves — longer v reduces the projection',
        'It depends on the angle between u and v',
      ],
      correct: 0,
    },
  ],
});
