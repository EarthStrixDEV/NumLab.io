import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import ProjectileView from './projectile-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type GravityPreset = 'earth' | 'moon' | 'mars';

type ProjectileState = {
  speed: number;
  angle: number;
  gravityPreset: GravityPreset;
  customGravity: number;
  drag: number;
  showDrag: boolean;
};

type ProjectileResult = {
  gravity: number;
  maxHeight: number;
  range: number;
  flightTime: number;
  vx: number;
  vy0: number;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const GRAVITY_PRESETS: { id: GravityPreset; label: string; g: number }[] = [
  { id: 'earth', label: 'Earth', g: 9.81 },
  { id: 'moon',  label: 'Moon',  g: 1.62 },
  { id: 'mars',  label: 'Mars',  g: 3.71 },
];

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<ProjectileState, ProjectileResult>({
  slug: 'mechanics/projectile',
  title: 'Projectile Motion',
  tagline: 'Set angle and speed. Watch the parabola unfold.',
  domain: 'engineering',
  tags: ['mechanics', 'kinematics'],
  featured: true,

  initialState: {
    speed: 20,
    angle: 45,
    gravityPreset: 'earth',
    customGravity: 9.81,
    drag: 0,
    showDrag: false,
  },

  stateSchema: z.object({
    speed: z.number().min(1).max(50),
    angle: z.number().min(1).max(89),
    gravityPreset: z.enum(['earth', 'moon', 'mars']),
    customGravity: z.number(),
    drag: z.number().min(0).max(0.1),
    showDrag: z.boolean(),
  }),

  compute: ({ speed, angle, gravityPreset, drag, showDrag }): ProjectileResult => {
    const g = GRAVITY_PRESETS.find((p) => p.id === gravityPreset)?.g ?? 9.81;
    const angleRad = (angle * Math.PI) / 180;
    const vx = speed * Math.cos(angleRad);
    const vy0 = speed * Math.sin(angleRad);

    // Analytic (no drag)
    const flightTime = (2 * vy0) / g;
    const range = vx * flightTime;
    const maxHeight = (vy0 * vy0) / (2 * g);

    return { gravity: g, maxHeight, range, flightTime, vx, vy0 };
  },

  render: (ctx) => <ProjectileView ctx={ctx} />,

  howToPlay: {
    intro: 'Launch at an angle. Watch the parabola unfold under gravity.',
    steps: [
      {
        action: 'Slide the speed control',
        effect: 'Range and max height scale with v² — doubling speed quadruples range',
        icon: 'slide',
      },
      {
        action: 'Slide the angle control',
        effect: 'Parabola arc reshapes — watch range peak at 45° then fall symmetrically',
        icon: 'slide',
      },
      {
        action: 'Toggle the gravity preset (Earth / Moon / Mars)',
        effect: 'Lower gravity extends flight time and range — same angle, very different arc',
        icon: 'click',
      },
      {
        action: 'Read the stats panel',
        effect: 'Range, max height, and flight time update in real time',
        icon: 'observe',
      },
    ],
    notice: [
      '45° maximizes range on flat ground. Complementary angles (30° and 60°) give the same range.',
      'Horizontal and vertical components are independent — gravity acts only on v_y.',
    ],
  },

  presets: [
    {
      label: 'Earth 45°',
      description: 'Standard launch at optimal range angle under Earth gravity',
      state: { speed: 20, angle: 45, gravityPreset: 'earth', drag: 0, showDrag: false },
    },
    {
      label: 'Moon gravity',
      description: 'Same launch on the Moon — g = 1.62 m/s²',
      state: { speed: 20, angle: 45, gravityPreset: 'moon', drag: 0, showDrag: false },
    },
    {
      label: 'Mars gravity',
      description: 'Mars gravity at g = 3.71 m/s²',
      state: { speed: 20, angle: 45, gravityPreset: 'mars', drag: 0, showDrag: false },
    },
    {
      label: 'Shallow 30°',
      description: 'Lower angle — same range as 60° but faster, flatter arc',
      state: { speed: 20, angle: 30, gravityPreset: 'earth', drag: 0, showDrag: false },
    },
  ],

  explain: [
    'Projectile motion separates into two independent components. The horizontal component ',
    'has constant velocity v_x = v₀ cos θ since gravity acts only vertically. ',
    'The vertical component starts at v_y = v₀ sin θ and decelerates at rate g.',
    '\n\n',
    'Key equations: x(t) = v₀ cosθ · t and y(t) = v₀ sinθ · t − ½gt². ',
    'At maximum height, v_y = 0, so t_peak = v₀ sinθ / g. ',
    'Total flight time is twice that: T = 2v₀ sinθ / g. ',
    'Range is x(T) = v₀² sin(2θ) / g — maximized at 45°.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'v0, angle_deg, g = 20, 45, 9.81',
      'theta = np.radians(angle_deg)',
      'vx = v0 * np.cos(theta)',
      'vy = v0 * np.sin(theta)',
      '',
      'T = 2 * vy / g',
      'R = vx * T',
      'h = vy**2 / (2 * g)',
      '',
      't = np.linspace(0, T, 200)',
      'x = vx * t',
      'y = vy * t - 0.5 * g * t**2',
      '',
      'print(f"Range: {R:.2f} m")',
      'print(f"Max height: {h:.2f} m")',
      'print(f"Flight time: {T:.2f} s")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'At what launch angle is the horizontal range maximized (ignoring air resistance)?',
      options: ['45°', '30°', '60°', '90°'],
      correct: 0,
    },
    {
      prompt: 'If you double the initial speed, how does the range change?',
      options: [
        'It quadruples',
        'It doubles',
        'It triples',
        'It stays the same',
      ],
      correct: 0,
    },
  ],
});
