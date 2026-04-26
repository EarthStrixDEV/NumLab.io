import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import EigenvalueView from './eigenvalue-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type Mat2 = [[number, number], [number, number]];

type EigenState = {
  matrix: Mat2;
  preset: string;
};

type ComplexNum = { re: number; im: number };

type EigenResult = {
  lambda1: ComplexNum;
  lambda2: ComplexNum;
  v1: [number, number] | null;
  v2: [number, number] | null;
  isComplex: boolean;
  trace: number;
  det: number;
  charPoly: string;
};

const mat2Schema = z.tuple([
  z.tuple([z.number(), z.number()]),
  z.tuple([z.number(), z.number()]),
]);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function det2(M: Mat2): number {
  return M[0][0] * M[1][1] - M[0][1] * M[1][0];
}

function trace2(M: Mat2): number {
  return M[0][0] + M[1][1];
}

/**
 * Solve quadratic λ² - trace*λ + det = 0
 * Returns complex eigenvalues.
 */
function eigenvalues2x2(M: Mat2): [ComplexNum, ComplexNum] {
  const t = trace2(M);
  const d = det2(M);
  const disc = t * t - 4 * d;

  if (disc >= 0) {
    const sqrtDisc = Math.sqrt(disc);
    return [
      { re: (t + sqrtDisc) / 2, im: 0 },
      { re: (t - sqrtDisc) / 2, im: 0 },
    ];
  } else {
    const sqrtAbsDisc = Math.sqrt(-disc);
    return [
      { re: t / 2, im: sqrtAbsDisc / 2 },
      { re: t / 2, im: -sqrtAbsDisc / 2 },
    ];
  }
}

/**
 * Compute eigenvector for real eigenvalue λ.
 * Returns normalized [vx, vy] or null if degenerate.
 */
function eigenvector(M: Mat2, lambda: number): [number, number] | null {
  // (A - λI)v = 0
  // Row 0: (a-λ)vx + b*vy = 0  → vy = (λ-a)*vx / b  (if b≠0)
  // Row 1: c*vx + (d-λ)*vy = 0 → vy = -c*vx / (d-λ)  (if d≠λ)
  const a = M[0][0] - lambda;
  const b = M[0][1];
  const c = M[1][0];
  const d = M[1][1] - lambda;

  let vx: number, vy: number;

  if (Math.abs(b) > 0.0001) {
    vx = 1;
    vy = -a / b;
  } else if (Math.abs(c) > 0.0001) {
    vy = 1;
    vx = -d / c;
  } else if (Math.abs(a) < 0.0001) {
    // Already diagonal — standard basis
    vx = 1; vy = 0;
  } else {
    vx = 0; vy = 1;
  }

  const mag = Math.sqrt(vx * vx + vy * vy);
  if (mag < 0.0001) return null;
  return [vx / mag, vy / mag];
}

