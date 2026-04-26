import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import HeatDiffusionView from './heat-diffusion-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type MaterialPreset = 'copper' | 'steel' | 'wood';

type HeatState = {
  T_left: number;    // °C — left boundary temperature
  T_right: number;   // °C — right boundary temperature
  alpha: number;     // m²/s — thermal diffusivity
  material: MaterialPreset;
};

type HeatResult = {
  steadyStateProfile: number[];  // temperature at each node at steady state
  diffusionTime: number;          // time to reach ~90% of steady state (approx)
};

// ─── Material presets ─────────────────────────────────────────────────────────

const MATERIALS: Record<MaterialPreset, { alpha: number; label: string }> = {
  copper: { alpha: 1.17e-4, label: 'Copper' },
  steel:  { alpha: 1.2e-5,  label: 'Steel' },
  wood:   { alpha: 1.3e-7,  label: 'Wood' },
};

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<HeatState, HeatResult>({
  slug: 'thermal/heat-diffusion',
  title: 'Heat Diffusion',
  tagline: 'Heat one end of a rod. Watch temperature spread over time.',
  domain: 'engineering',
  tags: ['thermal', 'pde'],

  initialState: {
    T_left: 100,
    T_right: 0,
    alpha: 1.17e-4,
    material: 'copper',
  },

  stateSchema: z.object({
    T_left: z.number().min(-100).max(500),
    T_right: z.number().min(-100).max(500),
    alpha: z.number().min(1e-8).max(0.001),
    material: z.enum(['copper', 'steel', 'wood']),
  }),

  compute: ({ T_left, T_right, alpha }): HeatResult => {
    const N = 40;  // spatial nodes
    const L = 0.1; // rod length 10 cm

    // Steady state: linear interpolation
    const steadyStateProfile = Array.from({ length: N + 1 }, (_, i) => {
      return T_right + (T_left - T_right) * (1 - i / N);
    });

    // Characteristic diffusion time: L² / (π² * alpha)
    const diffusionTime = (L * L) / (Math.PI * Math.PI * alpha);

    return { steadyStateProfile, diffusionTime };
  },

  render: (ctx) => <HeatDiffusionView ctx={ctx} />,

  howToPlay: {
    intro: 'Heat one end. Watch temperature diffuse through the rod over time.',
    steps: [
      {
        action: 'Adjust the left and right boundary temperatures',
        effect: 'Steady-state profile shifts — linear gradient from hot end to cold end',
        icon: 'slide',
      },
      {
        action: 'Switch material (copper / steel / wood)',
        effect: 'Thermal diffusivity α changes — diffusion time readout shows how fast equilibrium is reached',
        icon: 'click',
      },
      {
        action: 'Observe the color gradient along the rod',
        effect: 'Temperature profile animates from initial state toward the linear steady state',
        icon: 'observe',
      },
    ],
    notice: [
      'Thermal diffusivity α = k/(ρc_p) controls how fast heat spreads — copper is ~900× faster than wood.',
      'Steady state is always a linear profile from T_left to T_right.',
      'Diffusion time scale is proportional to L²/α — longer rod or lower α means much slower equilibration.',
    ],
  },

  presets: [
    {
      label: 'Copper (fast)',
      description: 'High diffusivity metal — equilibrates quickly',
      state: { T_left: 100, T_right: 0, alpha: 1.17e-4, material: 'copper' },
    },
    {
      label: 'Steel',
      description: 'Moderate diffusivity — slower than copper but faster than wood',
      state: { T_left: 100, T_right: 0, alpha: 1.2e-5, material: 'steel' },
    },
    {
      label: 'Wood (slow)',
      description: 'Insulating material — heat diffuses very slowly',
      state: { T_left: 100, T_right: 0, alpha: 1.3e-7, material: 'wood' },
    },
  ],

  explain: [
    'The heat equation ∂T/∂t = α ∂²T/∂x² describes how temperature diffuses through a material. ',
    'The thermal diffusivity α = k/(ρc_p) combines thermal conductivity k, density ρ, and specific heat c_p.',
    '\n\n',
    'With fixed boundary temperatures, the system approaches a linear steady-state profile. ',
    'The diffusion time scale is L²/(π²α) — materials with higher α (like copper) equilibrate much faster than insulators (like wood). ',
    'The finite difference method discretizes space into N nodes and steps forward in time: T[i] += α·Δt/Δx² · (T[i+1] − 2T[i] + T[i−1]).',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'N = 40          # nodes',
      'L = 0.1         # rod length (m)',
      'alpha = 1.17e-4 # copper thermal diffusivity (m²/s)',
      'dx = L / N',
      'dt = 0.4 * dx**2 / alpha  # stability condition',
      '',
      'T = np.zeros(N + 1)',
      'T[0] = 100  # left BC',
      'T[-1] = 0   # right BC',
      '',
      'for step in range(1000):',
      '    T[1:-1] += alpha * dt / dx**2 * (',
      '        T[2:] - 2*T[1:-1] + T[:-2]',
      '    )',
    ].join('\n'),
  },
});
