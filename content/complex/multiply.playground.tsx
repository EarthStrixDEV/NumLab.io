import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import ComplexMultiplyView from './multiply-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type ComplexState = {
  z1: { re: number; im: number };
  z2: { re: number; im: number };
  unitCircleMode: boolean;
};

type PolarForm = {
  r: number;
  theta: number; // radians
};

type ComplexResult = {
  product: { re: number; im: number };
  z1Polar: PolarForm;
  z2Polar: PolarForm;
  productPolar: PolarForm;
};

const complexSchema = z.object({ re: z.number(), im: z.number() });

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function complexMag(re: number, im: number): number {
  return Math.sqrt(re * re + im * im);
}

function complexArg(re: number, im: number): number {
  return Math.atan2(im, re);
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<ComplexState, ComplexResult>({
  slug: 'complex/multiply',
  title: 'Complex Multiplication',
  tagline: 'Multiply two complex numbers on the plane. Rotate and scale.',
  domain: 'math',
  tags: ['complex', 'rotation'],

  initialState: {
    z1: { re: 1, im: 1 },
    z2: { re: 0, im: 1 },
    unitCircleMode: false,
  },

  stateSchema: z.object({
    z1: complexSchema,
    z2: complexSchema,
    unitCircleMode: z.boolean(),
  }),

  compute: ({ z1, z2 }): ComplexResult => {
    const product = {
      re: z1.re * z2.re - z1.im * z2.im,
      im: z1.re * z2.im + z1.im * z2.re,
    };

    return {
      product,
      z1Polar: { r: complexMag(z1.re, z1.im), theta: complexArg(z1.re, z1.im) },
      z2Polar: { r: complexMag(z2.re, z2.im), theta: complexArg(z2.re, z2.im) },
      productPolar: {
        r: complexMag(product.re, product.im),
        theta: complexArg(product.re, product.im),
      },
    };
  },

  render: (ctx) => <ComplexMultiplyView ctx={ctx} />,

  howToPlay: {
    intro: 'Multiplying complex numbers rotates and scales in the plane. Polar form makes this geometric view exact.',
    steps: [
      {
        action: 'Type new real and imaginary values for z1',
        effect: 'The z1 point moves on the plane and the product recalculates',
        icon: 'type',
      },
      {
        action: 'Type new values for z2',
        effect: 'The product angle = arg(z1) + arg(z2) and magnitude = |z1| × |z2|',
        icon: 'type',
      },
      {
        action: 'Toggle unit circle mode',
        effect: 'z2 is constrained to |z2| = 1, making it a pure rotation operator',
        icon: 'click',
      },
      {
        action: 'Observe the polar form panel',
        effect: 'Watch how angles add and magnitudes multiply independently',
        icon: 'observe',
      },
    ],
    notice: [
      'Multiplying by i (0, 1) rotates any complex number exactly 90° counter-clockwise',
      'When |z2| = 1, multiplication is pure rotation — magnitude of z1 is unchanged',
    ],
  },

  presets: [
    {
      label: 'Rotate by 90°',
      description: 'Multiply by i — pure quarter-turn rotation',
      state: { z1: { re: 1, im: 1 }, z2: { re: 0, im: 1 } },
    },
    {
      label: 'Double magnitude',
      description: 'Scale by 2 without rotating',
      state: { z1: { re: 1, im: 1 }, z2: { re: 2, im: 0 } },
    },
    {
      label: 'Conjugate multiply',
      description: 'z × z* gives a real number — |z|²',
      state: { z1: { re: 2, im: 3 }, z2: { re: 2, im: -3 } },
    },
  ],

  explain: [
    'Complex multiplication has a beautiful geometric interpretation. ',
    'In polar form z = r∠θ, multiplying z₁ by z₂ adds their angles and multiplies their magnitudes: ',
    '|z₁·z₂| = |z₁|·|z₂| and arg(z₁·z₂) = arg(z₁) + arg(z₂).\n\n',
    'This means multiplication by a complex number performs a rotation (by arg(z₂)) ',
    'combined with a scaling (by |z₂|). When |z₂| = 1 (unit circle mode), it is pure rotation. ',
    'Powers of i = e^(iπ/2) rotate by 90° each time: i² = −1, i³ = −i, i⁴ = 1 — full circle.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import cmath',
      '',
      'z1 = 1 + 1j',
      'z2 = 0 + 1j  # i — pure rotation by 90 degrees',
      '',
      '# Rectangular multiplication',
      'product = z1 * z2',
      'print(f"z1 * z2 = {product}")  # (-1+1j)',
      '',
      '# Polar form',
      'r1, theta1 = abs(z1), cmath.phase(z1)',
      'r2, theta2 = abs(z2), cmath.phase(z2)',
      '',
      'print(f"|z1| = {r1:.3f}, arg(z1) = {theta1:.3f} rad")',
      'print(f"|z2| = {r2:.3f}, arg(z2) = {theta2:.3f} rad")',
      'print(f"|z1*z2| = {abs(product):.3f}  (= r1 * r2)")',
      'print(f"arg(z1*z2) = {cmath.phase(product):.3f}  (= theta1 + theta2)")',
    ].join('\n'),
  },
});