function fmtCharPoly(t: number, d: number): string {
  const tSign = t < 0 ? '+' : t === 0 ? '' : '-';
  const tAbs = Math.abs(t);
  const dSign = d < 0 ? '-' : '+';
  const dAbs = Math.abs(d);
  const tStr = tAbs === 0 ? '' : ` ${tSign} ${tAbs.toFixed(2)}λ`;
  const dStr = dAbs === 0 ? '' : ` ${dSign} ${dAbs.toFixed(2)}`;
  return `λ²${tStr}${dStr} = 0`;
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<EigenState, EigenResult>({
  slug: 'matrix/eigenvalue',
  title: 'Eigenvalue Visualizer',
  tagline: 'Find the vectors a matrix refuses to rotate — only scales.',
  domain: 'math',
  tags: ['linear-algebra', 'eigenvalue'],
  featured: true,

  initialState: {
    matrix: [[2, 1], [1, 2]],
    preset: 'symmetric',
  },

  stateSchema: z.object({
    matrix: mat2Schema,
    preset: z.string(),
  }),

  compute: ({ matrix }): EigenResult => {
    const t = trace2(matrix);
    const d = det2(matrix);
    const [lam1, lam2] = eigenvalues2x2(matrix);
    const isComplex = lam1.im !== 0;

    const v1 = !isComplex ? eigenvector(matrix, lam1.re) : null;
    const v2 = !isComplex ? eigenvector(matrix, lam2.re) : null;

    return {
      lambda1: lam1,
      lambda2: lam2,
      v1,
      v2,
      isComplex,
      trace: t,
      det: d,
      charPoly: fmtCharPoly(-t, d),
    };
  },

  render: (ctx) => <EigenvalueView ctx={ctx} />,

  howToPlay: {
    intro: 'Eigenvectors are directions a matrix only scales — never rotates. This playground lets you find those special axes.',
    steps: [
      {
        action: 'Edit the matrix entries directly',
        effect: 'The characteristic polynomial, eigenvalues, and eigenvectors update in real time',
        icon: 'type',
      },
      {
        action: 'Click a preset to switch matrix type',
        effect: 'The visualization switches between real eigenvectors and complex spiral behavior',
        icon: 'click',
      },
      {
        action: 'Observe the eigenvector arrows on the plane',
        effect: 'Eigenvectors stay on their own axes — other test vectors rotate away from theirs',
        icon: 'observe',
      },
      {
        action: 'Watch the discriminant indicator',
        effect: 'When trace² − 4·det < 0, eigenvalues are complex and no real eigenvectors exist',
        icon: 'observe',
      },
    ],
    notice: [
      'When eigenvalues are complex, vectors spiral rather than staying on a fixed axis',
      'A symmetric matrix always has real eigenvalues and orthogonal eigenvectors',
    ],
  },

  presets: [
    {
      label: 'Symmetric',
      description: 'Real orthogonal eigenvectors',
      state: { matrix: [[2, 1], [1, 2]], preset: 'symmetric' },
    },
    {
      label: 'Diagonal',
      description: 'Eigenvectors align with axes',
      state: { matrix: [[3, 0], [0, 1]], preset: 'diagonal' },
    },
    {
      label: 'Rotation',
      description: 'Complex eigenvalues — no real eigenvectors',
      state: { matrix: [[0, -1], [1, 0]], preset: 'rotation' },
    },
    {
      label: 'Shear',
      description: 'Repeated eigenvalue, single eigenvector direction',
      state: { matrix: [[1, 1], [0, 1]], preset: 'shear' },
    },
  ],

  explain: [
    'An eigenvector of a matrix A is a non-zero vector v such that Av = λv — the matrix only scales it, never rotates it. ',
    'The scalar λ is the corresponding eigenvalue: it tells you by how much the vector is stretched or flipped.\n\n',
    'Eigenvalues are found by solving the characteristic polynomial det(A − λI) = 0. ',
    'For a 2×2 matrix, this reduces to λ² − trace(A)·λ + det(A) = 0. ',
    'If the discriminant (trace² − 4·det) is negative, the eigenvalues are complex conjugates — ',
    'the matrix has no real eigenvectors, and vectors instead spiral (rotate + scale).',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'A = np.array([[2, 1], [1, 2]])',
      '',
      'eigenvalues, eigenvectors = np.linalg.eig(A)',
      'print("Eigenvalues:", eigenvalues)  # [3. 1.]',
      'print("Eigenvectors (columns):")',
      'print(eigenvectors)',
      '',
      '# Verify: A @ v = lambda * v',
      'for i in range(2):',
      '    lam = eigenvalues[i]',
      '    v = eigenvectors[:, i]',
      '    print(f"A @ v{i} = {A @ v}  |  {lam:.2f} * v{i} = {lam * v}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'If Av = 3v, what is the eigenvalue and what does it mean geometrically?',
      options: [
        'λ = 3 — the matrix stretches v to three times its original length',
        'λ = 3 — the matrix rotates v by 3 degrees',
        'λ = 1/3 — the matrix compresses v to one-third its length',
        'λ = 3 — the matrix flips v and scales it by 3',
      ],
      correct: 0,
    },
    {
      prompt: 'When are the eigenvalues of a 2×2 matrix guaranteed to be real?',
      options: [
        'When the discriminant trace² − 4·det ≥ 0',
        'When the matrix is invertible (det ≠ 0)',
        'When the trace is positive',
        'Always — eigenvalues are always real numbers',
      ],
      correct: 0,
    },
  ],
});
